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
  FileText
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
}

interface QuotationItem {
  name: string;
  qty: number;
  price: number;
}

export default function NewQuotationPage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  // Settings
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
  
  // Quotation items state
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([
    { name: '', qty: 1, price: 0 }
  ]);
  const [quotationDate, setQuotationDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState(new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  // Load configuration, customers and products
  useEffect(() => {
    async function loadData() {
      if (!user?.companyId) return;

      // 1. Fetch Company Settings
      const { data: settings } = await supabase
        .from('company_settings')
        .select('*')
        .eq('company_id', user.companyId)
        .maybeSingle();

      if (settings) {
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
        price: Number(p.price) || 0
      }));
      setProductsList(mappedProds);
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

  // Quotation Items Management
  const addQuotationItemRow = () => {
    setQuotationItems([...quotationItems, { name: '', qty: 1, price: 0 }]);
  };

  const removeQuotationItemRow = (idx: number) => {
    const newItems = quotationItems.filter((_, i) => i !== idx);
    setQuotationItems(newItems.length > 0 ? newItems : [{ name: '', qty: 1, price: 0 }]);
  };

  const updateItemField = (idx: number, field: keyof QuotationItem, val: any) => {
    const updated = [...quotationItems];
    if (field === 'qty' || field === 'price') {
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

    setQuotationItems(updated);
  };

  // Calculations
  const subtotal = quotationItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const totalTax = subtotal * 0.15;
  const grandTotal = subtotal + totalTax;

  // Save Quotation
  const saveQuotation = async () => {
    if (!customerName || !customerPhone) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال اسم العميل ورقم الجوال.' : 'Please enter customer name and phone.',
        'warning'
      );
      return;
    }

    const validItems = quotationItems.filter(item => item.name.trim() !== '' && item.price > 0);
    if (validItems.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يجب إضافة عنصر واحد على الأقل وسعر أكبر من صفر.' : 'Must add at least one item with valid price.',
        'warning'
      );
      return;
    }

    setSaving(true);
    try {
      if (!user?.companyId) return;

      // 1. Generate proposal ID
      const { data: countData } = await supabase
        .from('quotations')
        .select('id')
        .eq('company_id', user.companyId);
      
      const count = countData ? countData.length : 0;
      const qNum = `QT-${String(count + 1001)}`;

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

      // 3. Save Quotation object
      const { error: qErr } = await supabase
        .from('quotations')
        .insert({
          company_id: user.companyId,
          quotation_number: qNum,
          customer_id: customerId,
          date: quotationDate,
          subtotal: subtotal,
          tax_total: totalTax,
          total: grandTotal,
          status: 'Pending',
          items: validItems,
          created_by: user.id
        });

      if (qErr) {
        throw new Error(qErr.message);
      }

      Swal.fire(
        lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
        lang === 'ar' ? `تم إصدار عرض السعر #${qNum} بنجاح.` : `Quotation proposal #${qNum} created successfully.`,
        'success'
      ).then(() => {
        router.push('/sales/quotations');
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

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      
      {/* Header */}
      <div className="flex items-center gap-4 text-start border-b border-border pb-4">
        <button 
          onClick={() => router.push('/sales/quotations')}
          className="p-2 bg-card border border-border hover:bg-background rounded-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-foreground" />
        </button>
        <div className="flex flex-col">
          <h1 className="font-display font-extrabold text-2xl text-foreground">
            {lang === 'ar' ? 'إنشاء عرض سعر جديد' : 'Create Quotation Proposal'}
          </h1>
          <p className="text-xs text-sidebar-foreground">
            {lang === 'ar' ? 'إصدار عرض أسعار تفصيلي للعميل متضمناً الخدمات وتكلفتها التقديرية.' : 'Provide details and estimated values of services for custom client proposals.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-start">
        
        {/* Left: Proposal details & lines (Span 2) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Customer info card */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'بيانات العميل' : 'Client Info'}
            </h2>

            <div className="relative">
              <label className="text-xs font-bold text-sidebar-foreground mb-1 block">
                {lang === 'ar' ? 'البحث عن عميل مسجل' : 'Search Existing Client'}
              </label>
              <div className="flex items-center relative">
                <Search className="w-4 h-4 absolute left-3 text-sidebar-foreground" />
                <input 
                  type="text"
                  placeholder={lang === 'ar' ? 'ابحث باسم العميل أو رقم الجوال...' : 'Type name or phone to auto-fill...'}
                  value={customerSearchQuery}
                  onChange={(e) => handleCustomerSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-border focus:border-primary rounded-sm text-sm outline-none"
                />
              </div>

              {/* Dropdown search suggestions */}
              {showCustDropdown && (
                <div className="absolute left-0 right-0 mt-1 bg-card border border-border rounded shadow-lg max-h-48 overflow-y-auto z-10">
                  {filteredCustomers.length === 0 ? (
                    <div className="p-3 text-xs text-sidebar-foreground text-center">
                      {lang === 'ar' ? 'لا توجد نتائج مطابقة' : 'No clients found'}
                    </div>
                  ) : (
                    filteredCustomers.map(c => (
                      <div 
                        key={c.id}
                        onClick={() => selectCustomer(c)}
                        className="p-3 hover:bg-background cursor-pointer border-b border-border/50 text-sm flex justify-between items-center"
                      >
                        <span className="font-bold text-foreground">{c.name}</span>
                        <span className="text-xs text-sidebar-foreground">{c.phone}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'اسم العميل' : 'Client Name'}</label>
                <input 
                  type="text" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'رقم الجوال' : 'Phone Number'}</label>
                <input 
                  type="text" 
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}</label>
                <input 
                  type="email" 
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'العنوان' : 'Physical Address'}</label>
                <input 
                  type="text" 
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>

          {/* Items Editor */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-border pb-2">
              <h2 className="font-bold text-sm text-foreground">
                {lang === 'ar' ? 'عناصر الخدمات والتكلفة التقديرية' : 'Proposal Services & Rates'}
              </h2>
              <button 
                type="button"
                onClick={addQuotationItemRow}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-sm text-xs font-bold transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'أضف بنداً جديداً' : 'Add Item'}</span>
              </button>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse text-xs text-start">
                <thead>
                  <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                    <th className="p-3 w-1/2">{lang === 'ar' ? 'البند / الخدمة' : 'Service Description'}</th>
                    <th className="p-3">{lang === 'ar' ? 'سعر الوحدة' : 'Price'}</th>
                    <th className="p-3">{lang === 'ar' ? 'الكمية' : 'Qty'}</th>
                    <th className="p-3">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                    <th className="p-3 text-center">{lang === 'ar' ? 'حذف' : 'Remove'}</th>
                  </tr>
                </thead>
                <tbody>
                  {quotationItems.map((item, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-background/20">
                      <td className="p-2">
                        <select
                          value={item.name}
                          onChange={(e) => updateItemField(idx, 'name', e.target.value)}
                          className="w-full px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground outline-none font-bold"
                        >
                          <option value="">{lang === 'ar' ? '-- اختر الخدمة --' : '-- Select Service --'}</option>
                          {productsList.map(p => (
                            <option key={p.id} value={p.name}>{p.name}</option>
                          ))}
                          {item.name && !productsList.some(p => p.name === item.name) && (
                            <option value={item.name}>{item.name}</option>
                          )}
                        </select>
                      </td>
                      <td className="p-2">
                        <input 
                          type="number"
                          value={item.price}
                          onChange={(e) => updateItemField(idx, 'price', e.target.value)}
                          className="w-20 px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground font-mono font-bold outline-none"
                          min="0"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateItemField(idx, 'qty', e.target.value)}
                          className="w-16 px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground font-mono font-bold outline-none"
                          min="1"
                        />
                      </td>
                      <td className="p-2 font-mono font-bold text-foreground">
                        {(item.qty * item.price).toFixed(2)}
                      </td>
                      <td className="p-2 text-center">
                        <button 
                          type="button"
                          onClick={() => removeQuotationItemRow(idx)}
                          className="p-1 text-rose-500 hover:bg-rose-500/10 rounded border border-transparent hover:border-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right side: Summary & Settings */}
        <div className="flex flex-col gap-6">
          
          {/* Metadata Card */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'تواريخ وصلاحية العرض' : 'Quotation Parameters'}
            </h2>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'تاريخ العرض' : 'Quotation Date'}</label>
              <input 
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'ينتهي في (تاريخ الصلاحية)' : 'Expiry Date'}</label>
              <input 
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none"
              />
            </div>
          </div>

          {/* Pricing breakdown card */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'الملخص المالي والضريبي' : 'Total Proposal Value'}
            </h2>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between items-center text-sidebar-foreground">
                <span>{lang === 'ar' ? 'الإجمالي التقديري:' : 'Estimated Subtotal:'}</span>
                <span className="font-mono font-semibold">{subtotal.toFixed(2)} {currencySetting}</span>
              </div>

              <div className="flex justify-between items-center text-sidebar-foreground">
                <span>{lang === 'ar' ? 'ضريبة مضافة (15%):' : 'Estimated VAT (15%):'}</span>
                <span className="font-mono font-semibold">{totalTax.toFixed(2)} {currencySetting}</span>
              </div>

              <hr className="border-border my-1" />

              <div className="flex justify-between items-center font-bold text-lg text-primary">
                <span>{lang === 'ar' ? 'إجمالي العرض التقديري:' : 'Total Proposal:'}</span>
                <span className="font-mono">{grandTotal.toFixed(2)} {currencySetting}</span>
              </div>
            </div>

            {/* Actions buttons */}
            <div className="flex flex-col gap-2 mt-4">
              <button 
                type="button"
                onClick={saveQuotation}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{lang === 'ar' ? 'حفظ وإرسال عرض السعر' : 'Save & Send Proposal'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
