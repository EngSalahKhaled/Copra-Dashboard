import { CurrencyCode, generateInvoiceNumber } from '@/lib/config/app-mode';

export interface InvoiceItem {
  id: string;
  product_id: string;
  name: string;
  qty: number;
  unit_price: number;
  discount: number;
  tax_rate: number;
  total: number;
}

export type InvoiceStatus = 'Paid' | 'Unpaid' | 'Overdue' | 'Draft' | 'Cancelled';
export type PaymentType = 'نقدي' | 'آجل' | 'شيك' | 'تحويل بنكي' | 'بطاقة';

export interface Invoice {
  id: string;
  company_id: string;
  invoice_number: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_tax: string;
  date: string;
  due_date: string;
  items: InvoiceItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
  currency: CurrencyCode;
  status: InvoiceStatus;
  payment_type: PaymentType;
  notes: string;
  created_at: string;
  created_by: string;
}

const d = (offset: number): string => {
  const dt = new Date(); dt.setDate(dt.getDate() - offset);
  return dt.toISOString().split('T')[0];
};

export const mockInvoices: Invoice[] = [
  {
    id: 'inv-001', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0001', customer_id: 'cus-006', customer_name: 'شركة أوريكس للسيارات',
    customer_phone: '0544556677', customer_address: 'الرياض، حي السليمانية', customer_tax: '300456789100003',
    date: d(1), due_date: d(-29), items: [
      { id: 'ii-001', product_id: 'prd-003', name: 'فيلم PPF XPEL Ultimate Plus', qty: 3, unit_price: 4500, discount: 0, tax_rate: 15, total: 15525 },
      { id: 'ii-002', product_id: 'prd-008', name: 'خدمة تركيب عازل حراري',      qty: 3, unit_price: 800,  discount: 0, tax_rate: 15, total: 2760  },
    ],
    subtotal: 15900, discount_amount: 0, tax_amount: 2385, total: 18285, currency: 'SAR',
    status: 'Paid', payment_type: 'تحويل بنكي', notes: 'أسطول شركة أوريكس — 3 سيارات', created_at: d(1), created_by: 'mock-user-001',
  },
  {
    id: 'inv-002', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0002', customer_id: 'cus-004', customer_name: 'مجموعة التطوير العقاري',
    customer_phone: '0512345678', customer_address: 'الرياض، حي الورود', customer_tax: '300345678900003',
    date: d(5), due_date: d(-25), items: [
      { id: 'ii-003', product_id: 'prd-010', name: 'باقة العناية الشاملة بالسيارة', qty: 5, unit_price: 3500, discount: 5, tax_rate: 15, total: 19168.75 },
    ],
    subtotal: 17500, discount_amount: 875, tax_amount: 2493.75, total: 19118.75, currency: 'SAR',
    status: 'Unpaid', payment_type: 'آجل', notes: 'أسطول شركة التطوير — 5 مركبات — خصم 5%', created_at: d(5), created_by: 'mock-user-001',
  },
  {
    id: 'inv-003', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0003', customer_id: 'cus-003', customer_name: 'أحمد محمد السيد الغامدي',
    customer_phone: '0533216547', customer_address: 'الدمام، حي الفيصلية', customer_tax: '',
    date: d(10), due_date: d(-5), items: [
      { id: 'ii-004', product_id: 'prd-002', name: 'نانو سيراميك Ceramic Pro 9H', qty: 1, unit_price: 2800, discount: 0, tax_rate: 15, total: 3220 },
      { id: 'ii-005', product_id: 'prd-009', name: 'خدمة تلميع وبوليش احترافية', qty: 1, unit_price: 1200, discount: 0, tax_rate: 15, total: 1380 },
    ],
    subtotal: 4000, discount_amount: 0, tax_amount: 600, total: 4600, currency: 'SAR',
    status: 'Paid', payment_type: 'نقدي', notes: '', created_at: d(10), created_by: 'mock-user-001',
  },
  {
    id: 'inv-004', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0004', customer_id: 'cus-008', customer_name: 'مصنع الخليج للبلاستيك',
    customer_phone: '0568991122', customer_address: 'الجبيل الصناعية', customer_tax: '300567891200003',
    date: d(15), due_date: d(0), items: [
      { id: 'ii-006', product_id: 'prd-001', name: 'عازل حراري 3M Crystalline', qty: 8, unit_price: 1800, discount: 10, tax_rate: 15, total: 14904 },
    ],
    subtotal: 14400, discount_amount: 1440, tax_amount: 1944, total: 14904, currency: 'SAR',
    status: 'Overdue', payment_type: 'آجل', notes: 'مصنع الخليج — 8 لفات بخصم 10%', created_at: d(15), created_by: 'mock-user-001',
  },
  {
    id: 'inv-005', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0005', customer_id: 'cus-009', customer_name: 'فهد سلطان العتيبي',
    customer_phone: '0522334455', customer_address: 'القصيم، بريدة', customer_tax: '',
    date: d(3), due_date: d(-12), items: [
      { id: 'ii-007', product_id: 'prd-004', name: 'عازل شمسي 3M FX Premium', qty: 2, unit_price: 1200, discount: 0, tax_rate: 15, total: 2760 },
    ],
    subtotal: 2400, discount_amount: 0, tax_amount: 360, total: 2760, currency: 'SAR',
    status: 'Unpaid', payment_type: 'آجل', notes: '', created_at: d(3), created_by: 'mock-user-002',
  },
  {
    id: 'inv-006', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0006', customer_id: 'cus-001', customer_name: 'شركة النخبة للمقاولات',
    customer_phone: '0501234567', customer_address: 'الرياض، حي العليا', customer_tax: '300123456700003',
    date: d(20), due_date: d(-10), items: [
      { id: 'ii-008', product_id: 'prd-007', name: 'PPF Avery Dennison Supreme', qty: 2, unit_price: 3800, discount: 0, tax_rate: 15, total: 8740 },
      { id: 'ii-009', product_id: 'prd-008', name: 'خدمة تركيب عازل حراري',    qty: 2, unit_price: 800,  discount: 0, tax_rate: 15, total: 1840 },
    ],
    subtotal: 9200, discount_amount: 0, tax_amount: 1380, total: 10580, currency: 'SAR',
    status: 'Paid', payment_type: 'شيك', notes: '', created_at: d(20), created_by: 'mock-user-001',
  },
  {
    id: 'inv-007', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0007', customer_id: 'cus-010', customer_name: 'مستشفى الأمل الخاص',
    customer_phone: '0512234567', customer_address: 'الطائف، حي الحوية', customer_tax: '300678912300003',
    date: d(7), due_date: d(-23), items: [
      { id: 'ii-010', product_id: 'prd-001', name: 'عازل حراري 3M Crystalline', qty: 12, unit_price: 1800, discount: 15, tax_rate: 15, total: 21114 },
    ],
    subtotal: 21600, discount_amount: 3240, tax_amount: 2754, total: 21114, currency: 'SAR',
    status: 'Draft', payment_type: 'آجل', notes: 'سيارات المستشفى — 12 مركبة — عرض خاص', created_at: d(7), created_by: 'mock-user-001',
  },
  {
    id: 'inv-008', company_id: 'mock-company-001',
    invoice_number: 'INV-2026-0008', customer_id: 'cus-002', customer_name: 'مؤسسة الريادة التجارية',
    customer_phone: '0559876543', customer_address: 'جدة، حي الزهراء', customer_tax: '300234567800003',
    date: d(25), due_date: d(-5), items: [
      { id: 'ii-011', product_id: 'prd-006', name: 'عازل LLumar FormulaOne',    qty: 5, unit_price: 1500, discount: 0, tax_rate: 15, total: 8625 },
      { id: 'ii-012', product_id: 'prd-011', name: 'كريم عناية Gyeon Leather',  qty: 10, unit_price: 280, discount: 0, tax_rate: 15, total: 3220 },
    ],
    subtotal: 10300, discount_amount: 0, tax_amount: 1545, total: 11845, currency: 'SAR',
    status: 'Paid', payment_type: 'بطاقة', notes: '', created_at: d(25), created_by: 'mock-user-002',
  },
];
