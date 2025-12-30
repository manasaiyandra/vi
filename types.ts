
export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF'
}

export enum ScheduleType {
  OTC = 'OTC',
  H = 'Schedule H',
  H1 = 'Schedule H1',
  X = 'Schedule X'
}

export interface Medicine {
  id: string;
  name: string;
  brand: string;
  salt: string;
  schedule: ScheduleType;
  batchNumber: string;
  expiryDate: string;
  mfgDate: string;
  quantity: number;
  unit: 'Tablet' | 'Strip' | 'Bottle' | 'Injection';
  purchasePrice: number;
  mrp: number;
  gstPercent: 5 | 12 | 18;
  manufacturer: string;
  lowStockThreshold: number;
}

export interface Supplier {
  id: string;
  name: string;
  dlNumber: string;
  gstin: string;
  phone: string;
  address: string;
}

export interface SaleItem {
  medicineId: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  gstPercent: number;
  total: number;
}

export interface Sale {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: SaleItem[];
  subtotal: number;
  gstTotal: number;
  totalAmount: number;
  paymentMethod: 'Cash' | 'UPI';
  prescriptionRequired: boolean;
  doctorName?: string;
  prescriptionRef?: string;
}

export interface StoreConfig {
  name: string;
  address: string;
  dlNumber: string;
  gstin: string;
}
