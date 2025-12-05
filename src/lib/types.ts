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

export type Expense = {
  id: string;
  category: 'Salary' | 'Maintenance' | 'Utilities' | 'Delivery' | 'Other';
  amount: number;
  description: string;
  date: Date;
};

export type FuelPrice = {
  fuelType: 'Petrol' | 'Diesel' | 'Premium';
  price: number;
};

export type Alert = {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'warning' | 'info';
  status: 'unread' | 'read' | 'archived';
  timestamp: Date;
  source: string;
}
