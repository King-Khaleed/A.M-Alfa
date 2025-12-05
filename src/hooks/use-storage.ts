
import { useState, useEffect, useCallback } from 'react';
import { storage, alertService } from '@/lib/storage';
import { authService } from '@/lib/auth';
import type { User, FuelTransaction, Shift, Inventory, Alert, StationSettings } from '@/lib/types';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  
  useEffect(() => {
    setUsers(storage.getUsers());
  }, []);
  
  const refreshUsers = useCallback(() => {
    setUsers(storage.getUsers());
  }, []);
  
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
    
    refreshTransactions();
    
    return newTx;
  }, [refreshTransactions]);
  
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

    refreshShifts();
    
    return newShift;
  }, [refreshShifts]);
  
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
      refreshShifts();
      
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
  }, [refreshShifts]);
  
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
    
    refreshInventory();
    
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
  }, [inventory, refreshInventory]);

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
  
  const markAsRead = useCallback((alertId: string) => {
    storage.markAlertAsRead(alertId);
    refreshAlerts();
  }, [refreshAlerts]);
  
  const addAlert = useCallback((alertData: Omit<Alert, 'id' | 'read' | 'createdAt'>) => {
    const newAlert = storage.addAlert(alertData);
    refreshAlerts();
    return newAlert;
  }, [refreshAlerts]);
  
  return { alerts, unreadCount, markAsRead, addAlert, refreshAlerts };
};

export const useSettings = () => {
  const [settings, setSettings] = useState<StationSettings | null>(null);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
        setSettings(storage.getSettings());
    }
  }, []);
  
  const updateSettings = useCallback((updates: Partial<StationSettings>) => {
    const updated = storage.updateSettings(updates);
    setSettings(updated);
    return updated;
  }, []);
  
  return { settings, updateSettings };
};

    