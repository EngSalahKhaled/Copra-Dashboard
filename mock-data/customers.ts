import { CurrencyCode, DEFAULT_CURRENCY } from '@/lib/config/app-mode';

// ─── Shared Types ────────────────────────────────────────────────────────────

export interface Customer {
  id: string;
  company_id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  tax_number: string;
  balance: number;
  currency: CurrencyCode;
  total_invoices: number;
  created_at: string;
}

export const mockCustomers: Customer[] = [
  { id: 'cus-001', company_id: 'mock-company-001', name: 'شركة النخبة للمقاولات',    phone: '0501234567', email: 'info@nokba.com.sa',    address: 'الرياض، حي العليا، شارع التحلية',  tax_number: '300123456700003', balance: 15000,  currency: 'SAR', total_invoices: 7,  created_at: '2025-01-15' },
  { id: 'cus-002', company_id: 'mock-company-001', name: 'مؤسسة الريادة التجارية',   phone: '0559876543', email: 'hr@riyada.sa',          address: 'جدة، حي الزهراء، طريق الكورنيش', tax_number: '300234567800003', balance: 22000,  currency: 'SAR', total_invoices: 12, created_at: '2025-02-08' },
  { id: 'cus-003', company_id: 'mock-company-001', name: 'أحمد محمد السيد الغامدي', phone: '0533216547', email: 'ahmed.g@gmail.com',     address: 'الدمام، حي الفيصلية',              tax_number: '',               balance: 0,      currency: 'SAR', total_invoices: 3,  created_at: '2025-03-20' },
  { id: 'cus-004', company_id: 'mock-company-001', name: 'مجموعة التطوير العقاري',   phone: '0512345678', email: 'ceo@tatawwur.com',      address: 'الرياض، حي الورود، برج المملكة', tax_number: '300345678900003', balance: 45000,  currency: 'SAR', total_invoices: 18, created_at: '2024-11-01' },
  { id: 'cus-005', company_id: 'mock-company-001', name: 'مصطفى عبدالرحمن القحطاني',phone: '0567891234', email: 'mostafa.q@example.com', address: 'مكة المكرمة، حي العزيزية',         tax_number: '',               balance: 5600,   currency: 'SAR', total_invoices: 2,  created_at: '2025-04-05' },
  { id: 'cus-006', company_id: 'mock-company-001', name: 'شركة أوريكس للسيارات',     phone: '0544556677', email: 'fleet@oryx-auto.sa',    address: 'الرياض، حي السليمانية',           tax_number: '300456789100003', balance: 78000,  currency: 'SAR', total_invoices: 25, created_at: '2024-09-12' },
  { id: 'cus-007', company_id: 'mock-company-001', name: 'رانيا يوسف الشهراني',      phone: '0511223344', email: 'rania.sh@hotmail.com',  address: 'أبها، حي الوسام',                  tax_number: '',               balance: 0,      currency: 'SAR', total_invoices: 1,  created_at: '2026-01-03' },
  { id: 'cus-008', company_id: 'mock-company-001', name: 'مصنع الخليج للبلاستيك',    phone: '0568991122', email: 'orders@gulf-plastic.sa', address: 'الجبيل الصناعية، المنطقة الشرقية', tax_number: '300567891200003', balance: 112000, currency: 'SAR', total_invoices: 31, created_at: '2024-07-18' },
  { id: 'cus-009', company_id: 'mock-company-001', name: 'فهد سلطان العتيبي',         phone: '0522334455', email: 'fahad.o@yahoo.com',     address: 'القصيم، بريدة',                   tax_number: '',               balance: 2800,   currency: 'SAR', total_invoices: 4,  created_at: '2025-05-22' },
  { id: 'cus-010', company_id: 'mock-company-001', name: 'مستشفى الأمل الخاص',       phone: '0512234567', email: 'finance@amal-hosp.sa',  address: 'الطائف، حي الحوية',               tax_number: '300678912300003', balance: 35000,  currency: 'SAR', total_invoices: 9,  created_at: '2025-06-10' },
];
