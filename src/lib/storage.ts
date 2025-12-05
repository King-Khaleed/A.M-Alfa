
import { User, FuelTransaction, Shift, Inventory, Alert, StationSettings } from './types';

const STORAGE_KEYS = {
  USERS: 'fsms_users',
  CURRENT_USER: 'fsms_current_user',
  TRANSACTIONS: 'fsms_transactions',
  SHIFTS: 'fsms_shifts',
  INVENTORY: 'fsms_inventory',
  ALERTS: 'fsms_alerts',
  SETTINGS: 'fsms_settings',
  PENDING_SYNC: 'fsms_pending_sync',
} as const;

// Custom event to notify components of storage changes within the same tab
export const triggerStorageUpdate = () => {
  window.dispatchEvent(new Event('localStorageUpdated'));
};


// Initialize with mock data if storage is empty
export const initializeStorage = () => {
  if (typeof window === 'undefined') return;

  // Initialize users (admin and sample attendant)
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers: User[] = [
      {
        id: 'admin-001',
        email: 'admin@station.com',
        pin: '123456',
        role: 'admin',
        name: 'Station Admin',
        isActive: true,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      },
      {
        id: 'attendant-001',
        email: 'attendant@station.com',
        pin: '111111',
        role: 'attendant',
        name: 'John Attendant',
        isActive: true,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  // Initialize inventory
  if (!localStorage.getItem(STORAGE_KEYS.INVENTORY)) {
    const defaultInventory: Inventory = {
      fuelType: 'PMS',
      currentStock: 12450,
      pricePerLiter: 165,
      lastUpdated: new Date().toISOString(),
      lastUpdatedBy: 'system',
      threshold: {
        warning: 5000,
        critical: 2000,
      },
    };
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(defaultInventory));
  }

  // Initialize settings
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    const defaultSettings: StationSettings = {
      stationName: 'Premium Fuel Station',
      address: '123 Main Street, Lagos',
      phone: '+2348012345678',
      email: 'info@station.com',
      operatingHours: {
        monday: { open: '06:00', close: '22:00' },
        tuesday: { open: '06:00', close: '22:00' },
        wednesday: { open: '06:00', close: '22:00' },
        thursday: { open: '06:00', close: '22:00' },
        friday: { open: '06:00', close: '22:00' },
        saturday: { open: '07:00', close: '20:00' },
        sunday: { open: '08:00', close: '18:00' },
      },
      defaultShiftDuration: 8,
      shiftOverlap: 30,
      autoEndShift: false,
      requireMeterPhoto: false,
      currency: 'NGN',
      timezone: 'Africa/Lagos',
      theme: 'light',
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }

  // Initialize empty arrays for others
  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SHIFTS)) {
    localStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ALERTS)) {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PENDING_SYNC)) {
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify([]));
  }
};

