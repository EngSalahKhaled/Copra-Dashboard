import { CurrencyCode } from '@/lib/config/app-mode';
import { InvoiceItem } from './invoices';

export interface PurchaseOrder {
  id: string;
  company_id: string;
  order_number: string;
  supplier_id: string;
  supplier_name: string;
  date: string;
  expected_date: string;
  items: InvoiceItem[];
  subtotal: number;
  tax_amount: number;
  total: number;
  currency: CurrencyCode;
  status: 'Pending' | 'Received' | 'Partial' | 'Cancelled';
  notes: string;
  created_at: string;
}

export interface PurchaseReturn {
  id: string;
  company_id: string;
  number: string;
  purchase_order_id: string;
  purchase_order_number: string;
  supplier_name: string;
  items: InvoiceItem[];
  total: number;
  currency: CurrencyCode;
  date: string;
  reason: string;
  created_at: string;
}

export interface DebitNote {
  id: string;
  company_id: string;
  number: string;
  purchase_order_id: string;
  purchase_order_number: string;
  supplier_name: string;
  amount: number;
  currency: CurrencyCode;
  date: string;
  reason: string;
  created_at: string;
}

export interface SupplierPayment {
  id: string;
  company_id: string;
  payment_number: string;
  supplier_id: string;
  supplier_name: string;
  amount: number;
  currency: CurrencyCode;
  method: string;
  account_id: string;
  account_name: string;
  date: string;
  notes: string;
  status: 'Completed' | 'Pending' | 'Failed';
  created_at: string;
}

const d = (offset: number) => { const dt = new Date(); dt.setDate(dt.getDate() - offset); return dt.toISOString().split('T')[0]; };

export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'po-001', company_id: 'mock-company-001', order_number: 'PO-2026-0001',
    supplier_id: 'sup-001', supplier_name: '3M Saudi Arabia',
    date: d(3), expected_date: d(-7),
    items: [
      { id: 'poi-001', product_id: 'prd-001', name: 'عازل حراري 3M Crystalline',  qty: 10, unit_price: 900,  discount: 0, tax_rate: 15, total: 10350 },
      { id: 'poi-002', product_id: 'prd-004', name: 'عازل شمسي 3M FX Premium',    qty: 15, unit_price: 550,  discount: 0, tax_rate: 15, total: 9487.5 },
    ],
    subtotal: 18000, tax_amount: 2700, total: 20700, currency: 'SAR',
    status: 'Received', notes: 'طلبية شهر يونيو من 3M', created_at: d(3),
  },
  {
    id: 'po-002', company_id: 'mock-company-001', order_number: 'PO-2026-0002',
    supplier_id: 'sup-002', supplier_name: 'Ceramic Pro Middle East',
    date: d(8), expected_date: d(-2),
    items: [
      { id: 'poi-003', product_id: 'prd-002', name: 'نانو سيراميك Ceramic Pro 9H', qty: 5, unit_price: 1350, discount: 0, tax_rate: 15, total: 7762.5 },
    ],
    subtotal: 6750, tax_amount: 1012.5, total: 7762.5, currency: 'AED',
    status: 'Received', notes: '', created_at: d(8),
  },
  {
    id: 'po-003', company_id: 'mock-company-001', order_number: 'PO-2026-0003',
    supplier_id: 'sup-003', supplier_name: 'XPEL Technologies Corp',
    date: d(15), expected_date: d(5),
    items: [
      { id: 'poi-004', product_id: 'prd-003', name: 'فيلم PPF XPEL Ultimate Plus', qty: 8, unit_price: 2200, discount: 0, tax_rate: 0, total: 17600 },
    ],
    subtotal: 17600, tax_amount: 0, total: 17600, currency: 'USD',
    status: 'Pending', notes: 'شحن دولي — متوقع الاستلام بعد 5 أيام', created_at: d(15),
  },
  {
    id: 'po-004', company_id: 'mock-company-001', order_number: 'PO-2026-0004',
    supplier_id: 'sup-007', supplier_name: 'مستودعات نقاء للكيماويات',
    date: d(20), expected_date: d(15),
    items: [
      { id: 'poi-005', product_id: 'prd-011', name: 'كريم عناية Gyeon Leather',  qty: 20, unit_price: 120,  discount: 0, tax_rate: 15, total: 2760 },
      { id: 'poi-006', product_id: 'prd-012', name: 'محلول إزالة الأوساخ 3M',   qty: 30, unit_price: 55,   discount: 0, tax_rate: 15, total: 1897.5 },
    ],
    subtotal: 3900, tax_amount: 585, total: 4485, currency: 'SAR',
    status: 'Partial', notes: 'تم استلام 50% من الطلبية', created_at: d(20),
  },
];

export const mockPurchaseReturns: PurchaseReturn[] = [
  {
    id: 'pr-001', company_id: 'mock-company-001', number: 'PRET-2026-0001',
    purchase_order_id: 'po-001', purchase_order_number: 'PO-2026-0001', supplier_name: '3M Saudi Arabia',
    items: [{ id: 'pri-001', product_id: 'prd-004', name: 'عازل شمسي 3M FX Premium (تالف)', qty: 2, unit_price: 550, discount: 0, tax_rate: 15, total: 1265 }],
    total: 1265, currency: 'SAR', date: d(1), reason: 'لفتان تالفتان عند الاستلام', created_at: d(1),
  },
];

export const mockDebitNotes: DebitNote[] = [
  {
    id: 'dn-001', company_id: 'mock-company-001', number: 'DN-2026-0001',
    purchase_order_id: 'po-002', purchase_order_number: 'PO-2026-0002', supplier_name: 'Ceramic Pro Middle East',
    amount: 1500, currency: 'AED', date: d(5), reason: 'تخفيض قيمة بسبب تأخر التسليم', created_at: d(5),
  },
];

export const mockSupplierPayments: SupplierPayment[] = [
  { id: 'sp-001', company_id: 'mock-company-001', payment_number: 'VPAY-2026-0001', supplier_id: 'sup-001', supplier_name: '3M Saudi Arabia',      amount: 20700, currency: 'SAR', method: 'تحويل بنكي', account_id: 'acc-002', account_name: 'البنك الأهلي السعودي', date: d(0), notes: 'تسديد كامل طلبية PO-2026-0001', status: 'Completed', created_at: d(0) },
  { id: 'sp-002', company_id: 'mock-company-001', payment_number: 'VPAY-2026-0002', supplier_id: 'sup-002', supplier_name: 'Ceramic Pro ME',         amount: 7762, currency: 'AED', method: 'تحويل بنكي', account_id: 'acc-005', account_name: 'حساب دولار أمريكي',   date: d(7), notes: 'تسديد طلبية PO-2026-0002',      status: 'Completed', created_at: d(7) },
  { id: 'sp-003', company_id: 'mock-company-001', payment_number: 'VPAY-2026-0003', supplier_id: 'sup-003', supplier_name: 'XPEL Technologies Corp', amount: 8800, currency: 'USD', method: 'تحويل دولي',  account_id: 'acc-005', account_name: 'حساب دولار أمريكي',   date: d(14), notes: 'دفعة أولى 50% للطلبية PO-2026-0003', status: 'Pending', created_at: d(14) },
];
