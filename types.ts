
export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  expiryDate: string;
  supplierId: string;
  barcode: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
}

export interface SaleItem {
  medicineId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  timestamp: string;
  items: SaleItem[];
  subtotal: number; // New: Total before discount
  discount: number; // New: Discount amount
  totalAmount: number; // Final total after discount
  totalCost: number;
  paymentMethod: 'cash' | 'card';
  clientId?: string;
  clientName?: string;
  clientPhone?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'pharmacist';
  lastLogin?: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface DashboardStats {
  todaySales: number;
  totalMedicines: number;
  lowStockItems: number;
  expiringSoon: number;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  POS = 'POS',
  INVENTORY = 'INVENTORY',
  CLIENTS = 'CLIENTS',
  SALES = 'SALES',
  EXPENSES = 'EXPENSES',
  SUPPLIERS = 'SUPPLIERS',
  REPORTS = 'REPORTS',
  AI_ASSISTANT = 'AI_ASSISTANT',
  SYSTEM = 'SYSTEM'
}
