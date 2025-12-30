
import { Medicine, ScheduleType, Supplier, StoreConfig } from './types';

export const STORE_CONFIG: StoreConfig = {
  name: "Apex Pharmacy & Wellness",
  address: "123 Market Road, Koramangala, Bangalore - 560034",
  dlNumber: "DL-KA-BNG-123456",
  gstin: "29AAAAA0000A1Z5"
};

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'm1',
    name: 'Augmentin 625 Duo',
    brand: 'GlaxoSmithKline',
    salt: 'Amoxycillin & Potassium Clavulanate',
    schedule: ScheduleType.H,
    batchNumber: 'AUG2401',
    expiryDate: '2025-06-30',
    mfgDate: '2023-12-01',
    quantity: 120,
    unit: 'Strip',
    purchasePrice: 150,
    mrp: 201.27,
    gstPercent: 12,
    manufacturer: 'GSK Pharmaceuticals',
    lowStockThreshold: 20
  },
  {
    id: 'm2',
    name: 'Pan-D',
    brand: 'Alkem Laboratories',
    salt: 'Pantoprazole & Domperidone',
    schedule: ScheduleType.OTC,
    batchNumber: 'PAND002',
    expiryDate: '2024-05-15', // Near expiry
    mfgDate: '2022-11-10',
    quantity: 15,
    unit: 'Strip',
    purchasePrice: 110,
    mrp: 145.00,
    gstPercent: 12,
    manufacturer: 'Alkem Labs',
    lowStockThreshold: 30
  },
  {
    id: 'm3',
    name: 'Calpol 650',
    brand: 'GSK',
    salt: 'Paracetamol 650mg',
    schedule: ScheduleType.OTC,
    batchNumber: 'CALP889',
    expiryDate: '2026-12-31',
    mfgDate: '2024-01-01',
    quantity: 500,
    unit: 'Tablet',
    purchasePrice: 1.2,
    mrp: 2.5,
    gstPercent: 12,
    manufacturer: 'GSK',
    lowStockThreshold: 100
  },
  {
    id: 'm4',
    name: 'Dolo 650',
    brand: 'Micro Labs',
    salt: 'Paracetamol 650mg',
    schedule: ScheduleType.OTC,
    batchNumber: 'DOLO556',
    expiryDate: '2025-10-15',
    mfgDate: '2023-09-10',
    quantity: 8, // Low stock
    unit: 'Strip',
    purchasePrice: 22,
    mrp: 30,
    gstPercent: 5,
    manufacturer: 'Micro Labs Ltd',
    lowStockThreshold: 20
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 's1',
    name: 'Vikas Pharma Distributors',
    dlNumber: 'DL-29-998877',
    gstin: '29BBBBB1111B1Z2',
    phone: '+91 9876543210',
    address: 'Wholesale Market, Bangalore'
  }
];