// Generic CRUD operations
export const storage = {
  // GET operations
  getUsers: (): User[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  getCurrentUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  getTransactions: (): FuelTransaction[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  getShifts: (): Shift[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.SHIFTS);
    return data ? JSON.parse(data) : [];
  },

  getInventory: (): Inventory | null => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return data ? JSON.parse(data) : null;
  },

  getAlerts: (): Alert[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.ALERTS);
    return data ? JSON.parse(data) : [];
  },

  getSettings: (): StationSettings | null => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : null;
  },

  // SET operations
  setCurrentUser: (user: User | null) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    triggerStorageUpdate();
  },

  addTransaction: (transaction: Omit<FuelTransaction, 'id'>): FuelTransaction | null => {
    if (typeof window === 'undefined') return null;
    const transactions = storage.getTransactions();
    const newTransaction: FuelTransaction = {
      ...transaction,
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    transactions.push(newTransaction);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    triggerStorageUpdate();
    return newTransaction;
  },

  addShift: (shift: Omit<Shift, 'id'>) => {
    if (typeof window === 'undefined') return null;
    const shifts = storage.getShifts();
    const newShift: Shift = {
      ...shift,
      id: `shift-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    shifts.push(newShift);
    localStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify(shifts));
    triggerStorageUpdate();
    return newShift;
  },

  updateShift: (shiftId: string, updates: Partial<Shift>) => {
    if (typeof window === 'undefined') return null;
    const shifts = storage.getShifts();
    const index = shifts.findIndex(s => s.id === shiftId);
    if (index !== -1) {
      shifts[index] = { ...shifts[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify(shifts));
      triggerStorageUpdate();
      return shifts[index];
    }
    return null;
  },

  updateInventory: (updates: Partial<Inventory>) => {
    if (typeof window === 'undefined') return null;
    const inventory = storage.getInventory();
    if (!inventory) return null;
    const updated = { ...inventory, ...updates, lastUpdated: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(updated));
    triggerStorageUpdate();
    return updated;
  },

  addAlert: (alert: Omit<Alert, 'id' | 'read' | 'createdAt'>) => {
    if (typeof window === 'undefined') return null;
    const alerts = storage.getAlerts();
    const newAlert: Alert = {
      ...alert,
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    alerts.unshift(newAlert); // Add to beginning for newest first
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
    triggerStorageUpdate();
    return newAlert;
  },

  markAlertAsRead: (alertId: string) => {
    if (typeof window === 'undefined') return;
    const alerts = storage.getAlerts();
    const index = alerts.findIndex(a => a.id === alertId);
    if (index !== -1) {
      alerts[index].read = true;
      alerts[index].acknowledgedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
      triggerStorageUpdate();
    }
  },

  updateSettings: (updates: Partial<StationSettings>) => {
    if (typeof window === 'undefined') return null;
    const settings = storage.getSettings();
    if (!settings) return null;
    const updated = { ...settings, ...updates };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    triggerStorageUpdate();
    return updated;
  },

  // Query operations
  getTransactionsByDate: (startDate: string, endDate: string): FuelTransaction[] => {
    const transactions = storage.getTransactions();
    return transactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return txDate >= start && txDate <= end;
    });
  },

  getActiveShift: (): Shift | null => {
    const shifts = storage.getShifts();
    return shifts.find(s => s.status === 'active') || null;
  },

  getTodayTransactions: (): FuelTransaction[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const transactions = storage.getTransactions();
    return transactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      return txDate >= today && txDate < tomorrow;
    });
  },

  // Utility
  clearAll: () => {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    initializeStorage();
    triggerStorageUpdate();
  },
};

// Alert generation logic
export const alertService = {
  checkLowStock: () => {
    const inventory = storage.getInventory();
    const alerts = storage.getAlerts();
    if (!inventory) return;
    
    if (inventory.currentStock <= inventory.threshold.critical) {
      // Check if similar alert already exists in last 2 hours
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const existingAlert = alerts.find(a => 
        a.type === 'low_stock' && 
        new Date(a.createdAt) > twoHoursAgo
      );
      
      if (!existingAlert) {
        storage.addAlert({
          type: 'low_stock',
          priority: 'critical',
          title: 'Critical: Low Fuel Stock',
          message: `Fuel stock is critically low at ${inventory.currentStock}L. Immediate restock required.`,
          data: { currentStock: inventory.currentStock, threshold: inventory.threshold.critical },
        });
      }
    } else if (inventory.currentStock <= inventory.threshold.warning) {
      const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
      const existingAlert = alerts.find(a => 
        a.type === 'low_stock' && 
        a.priority === 'warning' &&
        new Date(a.createdAt) > fourHoursAgo
      );
      
      if (!existingAlert) {
        storage.addAlert({
          type: 'low_stock',
          priority: 'warning',
          title: 'Warning: Fuel Stock Below Threshold',
          message: `Fuel stock is below warning level at ${inventory.currentStock}L. Consider restocking soon.`,
          data: { currentStock: inventory.currentStock, threshold: inventory.threshold.warning },
        });
      }
    }
  },

  checkShiftEnding: (shift: Shift) => {
    if (shift.status !== 'active') return;
    const settings = storage.getSettings();
    if (!settings) return;
    
    const shiftStart = new Date(shift.startTime);
    const shiftDuration = settings.defaultShiftDuration;
    const shiftEnd = new Date(shiftStart.getTime() + shiftDuration * 60 * 60 * 1000);
    const thirtyMinutesBeforeEnd = new Date(shiftEnd.getTime() - 30 * 60 * 1000);
    
    if (new Date() >= thirtyMinutesBeforeEnd && new Date() < shiftEnd) {
      const alerts = storage.getAlerts();
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const existingAlert = alerts.find(a => 
        a.type === 'shift_ending' && 
        a.data?.shiftId === shift.id &&
        new Date(a.createdAt) > oneHourAgo
      );
      
      if (!existingAlert) {
        storage.addAlert({
          type: 'shift_ending',
          priority: 'warning',
          title: 'Shift Ending Soon',
          message: `${shift.attendantName}'s shift ends in 30 minutes.`,
          data: { shiftId: shift.id, attendantName: shift.attendantName, endTime: shiftEnd.toISOString() },
        });
      }
    }
  },
};
