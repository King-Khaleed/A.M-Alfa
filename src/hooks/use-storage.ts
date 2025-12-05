
import { useState, useEffect, useCallback } from 'react';
import { storage, alertService } from '@/lib/storage';
import { authService } from '@/lib/auth';
import type { User, FuelTransaction, Shift, Inventory, Alert, StationSettings } from '@/lib/types';

// Helper for listening to storage events
const useStorageListener = (refresh: () => void) => {
  useEffect(() => {
    const handleStorageChange = () => {
      refresh();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localStorageUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageUpdated', handleStorageChange);
    };
  }, [refresh]);
};

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  
  const refreshUsers = useCallback(() => {
    setUsers(storage.getUsers());
  }, []);
  
  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);
  
  useStorageListener(refreshUsers);
  
  return { users, refreshUsers };
};

export const useTransactions = (filter?: { startDate?: string; endDate?: string }) => {
  const [transactions, setTransactions] = useState<FuelTransaction[]>([]);
  
  const refreshTransactions = useCallback(() => {
    if (typeof window !== 'undefined') {
        if (filter?.startDate && filter?.endDate) {
            setTransactions(storage.getTransactionsByDate(filter.startDate, filter.endDate));
        } else {
            setTransactions(storage.getTransactions());
        }
    }
  }, [filter]);

  useEffect(() => {
    refreshTransactions();
  }, [refreshTransactions]);
  
  useStorageListener(refreshTransactions);
  
  const addTransaction = useCallback((transactionData: Omit<FuelTransaction, 'id'>) => {
    if (typeof window === 'undefined') return null;
    const newTx = storage.addTransaction(transactionData);
    if (!newTx) return null;
    
    // Update inventory
    const inventory = storage.getInventory();
    if (inventory) {
        const newStock = inventory.currentStock - transactionData.liters;
        storage.updateInventory({ currentStock: newStock });
        
        // Check for low stock alerts
        alertService.checkLowStock();
    }
    
    return newTx;
  }, []);
  
  return { transactions, addTransaction, refreshTransactions };
};

export const useShifts = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [activeShift, setActiveShift] = useState<Shift | null>(null);

  const refreshShifts = useCallback(() => {
     if (typeof window !== 'undefined') {
        const allShifts = storage.getShifts();
        setShifts(allShifts.sort((a,b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()));
        setActiveShift(allShifts.find(s => s.status === 'active') || null);
    }
  }, []);
  
  useEffect(() => {
    refreshShifts();
  }, [refreshShifts]);
  
  useStorageListener(refreshShifts);
  
  const startShift = useCallback((shiftData: Omit<Shift, 'id' | 'status' | 'totalTransactions' | 'totalLiters' | 'totalAmount'>) => {
    if (typeof window === 'undefined') return null;
    const active = storage.getActiveShift();
    if (active) {
        // Another shift is already active
        return null;
    }

    const newShift = storage.addShift({
      ...shiftData,
      status: 'active',
      totalTransactions: 0,
      totalLiters: 0,
      totalAmount: 0,
    });
    if (!newShift) return null;
    
    return newShift;
  }, []);
  
  const endShift = useCallback((shiftId: string, endData: {
    endTime: string;
    endMeterReading: number;
    cashOnHand: number;
    incidents?: string;
  }) => {
     if (typeof window === 'undefined') return null;
    const shift = storage.updateShift(shiftId, {
      ...endData,
      status: 'completed',
    });
    
    if (shift) {
      // Create shift completion alert
      storage.addAlert({
        type: 'shift_completed',
        priority: 'info',
        title: 'Shift Completed',
        message: `${shift.attendantName} has completed their shift. Total sales: ₦${shift.totalAmount.toLocaleString()}`,
        data: { shiftId: shift.id, attendantName: shift.attendantName },
      });
    }
    
    return shift;
  }, []);
  
  return { shifts, activeShift, startShift, endShift, refreshShifts };
};

export const useInventory = () => {
  const [inventory, setInventory] = useState<Inventory | null>(null);

  const refreshInventory = useCallback(() => {
    if (typeof window !== 'undefined') {
        setInventory(storage.getInventory());
    }
  }, []);
  
  useEffect(() => {
    refreshInventory();
  }, [refreshInventory]);
  
  useStorageListener(refreshInventory);
  
  const updatePrice = useCallback((newPrice: number) => {
    const user = authService.getCurrentUser();
    if (user?.role !== 'admin') {
      throw new Error('Only admins can update fuel price');
    }
    
    const oldPrice = inventory?.pricePerLiter || 0;
    const updated = storage.updateInventory({
      pricePerLiter: newPrice,
      lastUpdatedBy: user.id,
    });
    
    // Create price change alert
    if(updated) {
        storage.addAlert({
            type: 'price_change',
            priority: 'info',
            title: 'Fuel Price Updated',
            message: `Fuel price changed from ₦${oldPrice} to ₦${newPrice} per liter`,
            data: { oldPrice, newPrice, updatedBy: user.name },
        });
    }
    
    return updated;
  }, [inventory]);

  return { inventory, updatePrice, refreshInventory };
};

export const useAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshAlerts = useCallback(() => {
    if (typeof window !== 'undefined') {
      const allAlerts = storage.getAlerts();
      setAlerts(allAlerts);
      setUnreadCount(allAlerts.filter(a => !a.read).length);
    }
  }, []);
  
  useEffect(() => {
    refreshAlerts();
  }, [refreshAlerts]);
  
  useStorageListener(refreshAlerts);
  
  const markAsRead = useCallback((alertId: string) => {
    storage.markAlertAsRead(alertId);
  }, []);
  
  const addAlert = useCallback((alertData: Omit<Alert, 'id' | 'read' | 'createdAt'>) => {
    const newAlert = storage.addAlert(alertData);
    return newAlert;
  }, []);
  
  return { alerts, unreadCount, markAsRead, addAlert, refreshAlerts };
};

export const useSettings = () => {
  const [settings, setSettings] = useState<StationSettings | null>(null);
  
  const refreshSettings = useCallback(() => {
    if (typeof window !== 'undefined') {
        setSettings(storage.getSettings());
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);
  
  useStorageListener(refreshSettings);
  
  const updateSettings = useCallback((updates: Partial<StationSettings>) => {
    const updated = storage.updateSettings(updates);
    return updated;
  }, []);
  
  return { settings, updateSettings };
};
