'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Plus, 
  Trash2, 
  Search, 
  ArrowLeft, 
  Save, 
  Check, 
  Wallet
} from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  status: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  sku?: string;
  stock: number;
}

interface Account {
  id: string;
  name: string;
  code?: string;
  balance?: number;
}

interface InvoiceItem {
  name: string;
  desc?: string;
  qty: number;
  price: number;
  discount: number;
  taxRate: number;
}

export default function NewInvoicePage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  // Settings
  const [invoicePrefix, setInvoicePrefix] = useState('INV-');
  const [taxRateSetting, setTaxRateSetting] = useState(15.00);
  const [currencySetting, setCurrencySetting] = useState('SAR');

  // Customer state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [customersList, setCustomersList] = useState<Customer[]>([]);
  const [showCustDropdown, setShowCustDropdown] = useState(false);

  // Products state
  const [productsList, setProductsList] = useState<Product[]>([]);

  // Accounts / Treasury state
  const [accountsList, setAccountsList] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  
  // Invoice items state
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { name: '', qty: 1, price: 0, discount: 0, taxRate: 15 }
  ]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');

  // Load configuration, customers and products
  useEffect(() => {
    async function loadData() {
      if (!user?.companyId) return;

      // 1. Fetch Company Settings to configure invoice prefix
      const { data: settings } = await supabase
        .from('company_settings')
        .select('*')
        .eq('company_id', user.companyId)
        .maybeSingle();

      if (settings) {
        setInvoicePrefix(settings.invoice_prefix || 'INV-');
        setTaxRateSetting(Number(settings.tax_rate) || 15.00);
        setCurrencySetting(settings.currency || 'SAR');
      }

      // 2. Fetch customers
      const { data: custData } = await supabase
        .from('customers')
        .select('*')
        .eq('company_id', user.companyId);
      setCustomersList(custData || []);

      // 3. Fetch products
      const { data: prodData } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', user.companyId);
      
      const mappedProds = (prodData || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: Number(p.price) || 0,
        sku: p.sku || '',
        stock: p.stock || 0
      }));
      setProductsList(mappedProds);

      // 4. Fetch accounts / treasuries
      const { data: accData } = await supabase
        .from('accounts')
        .select('*')
        .eq('company_id', user.companyId);
      setAccountsList(accData || []);
    }
    loadData();
  }, [user?.companyId]);

  // Customer Autocomplete search
  const handleCustomerSearch = (query: string) => {
    setCustomerSearchQuery(query);
    setShowCustDropdown(query.trim().length > 0);
  };

  const selectCustomer = (cust: Customer) => {
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone || '');
    setCustomerEmail(cust.email || '');
    setCustomerAddress(cust.address || '');
    setCustomerSearchQuery('');
    setShowCustDropdown(false);
  };

  const filteredCustomers = (customersList || []).filter(c => {
    const term = (customerSearchQuery || '').toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(term) ||
      (c.phone && String(c.phone).includes(customerSearchQuery))
    );
  });

  // Invoice Items Management
  const addInvoiceItemRow = () => {
    setInvoiceItems([...invoiceItems, { name: '', qty: 1, price: 0, discount: 0, taxRate: taxRateSetting }]);
  };

  const removeInvoiceItemRow = (idx: number) => {
    const newItems = invoiceItems.filter((_, i) => i !== idx);
    setInvoiceItems(newItems.length > 0 ? newItems : [{ name: '', qty: 1, price: 0, discount: 0, taxRate: taxRateSetting }]);
  };

  const updateItemField = (idx: number, field: keyof InvoiceItem, val: any) => {
    const updated = [...invoiceItems];
    if (field === 'qty' || field === 'price' || field === 'discount' || field === 'taxRate') {
      updated[idx][field] = Number(val) || 0;
    } else {
      updated[idx][field] = val;
    }
    
    // Auto-fill price from products when name changes
    if (field === 'name') {
      const match = productsList.find(p => p.name === val);
      if (match) {
        updated[idx].price = match.price;
      }
    }

    setInvoiceItems(updated);
  };

  // Calculations
  const subtotal = invoiceItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const totalDiscount = invoiceItems.reduce((sum, item) => sum + item.discount, 0);
  const afterDiscount = Math.max(0, subtotal - totalDiscount);
  const totalTax = invoiceItems.reduce((sum, item) => {
    const lineVal = Math.max(0, (item.qty * item.price) - item.discount);
    return sum + (lineVal * (item.taxRate / 100));
  }, 0);
  const grandTotal = afterDiscount + totalTax;

  // Save Invoice
  const saveInvoice = async (status: 'Draft' | 'Paid') => {
    if (!customerName || !customerPhone) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال اسم العميل ورقم الجوال.' : 'Please enter customer name and phone.',
        'warning'
      );
      return;
    }

    const validItems = invoiceItems.filter(item => item.name.trim() !== '' && item.price > 0);
    if (validItems.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يجب إضافة عنصر واحد على الأقل وسعر أكبر من صفر.' : 'Must add at least one item with valid price.',
        'warning'
      );
      return;
    }

    // ── Treasury validation: REQUIRED when saving as Paid ──────────
    if (status === 'Paid' && !selectedAccountId) {
      Swal.fire({
        title: lang === 'ar' ? 'الخزينة مطلوبة!' : 'Treasury Required!',
        text: lang === 'ar'
          ? 'يجب اختيار الخزينة أو الحساب البنكي قبل تسجيل الفاتورة كمدفوعة.'
          : 'You must select a treasury account before recording the invoice as paid.',
        icon: 'warning',
        confirmButtonText: lang === 'ar' ? 'حسناً، سأختار' : 'OK, I will select',
      });
      return;
    }

    setSaving(true);
    try {
      if (!user?.companyId) return;

      // 1. Resolve next invoice number with prefix settings
      const { data: countData } = await supabase
        .from('invoices')
        .select('id')
        .eq('company_id', user.companyId);
      
      const count = countData ? countData.length : 0;
      const invId = `${invoicePrefix}${String(count + 1).padStart(5, '0')}`;

      // 2. Ensure customer is saved in db
      let customerId = null;
      const existing = (customersList || []).find(c => (c.phone || '') === customerPhone || (c.name || '') === customerName);
      if (existing) {
        customerId = existing.id;
      } else {
        const { data: newCust, error: custErr } = await supabase
          .from('customers')
          .insert({
            company_id: user.companyId,
            name: customerName,
            phone: customerPhone,
            email: customerEmail || null,
            status: 'Client',
            created_by: user.id
          })
          .select()
          .single();

        if (custErr) {
          throw new Error('Failed to create customer: ' + custErr.message);
        }
        customerId = newCust.id;
      }

      // 3. Save Invoice object
      const { error: invErr } = await supabase
        .from('invoices')
        .insert({
          id: invId,
          company_id: user.companyId,
          client: customerName,
          customer_id: customerId,
          date: invoiceDate,
          due_date: dueDate || null,
          subtotal: subtotal,
          tax: totalTax,
          discount: totalDiscount,
          total: grandTotal,
          status: status,
          items: validItems,
          notes: notes || null,
          account_id: status === 'Paid' ? selectedAccountId : null,
          paid_at: status === 'Paid' ? new Date().toISOString() : null,
          created_by: user.id
        });

      if (invErr) {
        throw new Error(invErr.message);
      }

      // 4. Auto-create revenue record when saving as Paid
      if (status === 'Paid' && selectedAccountId) {
        await supabase.from('revenues').insert({
          company_id: user.companyId,
          amount: grandTotal,
          date: invoiceDate,
          category: lang === 'ar' ? 'مبيعات خدمات' : 'Service Sales',
          description: `${lang === 'ar' ? 'فاتورة' : 'Invoice'} #${invId} — ${customerName}`,
          account_id: selectedAccountId,
        });
      }

      Swal.fire(
        lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
        lang === 'ar' ? `تم حفظ الفاتورة #${invId} بنجاح.` : `Invoice #${invId} created successfully.`,
        'success'
      ).then(() => {
        router.push('/sales/invoices');
      });

    } catch (err: any) {
      console.error(err);
      Swal.fire(
        lang === 'ar' ? 'خطأ!' : 'Error!',
        err.message || 'Operation failed',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  // ── Client type toggle (UI only — no logic impact) ──────────────
  const [clientType, setClientType] = useState<'individual' | 'company'>('individual');
  const [taxNumber, setTaxNumber] = useState('');
  const [commercialReg, setCommercialReg] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [landlinePhone, setLandlinePhone] = useState('');

  // ── Per-row line total ──────────────────────────────────────────
  const lineTotal = (item: InvoiceItem) => {
    const base = Math.max(0, item.qty * item.price - item.discount);
    return base + base * (item.taxRate / 100);
  };

  return (
    <div className="w-full min-h-screen flex flex-col gap-0 animate-slide-up select-none">

      {/* ═══════════════════════════════════════════════════════════
          TOP BAR — full width sticky header
      ═══════════════════════════════════════════════════════════ */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/sales/invoices')}
            className="p-2 bg-card border border-border hover:bg-primary/10 hover:border-primary/30 hover:text-primary rounded-lg cursor-pointer transition-all text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl text-foreground leading-tight">
              {lang === 'ar' ? 'إصدار فاتورة ضريبية جديدة' : 'New Tax Invoice'}
            </h1>
            <p className="text-[11px] text-sidebar-foreground">
              {lang === 'ar' ? 'نظام نماء ERP — فاتورة ضريبية متوافقة مع هيئة الزكاة' : 'ZATCA-compliant VAT invoice'}
            </p>
          </div>
        </div>

        {/* Client type toggle — top bar */}
        <div className="flex items-center gap-1 p-1 bg-card border border-border rounded-xl">
          <button
            onClick={() => setClientType('individual')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${
              clientType === 'individual'
                ? 'bg-primary text-white shadow-sm'
                : 'text-sidebar-foreground hover:text-foreground'
            }`}
          >
            <span className="text-base">👤</span>
            <span>{lang === 'ar' ? 'أفراد' : 'Individual'}</span>
          </button>
          <button
            onClick={() => setClientType('company')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${
              clientType === 'company'
                ? 'bg-primary text-white shadow-sm'
                : 'text-sidebar-foreground hover:text-foreground'
            }`}
          >
            <span className="text-base">🏢</span>
            <span>{lang === 'ar' ? 'شركات' : 'Company'}</span>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          MAIN CONTENT — full width, two-column inside
      ═══════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex gap-0 text-start">

        {/* ─── LEFT COLUMN (grows to fill space) ─────────────────── */}
        <div className="flex-1 flex flex-col gap-0 overflow-y-auto">

          {/* ── SECTION 1: Client Info ─────────────────────────────── */}
          <div className="border-b border-border bg-card/30">
            {/* Section title bar */}
            <div className="flex items-center gap-3 px-8 py-4 border-b border-border/50 bg-background/40">
              <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center text-xs font-black flex-shrink-0">1</div>
              <div>
                <span className="font-bold text-sm text-foreground">
                  {lang === 'ar'
                    ? (clientType === 'individual' ? 'بيانات العميل — أفراد' : 'بيانات العميل — شركة')
                    : (clientType === 'individual' ? 'Client Profile — Individual' : 'Client Profile — Company')}
                </span>
                <p className="text-[11px] text-sidebar-foreground">
                  {lang === 'ar' ? 'ابحث عن عميل مسجل أو أدخل بيانات جديدة' : 'Search existing or add new client'}
                </p>
              </div>

              {/* Inline client search */}
              <div className="ms-auto relative w-72">
                <Search className="w-3.5 h-3.5 absolute start-3 top-1/2 -translate-y-1/2 text-sidebar-foreground" />
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'ابحث باسم العميل أو الجوال...' : 'Search client...'}
                  value={customerSearchQuery}
                  onChange={(e) => handleCustomerSearch(e.target.value)}
                  className="w-full ps-9 pe-4 py-2 bg-background border border-border focus:border-primary rounded-lg text-xs outline-none text-foreground"
                />
                {showCustDropdown && (
                  <div className="absolute top-full start-0 end-0 mt-1 bg-card border border-border rounded-xl shadow-2xl max-h-44 overflow-y-auto z-50">
                    {filteredCustomers.length === 0 ? (
                      <div className="p-3 text-xs text-sidebar-foreground text-center">
                        {lang === 'ar' ? 'لا توجد نتائج' : 'No results'}
                      </div>
                    ) : (
                      filteredCustomers.map(c => (
                        <div
                          key={c.id}
                          onClick={() => selectCustomer(c)}
                          className="px-4 py-2.5 hover:bg-primary/5 cursor-pointer border-b border-border/30 text-sm flex justify-between items-center"
                        >
                          <span className="font-bold text-foreground">{c.name}</span>
                          <span className="text-xs text-sidebar-foreground font-mono">{c.phone}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Fields grid — responsive */}
            <div className="px-8 py-6">
              {clientType === 'individual' ? (
                /* INDIVIDUAL fields */
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="flex flex-col gap-1.5 lg:col-span-2">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder={lang === 'ar' ? 'أدخل الاسم الكامل للعميل' : 'Enter client full name'}
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all placeholder:text-sidebar-foreground/50"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'رقم الجوال' : 'Mobile'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none font-mono transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'هاتف ثابت' : 'Landline'}
                    </label>
                    <input
                      type="tel"
                      value={landlinePhone}
                      onChange={e => setLandlinePhone(e.target.value)}
                      placeholder="01xxxxxxxx"
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none font-mono transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'نوع الخدمة' : 'Service Type'}
                    </label>
                    <select
                      value={serviceType}
                      onChange={e => setServiceType(e.target.value)}
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none font-semibold"
                    >
                      <option value="">{lang === 'ar' ? '— اختر النوع —' : '— Select —'}</option>
                      <option value="consulting">{lang === 'ar' ? 'استشارات' : 'Consulting'}</option>
                      <option value="maintenance">{lang === 'ar' ? 'صيانة' : 'Maintenance'}</option>
                      <option value="supply">{lang === 'ar' ? 'توريد مواد' : 'Supply'}</option>
                      <option value="contracting">{lang === 'ar' ? 'مقاولات' : 'Contracting'}</option>
                      <option value="other">{lang === 'ar' ? 'أخرى' : 'Other'}</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={e => setCustomerEmail(e.target.value)}
                      placeholder="example@domain.com"
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 lg:col-span-2">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'العنوان' : 'Address'}
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={e => setCustomerAddress(e.target.value)}
                      placeholder={lang === 'ar' ? 'المدينة، الحي، الشارع...' : 'City, district, street...'}
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>
              ) : (
                /* COMPANY fields */
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                  <div className="flex flex-col gap-1.5 lg:col-span-2">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'اسم الشركة / المنشأة' : 'Company Name'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder={lang === 'ar' ? 'أدخل الاسم التجاري الرسمي للشركة' : 'Enter official company name'}
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'رقم الجوال / الاتصال' : 'Phone'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none font-mono transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      {lang === 'ar' ? 'الرقم الضريبي (VAT)' : 'VAT Number'}
                    </label>
                    <input
                      type="text"
                      value={taxNumber}
                      onChange={e => setTaxNumber(e.target.value)}
                      placeholder="300xxxxxxxxx3"
                      maxLength={15}
                      className="px-4 py-3 bg-background border border-amber-500/30 focus:border-amber-500 rounded-xl text-sm text-foreground outline-none font-mono transition-all"
                      dir="ltr"
                    />
                    {taxNumber && taxNumber.length !== 15 && (
                      <span className="text-[10px] text-amber-500">الرقم الضريبي 15 خانة</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      {lang === 'ar' ? 'السجل التجاري' : 'Commercial Reg.'}
                    </label>
                    <input
                      type="text"
                      value={commercialReg}
                      onChange={e => setCommercialReg(e.target.value)}
                      placeholder="10xxxxxxxx"
                      maxLength={10}
                      className="px-4 py-3 bg-background border border-amber-500/30 focus:border-amber-500 rounded-xl text-sm text-foreground outline-none font-mono transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'البريد الإلكتروني الرسمي' : 'Official Email'}
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={e => setCustomerEmail(e.target.value)}
                      placeholder="billing@company.com"
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 lg:col-span-2">
                    <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                      {lang === 'ar' ? 'عنوان الشركة' : 'Company Address'}
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={e => setCustomerAddress(e.target.value)}
                      placeholder={lang === 'ar' ? 'المدينة، الحي، الشارع، الرمز البريدي' : 'City, district, street, postal code'}
                      className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── SECTION 2: Invoice Dates ───────────────────────────── */}
          <div className="border-b border-border bg-card/20">
            <div className="flex items-center gap-3 px-8 py-4 border-b border-border/50 bg-background/30">
              <div className="w-7 h-7 rounded-lg bg-indigo-500 text-white flex items-center justify-center text-xs font-black flex-shrink-0">2</div>
              <span className="font-bold text-sm text-foreground">
                {lang === 'ar' ? 'تواريخ الفاتورة' : 'Invoice Dates'}
              </span>
            </div>
            <div className="px-8 py-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                    {lang === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}
                  </label>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={e => setInvoiceDate(e.target.value)}
                    className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground outline-none focus:border-primary transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                    {lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground outline-none focus:border-primary transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5 lg:col-span-2">
                  <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider">
                    {lang === 'ar' ? 'ملاحظات / شروط الدفع' : 'Notes / Payment Terms'}
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: الدفع خلال 30 يوماً من تاريخ الفاتورة' : 'e.g. Payment due within 30 days'}
                    className="px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground outline-none focus:border-primary transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── SECTION 3: Line Items ──────────────────────────────── */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between px-8 py-4 border-b border-border bg-background/30">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-teal-500 text-white flex items-center justify-center text-xs font-black flex-shrink-0">3</div>
                <div>
                  <span className="font-bold text-sm text-foreground">
                    {lang === 'ar' ? 'البنود والخدمات' : 'Line Items & Services'}
                  </span>
                  <span className="text-[11px] text-sidebar-foreground ms-2">
                    ({invoiceItems.length} {lang === 'ar' ? 'بند' : 'item(s)'})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={addInvoiceItemRow}
                className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-primary/40 hover:border-primary hover:bg-primary/5 text-primary rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'أضف بنداً' : 'Add Item'}
              </button>
            </div>

            {/* Column Headers */}
            <div className="grid grid-cols-12 gap-3 px-8 py-3 bg-background/60 border-b border-border text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              <div className="col-span-4">{lang === 'ar' ? 'البند / الخدمة' : 'Item / Service'}</div>
              <div className="col-span-2 text-center">{lang === 'ar' ? 'سعر الوحدة' : 'Unit Price'}</div>
              <div className="col-span-2 text-center">{lang === 'ar' ? 'الكمية' : 'Qty'}</div>
              <div className="col-span-1 text-center">{lang === 'ar' ? 'خصم' : 'Disc.'}</div>
              <div className="col-span-1 text-center">{lang === 'ar' ? 'ض.ق.م' : 'VAT'}</div>
              <div className="col-span-1 text-center">{lang === 'ar' ? 'الإجمالي' : 'Total'}</div>
              <div className="col-span-1"></div>
            </div>

            {/* Item rows */}
            <div className="flex flex-col divide-y divide-border/40">
              {invoiceItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-3 px-8 py-4 items-center hover:bg-primary/[0.02] transition-colors group"
                >
                  {/* Product selector */}
                  <div className="col-span-4">
                    <select
                      value={item.name}
                      onChange={e => updateItemField(idx, 'name', e.target.value)}
                      className="w-full px-3 py-2.5 bg-background border border-border hover:border-primary/50 focus:border-primary rounded-xl text-sm text-foreground outline-none font-semibold transition-all"
                    >
                      <option value="">{lang === 'ar' ? '— اختر منتجاً أو خدمة —' : '— Select product/service —'}</option>
                      {productsList.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))}
                      {item.name && !productsList.some(p => p.name === item.name) && (
                        <option value={item.name}>{item.name}</option>
                      )}
                    </select>
                  </div>

                  {/* Price */}
                  <div className="col-span-2">
                    <div className="relative">
                      <input
                        type="number"
                        value={item.price}
                        onChange={e => updateItemField(idx, 'price', e.target.value)}
                        min="0"
                        className="w-full px-3 py-2.5 bg-background border border-border hover:border-primary/50 focus:border-primary rounded-xl text-sm text-foreground font-mono font-bold outline-none text-center transition-all"
                      />
                    </div>
                  </div>

                  {/* Quantity stepper */}
                  <div className="col-span-2 flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateItemField(idx, 'qty', Math.max(1, item.qty - 1))}
                      className="w-8 h-8 rounded-lg bg-background border border-border hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-500 flex items-center justify-center font-black text-foreground transition-all cursor-pointer text-sm"
                    >−</button>
                    <input
                      type="number"
                      value={item.qty}
                      onChange={e => updateItemField(idx, 'qty', e.target.value)}
                      min="1"
                      className="w-12 py-2 bg-background border border-border rounded-lg text-sm text-foreground font-mono font-bold outline-none text-center focus:border-primary transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => updateItemField(idx, 'qty', item.qty + 1)}
                      className="w-8 h-8 rounded-lg bg-background border border-border hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-500 flex items-center justify-center font-black text-foreground transition-all cursor-pointer text-sm"
                    >+</button>
                  </div>

                  {/* Discount */}
                  <div className="col-span-1">
                    <input
                      type="number"
                      value={item.discount}
                      onChange={e => updateItemField(idx, 'discount', e.target.value)}
                      min="0"
                      className="w-full px-2 py-2.5 bg-background border border-border hover:border-primary/50 focus:border-primary rounded-xl text-xs text-foreground font-mono outline-none text-center transition-all"
                    />
                  </div>

                  {/* Tax */}
                  <div className="col-span-1">
                    <select
                      value={item.taxRate}
                      onChange={e => updateItemField(idx, 'taxRate', e.target.value)}
                      className="w-full px-1 py-2.5 bg-background border border-border hover:border-primary/50 focus:border-primary rounded-xl text-xs text-foreground outline-none font-bold text-center transition-all"
                    >
                      <option value="15">15%</option>
                      <option value="5">5%</option>
                      <option value="0">0%</option>
                    </select>
                  </div>

                  {/* Line total */}
                  <div className="col-span-1 text-center">
                    <span className="text-xs font-mono font-bold text-foreground">
                      {lineTotal(item).toFixed(0)}
                    </span>
                  </div>

                  {/* Delete */}
                  <div className="col-span-1 flex justify-center">
                    <button
                      type="button"
                      onClick={() => removeInvoiceItemRow(idx)}
                      className="p-2 text-sidebar-foreground/40 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/20 cursor-pointer transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add item row button — bottom */}
            <div className="px-8 py-5 border-t border-dashed border-border/60">
              <button
                type="button"
                onClick={addInvoiceItemRow}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-primary/20 hover:border-primary/60 hover:bg-primary/5 text-primary/60 hover:text-primary rounded-xl text-sm font-bold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? '+ أضف بنداً جديداً' : '+ Add another line item'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT COLUMN (fixed width, sticky) ─────────────────── */}
        <div className="w-[340px] flex-shrink-0 border-s border-border flex flex-col sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto bg-card/50">

          {/* Summary header */}
          <div className="px-6 py-4 border-b border-border bg-background/60">
            <span className="font-extrabold text-sm text-foreground">
              {lang === 'ar' ? '📊 الملخص المالي' : '📊 Financial Summary'}
            </span>
          </div>

          {/* Totals */}
          <div className="px-6 py-5 flex flex-col gap-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-sidebar-foreground">{lang === 'ar' ? 'الإجمالي الفرعي' : 'Subtotal'}</span>
              <span className="font-mono font-bold text-foreground">{subtotal.toFixed(2)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-emerald-500">{lang === 'ar' ? 'إجمالي الخصومات' : 'Total Discounts'}</span>
                <span className="font-mono font-bold text-emerald-500">− {totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-sm">
              <span className="text-sidebar-foreground">{lang === 'ar' ? 'ضريبة القيمة المضافة' : 'VAT Amount'}</span>
              <span className="font-mono font-bold text-foreground">{totalTax.toFixed(2)}</span>
            </div>

            {/* Grand total */}
            <div className="mt-2 p-4 bg-primary/10 border border-primary/20 rounded-xl">
              <div className="text-[11px] font-bold text-primary/70 uppercase tracking-wider mb-1">
                {lang === 'ar' ? 'المبلغ الإجمالي المطلوب' : 'Total Amount Due'}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-primary font-mono">
                  {grandTotal.toFixed(2)}
                </span>
                <span className="text-sm font-bold text-primary/70">{currencySetting}</span>
              </div>
            </div>

            {/* Items breakdown */}
            {invoiceItems.filter(i => i.name && i.price > 0).length > 0 && (
              <div className="mt-1 flex flex-col gap-1.5">
                {invoiceItems.filter(i => i.name && i.price > 0).map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs text-sidebar-foreground bg-background/50 px-3 py-1.5 rounded-lg">
                    <span className="truncate max-w-[140px]">{item.name}</span>
                    <span className="font-mono">{lineTotal(item).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Treasury */}
          <div className="px-6 pb-5 flex flex-col gap-3">
            <div className="border border-amber-500/30 bg-amber-500/5 rounded-xl p-4 flex flex-col gap-2">
              <label className="text-[11px] font-bold text-sidebar-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-amber-500" />
                {lang === 'ar' ? 'الخزينة / الحساب' : 'Treasury / Account'}
                <span className="text-rose-500">*</span>
              </label>
              {accountsList.length === 0 ? (
                <p className="text-xs text-amber-600 font-semibold">
                  {lang === 'ar' ? 'لا توجد خزائن — أضف من إدارة الخزائن.' : 'No accounts found.'}
                </p>
              ) : (
                <select
                  value={selectedAccountId}
                  onChange={e => setSelectedAccountId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground outline-none focus:border-amber-500 font-semibold transition-all"
                >
                  <option value="">— {lang === 'ar' ? 'اختر الخزينة' : 'Select'} —</option>
                  {accountsList.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}{acc.balance !== undefined ? ` — ${Number(acc.balance).toLocaleString()}` : ''}
                    </option>
                  ))}
                </select>
              )}
              {selectedAccountId && (
                <p className="text-[11px] text-emerald-600 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                  ✓ {lang === 'ar' ? `يُضاف ${grandTotal.toFixed(2)} SAR للخزينة المحددة` : `${grandTotal.toFixed(2)} SAR → selected account`}
                </p>
              )}
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Action Buttons — pinned to bottom */}
          <div className="px-6 py-5 border-t border-border flex flex-col gap-3 bg-background/60">
            <button
              type="button"
              onClick={() => saveInvoice('Paid')}
              disabled={saving || !selectedAccountId}
              title={!selectedAccountId ? (lang === 'ar' ? 'اختر الخزينة أولاً' : 'Select treasury first') : ''}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ كفاتورة مدفوعة' : 'Save & Record Payment')}</span>
            </button>

            <button
              type="button"
              onClick={() => saveInvoice('Draft')}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3 bg-background border border-border hover:bg-card hover:border-primary/30 text-foreground font-bold text-sm rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ كمسودة' : 'Save as Draft'}</span>
            </button>

            <p className="text-[10px] text-sidebar-foreground text-center">
              {lang === 'ar'
                ? 'المسودة لا تتطلب خزينة — المدفوعة تتطلب اختيار خزينة'
                : 'Draft requires no treasury — Paid requires treasury selection'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

      
      {/* Header */}
     
