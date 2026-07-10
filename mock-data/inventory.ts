import { CurrencyCode } from '@/lib/config/app-mode';

export interface Warehouse {
  id: string;
  company_id: string;
  name: string;
  location: string;
  manager: string;
  phone: string;
  capacity: number;
  current_stock: number;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface InventoryVoucher {
  id: string;
  company_id: string;
  number: string;
  type: 'إضافة' | 'سحب' | 'تحويل';
  warehouse_id: string;
  warehouse_name: string;
  product_id: string;
  product_name: string;
  qty: number;
  unit_cost: number;
  currency: CurrencyCode;
  date: string;
  notes: string;
  created_at: string;
  created_by: string;
}

export interface InventoryCounting {
  id: string;
  company_id: string;
  number: string;
  warehouse_id: string;
  warehouse_name: string;
  date: string;
  counted_by: string;
  products_counted: number;
  discrepancies: number;
  status: 'Draft' | 'In Progress' | 'Completed';
  notes: string;
  created_at: string;
}

export interface PriceList {
  id: string;
  company_id: string;
  name: string;
  currency: CurrencyCode;
  customer_type: string;
  discount_pct: number;
  valid_from: string;
  valid_to: string;
  status: 'Active' | 'Inactive';
  products_count: number;
  created_at: string;
}

const d = (offset: number) => { const dt = new Date(); dt.setDate(dt.getDate() - offset); return dt.toISOString().split('T')[0]; };

export const mockWarehouses: Warehouse[] = [
  { id: 'wh-001', company_id: 'mock-company-001', name: 'المستودع الرئيسي - الرياض', location: 'الرياض، المنطقة الصناعية الأولى', manager: 'خالد السيف',  phone: '0561234567', capacity: 500, current_stock: 347, status: 'Active',   created_at: '2024-01-01' },
  { id: 'wh-002', company_id: 'mock-company-001', name: 'فرع جدة',                   location: 'جدة، حي الصناعية الجديدة',       manager: 'عمر الغامدي', phone: '0572345678', capacity: 200, current_stock: 89,  status: 'Active',   created_at: '2024-06-01' },
  { id: 'wh-003', company_id: 'mock-company-001', name: 'مستودع الدمام',             location: 'الدمام، المنطقة الصناعية',        manager: 'سعد العتيبي', phone: '0583456789', capacity: 150, current_stock: 0,   status: 'Inactive', created_at: '2024-09-01' },
];

export const mockInventoryVouchers: InventoryVoucher[] = [
  { id: 'iv-001', company_id: 'mock-company-001', number: 'IVN-2026-0001', type: 'إضافة',  warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-001', product_name: 'عازل حراري 3M Crystalline',  qty: 10, unit_cost: 900,  currency: 'SAR', date: d(3),  notes: 'استلام من طلبية PO-2026-0001', created_at: d(3),  created_by: 'mock-user-001' },
  { id: 'iv-002', company_id: 'mock-company-001', number: 'IVN-2026-0002', type: 'إضافة',  warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-004', product_name: 'عازل شمسي 3M FX Premium',    qty: 15, unit_cost: 550,  currency: 'SAR', date: d(3),  notes: 'استلام من طلبية PO-2026-0001', created_at: d(3),  created_by: 'mock-user-001' },
  { id: 'iv-003', company_id: 'mock-company-001', number: 'IVN-2026-0003', type: 'سحب',    warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-003', product_name: 'فيلم PPF XPEL Ultimate Plus', qty: 3,  unit_cost: 2200, currency: 'SAR', date: d(1),  notes: 'صرف لفاتورة INV-2026-0001',    created_at: d(1),  created_by: 'mock-user-002' },
  { id: 'iv-004', company_id: 'mock-company-001', number: 'IVN-2026-0004', type: 'إضافة',  warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-002', product_name: 'نانو سيراميك Ceramic Pro 9H', qty: 5,  unit_cost: 1350, currency: 'SAR', date: d(8),  notes: 'استلام من طلبية PO-2026-0002', created_at: d(8),  created_by: 'mock-user-001' },
  { id: 'iv-005', company_id: 'mock-company-001', number: 'IVN-2026-0005', type: 'تحويل', warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-007', product_name: 'PPF Avery Dennison Supreme',  qty: 3,  unit_cost: 1900, currency: 'SAR', date: d(12), notes: 'تحويل إلى مستودع جدة',          created_at: d(12), created_by: 'mock-user-001' },
  { id: 'iv-006', company_id: 'mock-company-001', number: 'IVN-2026-0006', type: 'سحب',    warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', product_id: 'prd-001', product_name: 'عازل حراري 3M Crystalline',  qty: 8,  unit_cost: 900,  currency: 'SAR', date: d(15), notes: 'صرف لفاتورة INV-2026-0004',    created_at: d(15), created_by: 'mock-user-002' },
];

export const mockInventoryCountings: InventoryCounting[] = [
  { id: 'ic-001', company_id: 'mock-company-001', number: 'CNT-2026-0001', warehouse_id: 'wh-001', warehouse_name: 'المستودع الرئيسي - الرياض', date: d(20), counted_by: 'خالد السيف', products_counted: 12, discrepancies: 2, status: 'Completed',   notes: 'جرد نهاية الربع الثاني', created_at: d(20) },
  { id: 'ic-002', company_id: 'mock-company-001', number: 'CNT-2026-0002', warehouse_id: 'wh-002', warehouse_name: 'فرع جدة',                   date: d(5),  counted_by: 'عمر الغامدي', products_counted: 7,  discrepancies: 0, status: 'In Progress', notes: '', created_at: d(5) },
];

export const mockPriceLists: PriceList[] = [
  { id: 'pl-001', company_id: 'mock-company-001', name: 'قائمة أسعار VIP',           currency: 'SAR', customer_type: 'VIP',        discount_pct: 15, valid_from: '2026-01-01', valid_to: '2026-12-31', status: 'Active',   products_count: 12, created_at: '2026-01-01' },
  { id: 'pl-002', company_id: 'mock-company-001', name: 'قائمة أسعار الجملة',        currency: 'SAR', customer_type: 'Wholesale',   discount_pct: 20, valid_from: '2026-01-01', valid_to: '2026-12-31', status: 'Active',   products_count: 10, created_at: '2026-01-01' },
  { id: 'pl-003', company_id: 'mock-company-001', name: 'قائمة الأسعار الموسمية',    currency: 'SAR', customer_type: 'General',     discount_pct: 10, valid_from: '2026-06-01', valid_to: '2026-09-30', status: 'Active',   products_count: 8,  created_at: '2026-05-25' },
  { id: 'pl-004', company_id: 'mock-company-001', name: 'أسعار المنشآت الحكومية',   currency: 'SAR', customer_type: 'Government',  discount_pct: 5,  valid_from: '2025-01-01', valid_to: '2025-12-31', status: 'Inactive', products_count: 6,  created_at: '2024-12-15' },
];
