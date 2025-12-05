
export interface User {
  id: string;
  email: string;
  pin: string;
  role: 'admin' | 'attendant';
  name: string;
  isActive: boolean;
  createdAt: string;
  lastLogin: string;
}

export interface FuelTransaction {
  id: string;
  timestamp: string;
  attendantId: string;
  attendantName: string;
  fuelType: 'PMS';
  liters: number;
  pricePerLiter: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'pos' | 'transfer';
  vehiclePlate?: string;
  vehicleType?: 'car' | 'bike' | 'truck';
  notes?: string;
  shiftId: string;
  synced: boolean; 
}

export interface Shift {
  id: string;
  attendantId: string;
  attendantName: string;
  startTime: string;
  endTime?: string;
  startMeterReading: number;
  endMeterReading?: number;
  startingStock: number;
  totalTransactions: number;
  totalLiters: number;
  totalAmount: number;
  cashOnHand?: number;
  variance?: number;
  status: 'active' | 'completed' | 'pending_review';
  equipmentChecklist: {
    pump1: boolean;
    pump2: boolean;
    posMachine: boolean;
    safetyEquipment: boolean;
  };
  incidents?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface Inventory {
  fuelType: 'PMS';
  currentStock: number; 
  pricePerLiter: number;
  lastUpdated: string;
  lastUpdatedBy: string;
  threshold: {
    warning: number; 
    critical: number; 
  };
}

export interface Alert {
  id: string;
  type: 'low_stock' | 'shift_ending' | 'shift_completed' | 'price_change' | 'system';
  priority: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}

export interface StationSettings {
  stationName: string;
  address: string;
  phone: string;
  email: string;
  operatingHours: {
    [key: string]: { open: string; close: string };
  };
  defaultShiftDuration: number; 
  shiftOverlap: number; 
  autoEndShift: boolean;
  requireMeterPhoto: boolean;
  currency: 'NGN';
  timezone: string;
  theme: 'light' | 'dark' | 'auto';
}

// Keeping Expense for now, can be refactored later
export type Expense = {
  id: string;
  category: 'Salary' | 'Maintenance' | 'Utilities' | 'Delivery' | 'Other';
  amount: number;
  description: string;
  date: Date;
};

// Legacy types to be phased out
export type Sale = {
  id: string;
  customerName: string;
  fuelType: 'Petrol' | 'Diesel' | 'Premium';
  quantity: number;
  pricePerLiter: number;
  totalPrice: number;
  paymentMethod: 'Cash' | 'Card' | 'Mobile';
  date: Date;
};

export type InventoryItem = {
  id: string;
  fuelType: 'Petrol' | 'Diesel' | 'Premium';
  quantity: number;
  capacity: number;
  reorderPoint: number;
};

export type FuelPrice = {
  fuelType: 'Petrol' | 'Diesel' | 'Premium';
  price: number;
};
