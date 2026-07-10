import { CurrencyCode } from '@/lib/config/app-mode';

export interface Product {
  id: string;
  company_id: string;
  name: string;
  name_en: string;
  sku: string;
  category: string;
  unit: string;
  price: number;
  cost: number;
  cost_price?: number;
  stock: number;
  min_stock: number;
  warehouse_id: string;
  currency: CurrencyCode;
  tax_rate: number;
  status: 'Active' | 'Inactive' | 'Draft' | 'Out of Stock';
  description: string;
  created_at: string;
  image_url?: string;
}

export const mockProducts: Product[] = [
  { id: 'prd-001', company_id: 'mock-company-001', name: 'عازل حراري 3M Crystalline',        name_en: '3M Crystalline Window Film',      sku: '3M-CRY-001', category: 'عوازل',   unit: 'لفة',  price: 1800,  cost: 900,   stock: 45, min_stock: 10, warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'أفضل عازل حراري يحجب 99.9% من الأشعة فوق البنفسجية' },
  { id: 'prd-002', company_id: 'mock-company-001', name: 'نانو سيراميك Ceramic Pro 9H',      name_en: 'Ceramic Pro 9H Nano Coating',     sku: 'CP-9H-002',  category: 'نانو',    unit: 'طقم', price: 2800,  cost: 1350,  stock: 22, min_stock: 5,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'طلاء نانو سيراميكي نانومتري 9H متعدد الطبقات' },
  { id: 'prd-003', company_id: 'mock-company-001', name: 'فيلم PPF XPEL Ultimate Plus',      name_en: 'XPEL Ultimate Plus PPF',          sku: 'XP-PPF-003', category: 'PPF',     unit: 'متر', price: 4500,  cost: 2200,  stock: 18, min_stock: 5,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'أفضل فيلم حماية هياكل السيارات في العالم — self-healing' },
  { id: 'prd-004', company_id: 'mock-company-001', name: 'عازل شمسي 3M FX Premium',         name_en: '3M FX Premium Solar Film',        sku: '3M-FXP-004', category: 'عوازل',   unit: 'لفة',  price: 1200,  cost: 550,   stock: 62, min_stock: 15, warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'عازل شمسي احترافي متعدد الطبقات بمعامل حجب حراري عالي' },
  { id: 'prd-005', company_id: 'mock-company-001', name: 'نانو تيتانيوم Gyeon Q2 Mohs',     name_en: 'Gyeon Q2 Mohs Titanium Nano',    sku: 'GY-MHS-005', category: 'نانو',    unit: 'طقم', price: 2100,  cost: 980,   stock: 0,  min_stock: 3,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Inactive', description: 'طلاء نانو بتقنية التيتانيوم للحماية القصوى من الخدوش' },
  { id: 'prd-006', company_id: 'mock-company-001', name: 'عازل LLumar FormulaOne',           name_en: 'LLumar FormulaOne Window Film',   sku: 'LL-F1-006',  category: 'عوازل',   unit: 'لفة',  price: 1500,  cost: 720,   stock: 33, min_stock: 10, warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'فيلم تقليص الحرارة المتميز للسيارات والمنازل' },
  { id: 'prd-007', company_id: 'mock-company-001', name: 'PPF Avery Dennison Supreme',       name_en: 'Avery Dennison Supreme Defense', sku: 'AD-SPR-007', category: 'PPF',     unit: 'متر', price: 3800,  cost: 1900,  stock: 8,  min_stock: 3,  warehouse_id: 'wh-002', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'فيلم حماية الهياكل الاحترافي بخاصية self-healing المتقدمة' },
  { id: 'prd-008', company_id: 'mock-company-001', name: 'خدمة تركيب عازل حراري',           name_en: 'Window Film Installation Service',sku: 'SRV-WFI-008',category: 'خدمات',  unit: 'سيارة',price: 800,   cost: 300,   stock: 999,min_stock: 0,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'خدمة تركيب احترافية للعوازل الحرارية مع ضمان سنة' },
  { id: 'prd-009', company_id: 'mock-company-001', name: 'خدمة تلميع وبوليش احترافية',      name_en: 'Professional Polishing Service',  sku: 'SRV-POL-009',category: 'خدمات',  unit: 'سيارة',price: 1200,  cost: 450,   stock: 999,min_stock: 0,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'تلميع بوليش 3 مراحل باستخدام معدات DA و Rotary' },
  { id: 'prd-010', company_id: 'mock-company-001', name: 'باقة العناية الشاملة بالسيارة',   name_en: 'Full Car Care Package',           sku: 'PKG-CCP-010',category: 'باقات',  unit: 'باقة', price: 3500,  cost: 1500,  stock: 999,min_stock: 0,  warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'تشمل: غسيل، تلميع، نانو كوتنج، وعازل حراري شامل' },
  { id: 'prd-011', company_id: 'mock-company-001', name: 'كريم عناية داخلية Gyeon Leather', name_en: 'Gyeon Leather Care Cream',        sku: 'GY-LTH-011', category: 'مستهلكات',unit: 'علبة', price: 280,   cost: 120,   stock: 85, min_stock: 20, warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'كريم عناية ومرونة الجلود الداخلية بتقنية نانو' },
  { id: 'prd-012', company_id: 'mock-company-001', name: 'محلول إزالة الأوساخ 3M Tar',     name_en: '3M Tar and Grease Remover',       sku: '3M-TAR-012', category: 'مستهلكات',unit: 'لتر',  price: 120,   cost: 55,    stock: 120,min_stock: 30, warehouse_id: 'wh-001', currency: 'SAR', tax_rate: 15, status: 'Active',   description: 'محلول إزالة القطران والشحوم من هياكل السيارات' },

  // English-formatted products - to be stored with created_at
].map((p, i) => ({ ...p, currency: p.currency as CurrencyCode, status: p.status as any, created_at: `2025-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2,'0')}` })) as Product[];
