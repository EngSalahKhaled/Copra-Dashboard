import { CurrencyCode } from '@/lib/config/app-mode';
import { InvoiceItem } from './invoices';

export type QuotationStatus = 'Accepted' | 'Pending' | 'Rejected' | 'Expired' | 'Draft';

export interface Quotation {
  id: string;
  company_id: string;
  quotation_number: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  date: string;
  expiry_date: string;
  items: InvoiceItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
  currency: CurrencyCode;
  status: QuotationStatus;
  notes: string;
  created_at: string;
}

const d = (offset: number) => { const dt = new Date(); dt.setDate(dt.getDate() - offset); return dt.toISOString().split('T')[0]; };

export const mockQuotations: Quotation[] = [
  {
    id: 'quo-001', company_id: 'mock-company-001',
    quotation_number: 'QUO-2026-0001', customer_id: 'cus-006', customer_name: 'شركة أوريكس للسيارات',
    customer_phone: '0544556677', date: d(2), expiry_date: d(-13),
    items: [{ id: 'qi-001', product_id: 'prd-003', name: 'فيلم PPF XPEL Ultimate Plus', qty: 3, unit_price: 4500, discount: 0, tax_rate: 15, total: 15525 }],
    subtotal: 13500, discount_amount: 0, tax_amount: 2025, total: 15525, currency: 'SAR',
    status: 'Accepted', notes: 'تم التحويل إلى فاتورة INV-2026-0001', created_at: d(2),
  },
  {
    id: 'quo-002', company_id: 'mock-company-001',
    quotation_number: 'QUO-2026-0002', customer_id: 'cus-004', customer_name: 'مجموعة التطوير العقاري',
    customer_phone: '0512345678', date: d(6), expiry_date: d(-9),
    items: [{ id: 'qi-002', product_id: 'prd-010', name: 'باقة العناية الشاملة', qty: 5, unit_price: 3500, discount: 5, tax_rate: 15, total: 19118.75 }],
    subtotal: 17500, discount_amount: 875, tax_amount: 2493.75, total: 19118.75, currency: 'SAR',
    status: 'Accepted', notes: 'خصم 5% لأسطول الشركة', created_at: d(6),
  },
  {
    id: 'quo-003', company_id: 'mock-company-001',
    quotation_number: 'QUO-2026-0003', customer_id: 'cus-010', customer_name: 'مستشفى الأمل الخاص',
    customer_phone: '0512234567', date: d(8), expiry_date: d(7),
    items: [{ id: 'qi-003', product_id: 'prd-001', name: 'عازل حراري 3M Crystalline', qty: 12, unit_price: 1800, discount: 15, tax_rate: 15, total: 21114 }],
    subtotal: 21600, discount_amount: 3240, tax_amount: 2754, total: 21114, currency: 'SAR',
    status: 'Pending', notes: 'في انتظار موافقة إدارة المستشفى', created_at: d(8),
  },
  {
    id: 'quo-004', company_id: 'mock-company-001',
    quotation_number: 'QUO-2026-0004', customer_id: 'cus-001', customer_name: 'شركة النخبة للمقاولات',
    customer_phone: '0501234567', date: d(30), expiry_date: d(15),
    items: [{ id: 'qi-004', product_id: 'prd-006', name: 'عازل LLumar FormulaOne', qty: 8, unit_price: 1500, discount: 0, tax_rate: 15, total: 13800 }],
    subtotal: 12000, discount_amount: 0, tax_amount: 1800, total: 13800, currency: 'SAR',
    status: 'Expired', notes: 'انتهت صلاحية العرض دون رد', created_at: d(30),
  },
  {
    id: 'quo-005', company_id: 'mock-company-001',
    quotation_number: 'QUO-2026-0005', customer_id: 'cus-005', customer_name: 'مصطفى عبدالرحمن القحطاني',
    customer_phone: '0567891234', date: d(1), expiry_date: d(-14),
    items: [
      { id: 'qi-005', product_id: 'prd-002', name: 'نانو سيراميك Ceramic Pro 9H', qty: 1, unit_price: 2800, discount: 0, tax_rate: 15, total: 3220 },
      { id: 'qi-006', product_id: 'prd-009', name: 'خدمة تلميع احترافية',        qty: 1, unit_price: 1200, discount: 0, tax_rate: 15, total: 1380 },
    ],
    subtotal: 4000, discount_amount: 0, tax_amount: 600, total: 4600, currency: 'SAR',
    status: 'Draft', notes: '', created_at: d(1),
  },
];
