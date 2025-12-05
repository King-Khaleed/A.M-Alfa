import type { Sale, InventoryItem, Expense, FuelPrice } from './types';

export const salesData: Sale[] = [
  { id: '1', customerName: 'John Doe', fuelType: 'Petrol', quantity: 30.5, pricePerLiter: 1.5, totalPrice: 45.75, paymentMethod: 'Card', date: new Date('2023-10-26T08:00:00') },
  { id: '2', customerName: 'Jane Smith', fuelType: 'Diesel', quantity: 50.2, pricePerLiter: 1.3, totalPrice: 65.26, paymentMethod: 'Cash', date: new Date('2023-10-26T09:15:00') },
  { id: '3', customerName: 'Alice Johnson', fuelType: 'Premium', quantity: 40.0, pricePerLiter: 1.7, totalPrice: 68.00, paymentMethod: 'Mobile', date: new Date('2023-10-26T10:30:00') },
  { id: '4', customerName: 'Bob Brown', fuelType: 'Petrol', quantity: 25.0, pricePerLiter: 1.5, totalPrice: 37.50, paymentMethod: 'Card', date: new Date('2023-10-26T11:45:00') },
  { id: '5', customerName: 'Charlie Black', fuelType: 'Diesel', quantity: 60.0, pricePerLiter: 1.3, totalPrice: 78.00, paymentMethod: 'Cash', date: new Date('2023-10-26T13:00:00') },
];

export const inventoryData: InventoryItem[] = [
  { id: 'inv1', fuelType: 'Petrol', quantity: 15000, capacity: 20000, reorderPoint: 5000 },
  { id: 'inv2', fuelType: 'Diesel', quantity: 8000, capacity: 15000, reorderPoint: 4000 },
  { id: 'inv3', fuelType: 'Premium', quantity: 4500, capacity: 10000, reorderPoint: 2500 },
];

export const expensesData: Expense[] = [
  { id: 'exp1', category: 'Salary', amount: 2500, description: 'Monthly payroll', date: new Date('2023-10-25') },
  { id: 'exp2', category: 'Maintenance', amount: 350, description: 'Pump 2 repair', date: new Date('2023-10-24') },
  { id: 'exp3', category: 'Utilities', amount: 500, description: 'Electricity bill', date: new Date('2023-10-22') },
  { id: 'exp4', category: 'Delivery', amount: 1200, description: 'Fuel delivery charge', date: new Date('2023-10-20') },
];

export const fuelPricesData: FuelPrice[] = [
  { fuelType: 'Petrol', price: 1.50 },
  { fuelType: 'Diesel', price: 1.30 },
  { fuelType: 'Premium', price: 1.70 },
];
