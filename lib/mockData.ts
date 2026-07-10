/**
 * Mock Data Store — used when the app is running in mock auth mode
 * (i.e. company_id starts with 'mock-').
 *
 * All pages should call `isMockMode(companyId)` and if true, use
 * getMockData(table) instead of querying Supabase.
 */

export function isMockMode(companyId?: string | null): boolean {
  return !companyId || companyId.startsWith('mock-');
}

// ─── Shared types ─────────────────────────────────────────────────────────────

export type MockRecord = Record<string, any>;

// ─── Mock datasets ────────────────────────────────────────────────────────────

const today = new Date().toISOString().split('T')[0];
const yd = (d: number) => {
  const dt = new Date(); dt.setDate(dt.getDate() - d);
  return dt.toISOString().split('T')[0];
};

export const MOCK_DATA: Record<string, MockRecord[]> = {

  expenses: [
    { id: 'exp-1', amount: 1200,  date: yd(1),  category: 'مصاريف تشغيلية',    account_name: 'الخزينة الرئيسية' },
    { id: 'exp-2', amount: 4500,  date: yd(3),  category: 'إيجار',              account_name: 'الحساب البنكي'    },
    { id: 'exp-3', amount: 850,   date: yd(5),  category: 'مصاريف تسويق',       account_name: 'الخزينة الرئيسية' },
    { id: 'exp-4', amount: 2200,  date: yd(7),  category: 'رواتب',              account_name: 'الحساب البنكي'    },
    { id: 'exp-5', amount: 380,   date: yd(10), category: 'مستلزمات مكتب',      account_name: 'الخزينة الرئيسية' },
  ],

  revenues: [
    { id: 'rev-1', amount: 8500,  date: yd(1),  category: 'مبيعات خدمات', description: 'دفعة عميل - فاتورة INV-001', account_name: 'الخزينة الرئيسية', account_id: 'acc-1' },
    { id: 'rev-2', amount: 15000, date: yd(4),  category: 'مبيعات خدمات', description: 'تحويل بنكي - فاتورة INV-002', account_name: 'الحساب البنكي', account_id: 'acc-2' },
    { id: 'rev-3', amount: 3200,  date: yd(8),  category: 'خدمات صيانة', description: 'نقدي - خدمة تركيب',           account_name: 'الخزينة الرئيسية', account_id: 'acc-1' },
  ],

  accounts: [
    { id: 'acc-1', code: '1001', name: 'الخزينة الرئيسية', type: 'cash',    balance: 25000, currency: 'SAR' },
    { id: 'acc-2', code: '1002', name: 'الحساب البنكي',    type: 'bank',    balance: 87500, currency: 'SAR' },
    { id: 'acc-3', code: '1003', name: 'صندوق المصاريف',   type: 'cash',    balance: 3500,  currency: 'SAR' },
  ],

  invoices: [
    { id: 'inv-1', invoice_number: 'INV-0001', customer_name: 'شركة النخبة',      date: yd(1),  due_date: yd(-14), total: 8500,  status: 'Paid',    payment_type: 'نقدي'   },
    { id: 'inv-2', invoice_number: 'INV-0002', customer_name: 'مؤسسة الريادة',    date: yd(5),  due_date: yd(-7),  total: 15000, status: 'Unpaid',  payment_type: 'آجل'    },
    { id: 'inv-3', invoice_number: 'INV-0003', customer_name: 'أحمد محمد السيد',  date: yd(10), due_date: yd(5),   total: 3200,  status: 'Paid',    payment_type: 'نقدي'   },
    { id: 'inv-4', invoice_number: 'INV-0004', customer_name: 'مجموعة التطوير',   date: yd(15), due_date: yd(0),   total: 22000, status: 'Overdue', payment_type: 'آجل'    },
    { id: 'inv-5', invoice_number: 'INV-0005', customer_name: 'مصطفى عبدالرحمن', date: yd(20), due_date: yd(-5),  total: 5600,  status: 'Draft',   payment_type: 'نقدي'   },
  ],

  quotations: [
    { id: 'quo-1', quotation_number: 'QUO-0001', customer_name: 'شركة النخبة',    date: yd(2),  expiry_date: yd(-10), total: 12000, status: 'Accepted' },
    { id: 'quo-2', quotation_number: 'QUO-0002', customer_name: 'مؤسسة الريادة',  date: yd(6),  expiry_date: yd(-3),  total: 8500,  status: 'Pending'  },
    { id: 'quo-3', quotation_number: 'QUO-0003', customer_name: 'فيصل العتيبي',   date: yd(12), expiry_date: yd(5),   total: 4200,  status: 'Draft'    },
  ],

  customers: [
    { id: 'cus-1', name: 'شركة النخبة',      phone: '0501234567', email: 'info@nokba.com',     balance: 15000, total_invoices: 3, address: 'الرياض، حي العليا' },
    { id: 'cus-2', name: 'مؤسسة الريادة',    phone: '0559876543', email: 'hr@riyada.sa',       balance: 22000, total_invoices: 5, address: 'جدة، حي الزهراء'  },
    { id: 'cus-3', name: 'أحمد محمد السيد',  phone: '0533216547', email: 'ahmed@gmail.com',    balance: 0,     total_invoices: 2, address: 'الدمام، حي الفيصلية' },
    { id: 'cus-4', name: 'مجموعة التطوير',   phone: '0512345678', email: 'ceo@tatawwur.com',   balance: 45000, total_invoices: 8, address: 'الرياض، حي الورود' },
    { id: 'cus-5', name: 'مصطفى عبدالرحمن', phone: '0567891234', email: 'mostafa@example.com', balance: 5600,  total_invoices: 1, address: 'مكة المكرمة'       },
  ],

  products: [
    { id: 'prd-1', name: 'عازل حراري 3M Crystalline',   sku: '3M-CRY-001', price: 1800, cost: 900,  stock: 45, unit: 'لفة',    category: 'عوازل', status: 'Active' },
    { id: 'prd-2', name: 'نانو سيراميك Ceramic Pro',     sku: 'CP-NAN-002', price: 2500, cost: 1200, stock: 28, unit: 'طقم',   category: 'نانو',   status: 'Active' },
    { id: 'prd-3', name: 'فيلم PPF XPEL Ultimate Plus',  sku: 'XP-PPF-003', price: 4200, cost: 2100, stock: 12, unit: 'متر',   category: 'PPF',    status: 'Active' },
    { id: 'prd-4', name: 'عازل شمسي 3M FX Premium',     sku: '3M-FXP-004', price: 1200, cost: 550,  stock: 62, unit: 'لفة',   category: 'عوازل', status: 'Active' },
    { id: 'prd-5', name: 'نانو تيتانيوم Gyeon Q2',       sku: 'GY-NAN-005', price: 1900, cost: 850,  stock: 0,  unit: 'طقم',   category: 'نانو',   status: 'Inactive' },
  ],

  warehouses: [
    { id: 'wh-1', name: 'المستودع الرئيسي',  location: 'الرياض', capacity: 500, current_stock: 312, status: 'Active' },
    { id: 'wh-2', name: 'مستودع جدة',         location: 'جدة',    capacity: 200, current_stock: 87,  status: 'Active' },
  ],

  suppliers: [
    { id: 'sup-1', name: '3M Saudi Arabia',   phone: '0112345678', email: 'supplier@3m.com.sa',    balance: 45000, contact: 'Ahmed Ali',    address: 'الرياض' },
    { id: 'sup-2', name: 'Ceramic Pro ME',     phone: '0556789012', email: 'info@ceramicpro.me',    balance: 12000, contact: 'Mohammed K.',  address: 'دبي'    },
    { id: 'sup-3', name: 'XPEL Technologies',  phone: '0501112233', email: 'orders@xpel.com',       balance: 28000, contact: 'Sarah J.',     address: 'الرياض' },
  ],

  purchase_orders: [
    { id: 'po-1', order_number: 'PO-7001', vendor_name: '3M Saudi Arabia',  date: yd(3),  total: 18000, status: 'Received' },
    { id: 'po-2', order_number: 'PO-7002', vendor_name: 'Ceramic Pro ME',   date: yd(8),  total: 9500,  status: 'Received' },
    { id: 'po-3', order_number: 'PO-7003', vendor_name: 'XPEL Technologies', date: yd(15), total: 25000, status: 'Pending'  },
  ],

  payments: [
    { id: 'pay-1', payment_number: 'PAY-001', customer_name: 'شركة النخبة',   amount: 8500,  date: yd(1),  method: 'نقدي',   invoice_number: 'INV-0001', status: 'Completed', account_id: 'acc-1' },
    { id: 'pay-2', payment_number: 'PAY-002', customer_name: 'أحمد محمد السيد', amount: 3200, date: yd(10), method: 'تحويل', invoice_number: 'INV-0003', status: 'Completed', account_id: 'acc-2' },
  ],

  credit_notes: [
    { id: 'cn-1', number: 'CN-001', customer_name: 'مؤسسة الريادة', amount: 500,  date: yd(5),  invoice_number: 'INV-0002', reason: 'خصم تفاوضي' },
  ],

  returned_invoices: [
    { id: 'ri-1', number: 'RET-001', customer_name: 'أحمد محمد السيد', total: 800, date: yd(8), invoice_number: 'INV-0003', reason: 'منتج تالف' },
  ],

  recurring_invoices: [
    { id: 'rec-1', customer_name: 'مؤسسة الريادة', amount: 5000, frequency: 'شهري', next_date: yd(-15), status: 'Active' },
  ],

  inventory_vouchers: [
    { id: 'iv-1', number: 'IVN-001', type: 'إضافة',  product_name: 'عازل حراري 3M Crystalline', qty: 10, date: yd(5),  warehouse_name: 'المستودع الرئيسي' },
    { id: 'iv-2', number: 'IVN-002', type: 'سحب',    product_name: 'نانو سيراميك Ceramic Pro',   qty: 3,  date: yd(10), warehouse_name: 'المستودع الرئيسي' },
    { id: 'iv-3', number: 'IVN-003', type: 'إضافة',  product_name: 'فيلم PPF XPEL Ultimate Plus',qty: 5,  date: yd(12), warehouse_name: 'مستودع جدة'        },
  ],

  price_lists: [
    { id: 'pl-1', name: 'قائمة أسعار VIP',    discount_pct: 10, customer_type: 'VIP',      products_count: 5, status: 'Active' },
    { id: 'pl-2', name: 'قائمة الجملة',       discount_pct: 20, customer_type: 'Wholesale', products_count: 5, status: 'Active' },
    { id: 'pl-3', name: 'الأسعار الموسمية',   discount_pct: 15, customer_type: 'General',   products_count: 3, status: 'Active' },
  ],

  inventory_countings: [
    { id: 'ic-1', number: 'CNT-001', warehouse_name: 'المستودع الرئيسي', date: yd(20), products_counted: 5, status: 'Completed', discrepancies: 2 },
    { id: 'ic-2', number: 'CNT-002', warehouse_name: 'مستودع جدة',       date: yd(5),  products_counted: 3, status: 'In Progress', discrepancies: 0 },
  ],

  debit_notes: [
    { id: 'dn-1', number: 'DN-9001', purchase_order_number: 'PO-7001', vendor_name: '3M Saudi Arabia', amount: 1500, date: yd(4) },
  ],

  purchase_returns: [
    { id: 'pr-1', number: 'PORET-8001', purchase_order_number: 'PO-7002', vendor_name: 'Ceramic Pro ME', total: 2000, date: yd(9) },
  ],

  supplier_payments: [
    { id: 'sp-1', payment_number: 'VPAY-001', vendor_name: '3M Saudi Arabia',   amount: 18000, date: yd(3),  method: 'تحويل بنكي', status: 'Completed' },
    { id: 'sp-2', payment_number: 'VPAY-002', vendor_name: 'Ceramic Pro ME',    amount: 9500,  date: yd(8),  method: 'شيك',        status: 'Completed' },
  ],

  journal_entries: [
    { id: 'je-1', entry_number: 'JE-0001', date: yd(1),  description: 'إيراد مبيعات - فاتورة INV-0001', total_debit: 8500,  total_credit: 8500,  status: 'Posted'   },
    { id: 'je-2', entry_number: 'JE-0002', date: yd(3),  description: 'مصروف إيجار - شهر يونيو',       total_debit: 4500,  total_credit: 4500,  status: 'Posted'   },
    { id: 'je-3', entry_number: 'JE-0003', date: yd(7),  description: 'مصروف رواتب الموظفين',           total_debit: 22000, total_credit: 22000, status: 'Draft'    },
  ],

  accounts_coa: [
    { id: 'coa-1', code: '1000', name: 'الأصول المتداولة',     type: 'asset',    level: 1, parent_id: null, balance: 112500 },
    { id: 'coa-2', code: '1100', name: 'النقدية والبنوك',      type: 'asset',    level: 2, parent_id: 'coa-1', balance: 112500 },
    { id: 'coa-3', code: '2000', name: 'الالتزامات المتداولة', type: 'liability',level: 1, parent_id: null, balance: 85000  },
    { id: 'coa-4', code: '3000', name: 'حقوق الملكية',        type: 'equity',   level: 1, parent_id: null, balance: 27500  },
    { id: 'coa-5', code: '4000', name: 'الإيرادات',           type: 'revenue',  level: 1, parent_id: null, balance: 57300  },
    { id: 'coa-6', code: '5000', name: 'المصروفات',           type: 'expense',  level: 1, parent_id: null, balance: 29630  },
  ],

  cost_centers: [
    { id: 'cc-1', code: 'CC-001', name: 'قسم المبيعات',         budget: 50000,  spent: 32000, status: 'Active'   },
    { id: 'cc-2', code: 'CC-002', name: 'قسم التشغيل',          budget: 80000,  spent: 61500, status: 'Active'   },
    { id: 'cc-3', code: 'CC-003', name: 'قسم التسويق والإعلان', budget: 30000,  spent: 12400, status: 'Active'   },
    { id: 'cc-4', code: 'CC-004', name: 'قسم الإدارة',          budget: 40000,  spent: 40000, status: 'Inactive' },
  ],

  assets: [
    { id: 'ast-1', name: 'معدات التركيب - كومبريسور',  purchase_date: '2024-01-15', cost: 15000, current_value: 12000, depreciation_rate: 20, status: 'Active'  },
    { id: 'ast-2', name: 'سيارة توصيل - تويوتا هايلوكس', purchase_date: '2023-06-01', cost: 95000, current_value: 76000, depreciation_rate: 10, status: 'Active'  },
    { id: 'ast-3', name: 'أجهزة كمبيوتر - 5 أجهزة',   purchase_date: '2024-03-10', cost: 25000, current_value: 20000, depreciation_rate: 25, status: 'Active'  },
  ],

  profiles: [
    { id: 'mock-user-001', name: 'مدير النظام',      email: 'admin@copra.com',  role: 'Super Admin', username: 'admin',      phone: '+966500000000', status: 'Active', department: 'الإدارة'    },
    { id: 'mock-user-002', name: 'موظف المبيعات',    email: 'user@copra.com',   role: 'Sales',       username: 'sales_user', phone: '+966511111111', status: 'Active', department: 'المبيعات'   },
    { id: 'emp-003',       name: 'محمد العتيبي',      email: 'mo@copra.com',     role: 'Accountant',  username: 'mo_acc',     phone: '+966522222222', status: 'Active', department: 'المحاسبة'   },
    { id: 'emp-004',       name: 'سارة الغامدي',      email: 'sara@copra.com',   role: 'Inventory',   username: 'sara_inv',   phone: '+966533333333', status: 'Active', department: 'المخزون'    },
  ],
};

/**
 * Get mock data for a given table name.
 * Returns an empty array if the table is not found.
 */
export function getMockData(table: string): MockRecord[] {
  return MOCK_DATA[table] ?? [];
}
