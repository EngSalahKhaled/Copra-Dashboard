import { CurrencyCode } from '@/lib/config/app-mode';

export interface Account {
  id: string;
  company_id: string;
  name: string;
  code: string;
  type: 'cash' | 'bank' | 'credit';
  currency: CurrencyCode;
  balance: number;
  bank_name: string;
  account_number: string;
  iban: string;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface Expense {
  id: string;
  company_id: string;
  account_id: string;
  account_name: string;
  amount: number;
  currency: CurrencyCode;
  category: string;
  date: string;
  notes: string;
  created_at: string;
  created_by: string;
}

export interface Revenue {
  id: string;
  company_id: string;
  account_id: string;
  account_name: string;
  amount: number;
  currency: CurrencyCode;
  description: string;
  reference: string;
  date: string;
  created_at: string;
  created_by: string;
}

const d = (offset: number) => { const dt = new Date(); dt.setDate(dt.getDate() - offset); return dt.toISOString().split('T')[0]; };

export const mockAccounts: Account[] = [
  { id: 'acc-001', company_id: 'mock-company-001', name: 'الخزينة الرئيسية',     code: '1101', type: 'cash',  currency: 'SAR', balance: 28500,  bank_name: '',              account_number: '',            iban: '',                             status: 'Active',   created_at: '2024-01-01' },
  { id: 'acc-002', company_id: 'mock-company-001', name: 'البنك الأهلي السعودي', code: '1102', type: 'bank',  currency: 'SAR', balance: 154320, bank_name: 'البنك الأهلي',   account_number: '1234567890',  iban: 'SA0380000000608010167519',      status: 'Active',   created_at: '2024-01-01' },
  { id: 'acc-003', company_id: 'mock-company-001', name: 'بنك الراجحي',          code: '1103', type: 'bank',  currency: 'SAR', balance: 87000,  bank_name: 'بنك الراجحي',    account_number: '9876543210',  iban: 'SA8080000494608010167519',      status: 'Active',   created_at: '2024-01-01' },
  { id: 'acc-004', company_id: 'mock-company-001', name: 'صندوق المصاريف اليومية',code: '1104', type: 'cash', currency: 'SAR', balance: 3800,   bank_name: '',              account_number: '',            iban: '',                             status: 'Active',   created_at: '2024-06-01' },
  { id: 'acc-005', company_id: 'mock-company-001', name: 'حساب دولار أمريكي',    code: '1105', type: 'bank',  currency: 'USD', balance: 25000,  bank_name: 'البنك الأهلي',   account_number: '0011223344',  iban: 'SA0380000000608010167999',      status: 'Active',   created_at: '2024-03-01' },
];

export const mockExpenses: Expense[] = [
  { id: 'exp-001', company_id: 'mock-company-001', account_id: 'acc-002', account_name: 'البنك الأهلي السعودي', amount: 12000, currency: 'SAR', category: 'إيجار المحل',           date: d(1),  notes: 'إيجار شهر يونيو 2026',              created_at: d(1),  created_by: 'mock-user-001' },
  { id: 'exp-002', company_id: 'mock-company-001', account_id: 'acc-001', account_name: 'الخزينة الرئيسية',     amount: 850,   currency: 'SAR', category: 'مستلزمات مكتبية',         date: d(3),  notes: 'طباعة، أقلام، دفاتر',               created_at: d(3),  created_by: 'mock-user-001' },
  { id: 'exp-003', company_id: 'mock-company-001', account_id: 'acc-003', account_name: 'بنك الراجحي',          amount: 4500,  currency: 'SAR', category: 'رواتب موظفين',            date: d(5),  notes: 'سلفة راتب — محمد العتيبي',          created_at: d(5),  created_by: 'mock-user-001' },
  { id: 'exp-004', company_id: 'mock-company-001', account_id: 'acc-001', account_name: 'الخزينة الرئيسية',     amount: 380,   currency: 'SAR', category: 'مصاريف نقل وتوصيل',       date: d(7),  notes: 'توصيل طلبية للعميل — شركة النخبة',  created_at: d(7),  created_by: 'mock-user-002' },
  { id: 'exp-005', company_id: 'mock-company-001', account_id: 'acc-002', account_name: 'البنك الأهلي السعودي', amount: 2200,  currency: 'SAR', category: 'فاتورة كهرباء',           date: d(10), notes: 'فاتورة كهرباء يونيو 2026',          created_at: d(10), created_by: 'mock-user-001' },
  { id: 'exp-006', company_id: 'mock-company-001', account_id: 'acc-001', account_name: 'الخزينة الرئيسية',     amount: 650,   currency: 'SAR', category: 'مواد تنظيف',              date: d(12), notes: 'شراء مستهلكات تنظيف المحل',         created_at: d(12), created_by: 'mock-user-002' },
  { id: 'exp-007', company_id: 'mock-company-001', account_id: 'acc-003', account_name: 'بنك الراجحي',          amount: 1800,  currency: 'SAR', category: 'تسويق وإعلان',            date: d(15), notes: 'إعلانات سناب شات — حملة يونيو',    created_at: d(15), created_by: 'mock-user-001' },
  { id: 'exp-008', company_id: 'mock-company-001', account_id: 'acc-001', account_name: 'الخزينة الرئيسية',     amount: 480,   currency: 'SAR', category: 'صيانة معدات',             date: d(18), notes: 'صيانة كومبريسور التركيب',           created_at: d(18), created_by: 'mock-user-001' },
];

export const mockRevenues: Revenue[] = [
  { id: 'rev-001', company_id: 'mock-company-001', account_id: 'acc-003', account_name: 'بنك الراجحي',          amount: 18285, currency: 'SAR', description: 'تحصيل فاتورة INV-2026-0001', reference: 'inv-001', date: d(0),  created_at: d(0),  created_by: 'mock-user-001' },
  { id: 'rev-002', company_id: 'mock-company-001', account_id: 'acc-001', account_name: 'الخزينة الرئيسية',     amount: 4600,  currency: 'SAR', description: 'تحصيل فاتورة INV-2026-0003', reference: 'inv-003', date: d(9),  created_at: d(9),  created_by: 'mock-user-001' },
  { id: 'rev-003', company_id: 'mock-company-001', account_id: 'acc-002', account_name: 'البنك الأهلي السعودي', amount: 10580, currency: 'SAR', description: 'شيك فاتورة INV-2026-0006',   reference: 'inv-006', date: d(19), created_at: d(19), created_by: 'mock-user-001' },
  { id: 'rev-004', company_id: 'mock-company-001', account_id: 'acc-002', account_name: 'البنك الأهلي السعودي', amount: 11845, currency: 'SAR', description: 'بطاقة فاتورة INV-2026-0008', reference: 'inv-008', date: d(24), created_at: d(24), created_by: 'mock-user-002' },
];
