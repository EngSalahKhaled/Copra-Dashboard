import { CurrencyCode } from '@/lib/config/app-mode';

export interface Supplier {
  id: string;
  company_id: string;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  tax_number: string;
  balance: number;
  currency: CurrencyCode;
  payment_terms: string;
  created_at: string;
}

export const mockSuppliers: Supplier[] = [
  { id: 'sup-001', company_id: 'mock-company-001', name: '3M Saudi Arabia',           contact_person: 'Ahmed Al-Rashidi',   phone: '0112345678', email: 'supplier@3m.com.sa',       address: 'الرياض، حي الملقا',       tax_number: '300111222300003', balance: 45000,  currency: 'SAR', payment_terms: '30 يوم',   created_at: '2024-06-01' },
  { id: 'sup-002', company_id: 'mock-company-001', name: 'Ceramic Pro Middle East',    contact_person: 'Mohammed Kassem',    phone: '0556789012', email: 'info@ceramicpro.me',       address: 'دبي، تيكوم',              tax_number: '',               balance: 12000,  currency: 'AED', payment_terms: '15 يوم',   created_at: '2024-07-15' },
  { id: 'sup-003', company_id: 'mock-company-001', name: 'XPEL Technologies Corp',    contact_person: 'Sarah Johnson',      phone: '0501112233', email: 'orders@xpel.com',           address: 'سان أنطونيو، تكساس',      tax_number: '',               balance: 28000,  currency: 'USD', payment_terms: '45 يوم',   created_at: '2024-08-20' },
  { id: 'sup-004', company_id: 'mock-company-001', name: 'Gyeon Quartz Korea',         contact_person: 'Ji-Woo Kim',         phone: '0512223334', email: 'export@gyeon.com',          address: 'سيول، كوريا الجنوبية',   tax_number: '',               balance: 8500,   currency: 'USD', payment_terms: '60 يوم',   created_at: '2025-01-10' },
  { id: 'sup-005', company_id: 'mock-company-001', name: 'شركة الفيصل للتوزيع',        contact_person: 'عبدالله الفيصل',     phone: '0523344556', email: 'sales@faisal-dist.sa',     address: 'الرياض، العارض',          tax_number: '300222333400003', balance: 19000,  currency: 'SAR', payment_terms: '30 يوم',   created_at: '2024-10-05' },
  { id: 'sup-006', company_id: 'mock-company-001', name: 'Avery Dennison Graphics',    contact_person: 'Mark Thompson',      phone: '0534455667', email: 'graphics@averydennison.com',address: 'أوهايو، الولايات المتحدة',tax_number: '',               balance: 5200,   currency: 'USD', payment_terms: '30 يوم',   created_at: '2025-03-01' },
  { id: 'sup-007', company_id: 'mock-company-001', name: 'مستودعات نقاء للكيماويات',   contact_person: 'سلطان القحطاني',     phone: '0545566778', email: 'naqaa@chemicals.sa',       address: 'الدمام، المنطقة الصناعية',tax_number: '300333444500003', balance: 7800,   currency: 'SAR', payment_terms: '30 يوم',   created_at: '2025-02-14' },
  { id: 'sup-008', company_id: 'mock-company-001', name: 'LLumar Window Films',        contact_person: 'David Chen',         phone: '0556677889', email: 'middleeast@llumar.com',    address: 'شنغهاي، الصين',           tax_number: '',               balance: 14000,  currency: 'USD', payment_terms: '45 يوم',   created_at: '2024-12-20' },
];
