'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  Wallet,
  AlertTriangle,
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

const STATUS_LIST = [
  { value: 'Draft',          labelAr: 'مسودة' },
  { value: 'Sent',           labelAr: 'تم الإرسال' },
  { value: 'Paid',           labelAr: 'مدفوعة' },
  { value: 'Partially Paid', labelAr: 'مدفوعة جزئياً' },
  { value: 'Overdue',        labelAr: 'متأخرة' },
];

export default function EditInvoicePage() {
  const router = useRouter();
  const params = useParams();
  const invoiceId = params?.id as string;

  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const isSuperAdmin =
    (user?.role || '').toLowerCase().includes('super') ||
    (user?.role || '').toLowerCase().includes('admin');

  // ── Loading ────────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);

  // ── Settings ───────────────────────────────────────────────────
  const [taxRateSetting, setTaxRateSetting] = useState(15);
  const [currencySetting, setCurrencySetting] = useState('SAR');

  // ── Customer ───────────────────────────────────────────────────
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [customersList, setCustomersList] = useState<Customer[]>([]);
  const [showCustDropdown, setShowCustDropdown] = useState(false);

  // ── Products & Accounts ────────────────────────────────────────
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // ── Invoice fields ─────────────────────────────────────────────
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [invoiceStatus, setInvoiceStatus] = useState('Draft');
  const [accountId, setAccountId] = useState('');

  // ── Items ──────────────────────────────────────────────────────
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { name: '', qty: 1, price: 0, discount: 0, taxRate: 15 },
  ]);

  const [saving, setSaving] = useState(false);

  // ── Load all data ──────────────────────────────────────────────
  useEffect(() => {
    async function loadAll() {
      if (!user?.companyId || !invoiceId) return;
      setPageLoading(true);

      try {
        // 1. Company settings
        const { data: settings } = await supabase
          .from('company_settings')
          .select('*')
          .eq('company_id', user.companyId)
          .maybeSingle();

        if (settings) {
          setTaxRateSetting(Number(settings.tax_rate) || 15);
          setCurrencySetting(settings.currency || 'SAR');
        }

        // 2. Customers
        const { data: custData } = await supabase
          .from('customers')
          .select('*')
          .eq('company_id', user.companyId);
        setCustomersList(custData || []);

        // 3. Products
        const { data: prodData } = await supabase
          .from('products')
          .select('*')
          .eq('company_id', user.companyId);
        setProductsList(
          (prodData || []).map((p: any) => ({
            id: p.id,
            name: p.name || '',
            price: Number(p.price) || 0,
            sku: p.sku || '',
            stock: Number(p.stock) || 0,
          }))
        );

        // 4. Accounts / treasuries
        const { data: accData } = await supabase
          .from('accounts')
          .select('*')
          .eq('company_id', user.companyId);
        setAccounts(accData || []);

        // 5. Load the invoice itself
        const { data: inv } = await supabase
          .from('invoices')
          .select('*')
          .eq('id', invoiceId)
          .maybeSingle();

        if (!inv) {
          Swal.fire({
            title: lang === 'ar' ? 'خطأ!' : 'Error!',
            text: lang === 'ar' ? 'لم يتم العثور على الفاتورة.' : 'Invoice not found.',
            icon: 'error',
          }).then(() => router.push('/sales/invoices'));
          return;
        }

        // Pre-fill form
        setCustomerName(inv.client || '');
        setCustomerId(inv.customer_id || null);
        setInvoiceDate(inv.date || new Date().toISOString().split('T')[0]);
        setDueDate(inv.due_date || '');
        setNotes(inv.notes || '');
        setInvoiceStatus(inv.status || 'Draft');
        setAccountId(inv.account_id || '');

        // Fill customer phone/email from customers list if available
        const matchedCust = (custData || []).find((c: any) => c.id === inv.customer_id);
        if (matchedCust) {
          setCustomerPhone(matchedCust.phone || '');
          setCustomerEmail(matchedCust.email || '');
          setCustomerAddress(matchedCust.address || '');
        }

        // Parse items
        let items: InvoiceItem[] = [];
        try {
          items = typeof inv.items === 'string'
            ? JSON.parse(inv.items || '[]')
            : (inv.items || []);
        } catch {
          items = [];
        }
        setInvoiceItems(
          items.length > 0
            ? items.map((it: any) => ({
                name: it.name || '',
                desc: it.desc || '',
                qty: Number(it.qty) || 1,
                price: Number(it.price) || 0,
                discount: Number(it.discount) || 0,
                taxRate: Number(it.taxRate) || 15,
              }))
            : [{ name: '', qty: 1, price: 0, discount: 0, taxRate: 15 }]
        );
      } finally {
        setPageLoading(false);
      }
    }

    loadAll();
  }, [user?.companyId, invoiceId]);

  // ── Customer autocomplete ──────────────────────────────────────
  const handleCustomerSearch = (query: string) => {
    setCustomerSearchQuery(query);
    setShowCustDropdown(query.trim().length > 0);
  };

  const selectCustomer = (cust: Customer) => {
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone || '');
    setCustomerEmail(cust.email || '');
    setCustomerAddress(cust.address || '');
    setCustomerId(cust.id);
    setCustomerSearchQuery('');
    setShowCustDropdown(false);
  };

  const filteredCustomers = (customersList || []).filter((c) => {
    const term = (customerSearchQuery || '').toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(term) ||
      (c.phone && String(c.phone).includes(customerSearchQuery))
    );
  });

  // ── Item management ────────────────────────────────────────────
  const addRow = () =>
    setInvoiceItems([...invoiceItems, { name: '', qty: 1, price: 0, discount: 0, taxRate: taxRateSetting }]);

  const removeRow = (idx: number) => {
    const n = invoiceItems.filter((_, i) => i !== idx);
    setInvoiceItems(n.length > 0 ? n : [{ name: '', qty: 1, price: 0, discount: 0, taxRate: taxRateSetting }]);
  };

  const updateItem = (idx: number, field: keyof InvoiceItem, val: any) => {
    const updated = [...invoiceItems];
    if (['qty', 'price', 'discount', 'taxRate'].includes(field)) {
      (updated[idx] as any)[field] = Number(val) || 0;
    } else {
      (updated[idx] as any)[field] = val;
    }
    if (field === 'name') {
      const match = productsList.find((p) => p.name === val);
      if (match) updated[idx].price = match.price;
    }
    setInvoiceItems(updated);
  };

  // ── Calculations ───────────────────────────────────────────────
  const subtotal = invoiceItems.reduce((s, i) => s + i.qty * i.price, 0);
  const totalDiscount = invoiceItems.reduce((s, i) => s + i.discount, 0);
  const afterDiscount = Math.max(0, subtotal - totalDiscount);
  const totalTax = invoiceItems.reduce((s, i) => {
    const line = Math.max(0, i.qty * i.price - i.discount);
    return s + line * (i.taxRate / 100);
  }, 0);
  const grandTotal = afterDiscount + totalTax;

  // ── Save (update) ──────────────────────────────────────────────
  const saveInvoice = async () => {
    if (!customerName) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال اسم العميل.' : 'Please enter the customer name.',
        'warning'
      );
      return;
    }

    const validItems = invoiceItems.filter((i) => (i.name || '').trim() !== '' && i.price > 0);
    if (validItems.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يجب إضافة بند واحد على الأقل بسعر صحيح.' : 'Add at least one item with a valid price.',
        'warning'
      );
      return;
    }

    // Treasury required for Paid
    if ((invoiceStatus === 'Paid' || invoiceStatus === 'Partially Paid') && !accountId) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar'
          ? 'يجب اختيار الخزينة عند تسجيل الفاتورة كمدفوعة.'
          : 'You must select a treasury account when marking as paid.',
        'warning'
      );
      return;
    }

    setSaving(true);
    try {
      if (!user?.companyId) return;

      const updates: any = {
        client: customerName,
        customer_id: customerId,
        date: invoiceDate,
        due_date: dueDate || null,
        subtotal,
        tax: totalTax,
        discount: totalDiscount,
        total: grandTotal,
        status: invoiceStatus,
        items: validItems,
        notes: notes || null,
        account_id: accountId || null,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      };

      await supabase.from('invoices').update(updates).eq('id', invoiceId);

      await Swal.fire({
        title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
        text: lang === 'ar'
          ? `تم تحديث الفاتورة #${invoiceId} بنجاح.`
          : `Invoice #${invoiceId} updated successfully.`,
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });

      router.push('/sales/invoices');
    } catch (err: any) {
      console.error(err);
      Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error!', err.message || 'Failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Guard: non-admins can't edit ───────────────────────────────
  if (!isSuperAdmin) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-4 py-20">
        <AlertTriangle className="w-12 h-12 text-amber-500" />
        <h2 className="font-bold text-xl text-foreground">
          {lang === 'ar' ? 'غير مصرح لك بالوصول' : 'Access Denied'}
        </h2>
        <p className="text-sidebar-foreground text-sm">
          {lang === 'ar'
            ? 'صلاحية تعديل الفواتير متاحة للمسؤول العام فقط.'
            : 'Invoice editing is restricted to Super Admins only.'}
        </p>
        <button
          onClick={() => router.push('/sales/invoices')}
          className="px-5 py-2 bg-primary text-white font-bold rounded-lg text-sm cursor-pointer"
        >
          {lang === 'ar' ? 'العودة للفواتير' : 'Back to Invoices'}
        </button>
      </div>
    );
  }

  // ── Loading skeleton ───────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="w-full flex flex-col gap-6 animate-pulse">
        <div className="h-10 w-64 bg-border rounded" />
        <div className="h-48 w-full bg-border rounded-lg" />
        <div className="h-64 w-full bg-border rounded-lg" />
      </div>
    );
  }

  // ── Main UI ────────────────────────────────────────────────────
  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">

      {/* Header */}
      <div className="flex items-center gap-4 text-start border-b border-border pb-4">
        <button
          onClick={() => router.push('/sales/invoices')}
          className="p-2 bg-card border border-border hover:bg-background rounded-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-foreground" />
        </button>
        <div className="flex flex-col">
          <h1 className="font-display font-extrabold text-2xl text-foreground">
            {lang === 'ar' ? `تعديل الفاتورة #${invoiceId}` : `Edit Invoice #${invoiceId}`}
          </h1>
          <p className="text-xs text-sidebar-foreground">
            {lang === 'ar'
              ? 'يمكنك تعديل جميع بيانات الفاتورة بما فيها الحالة والخزينة والبنود.'
              : 'Edit all invoice fields including status, treasury, and line items.'}
          </p>
        </div>
        {/* Super Admin badge */}
        <span className="ms-auto inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary border border-primary/30 rounded-full text-xs font-bold">
          {lang === 'ar' ? '🔓 وضع التعديل — سوبر أدمن' : '🔓 Edit Mode — Super Admin'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-start">

        {/* ── Left: Customer + Items ── */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Customer card */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'بيانات العميل' : 'Client Profile'}
            </h2>

            {/* Search existing */}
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
              {showCustDropdown && (
                <div className="absolute left-0 right-0 mt-1 bg-card border border-border rounded shadow-lg max-h-48 overflow-y-auto z-10">
                  {filteredCustomers.length === 0 ? (
                    <div className="p-3 text-xs text-sidebar-foreground text-center">
                      {lang === 'ar' ? 'لا توجد نتائج' : 'No clients found'}
                    </div>
                  ) : (
                    filteredCustomers.map((c) => (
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
                <label className="text-xs font-bold text-sidebar-foreground">
                  {lang === 'ar' ? 'اسم العميل' : 'Client Name'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">
                  {lang === 'ar' ? 'رقم الجوال' : 'Phone Number'}
                </label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">
                  {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground">
                  {lang === 'ar' ? 'العنوان' : 'Address'}
                </label>
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>

          {/* Items editor */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-border pb-2">
              <h2 className="font-bold text-sm text-foreground">
                {lang === 'ar' ? 'بنود الفاتورة' : 'Invoice Line Items'}
              </h2>
              <button
                type="button"
                onClick={addRow}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-sm text-xs font-bold transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'أضف بنداً' : 'Add Item'}</span>
              </button>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse text-xs text-start">
                <thead>
                  <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                    <th className="p-3 w-1/3">{lang === 'ar' ? 'البند / الخدمة' : 'Item / Service'}</th>
                    <th className="p-3">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                    <th className="p-3">{lang === 'ar' ? 'الكمية' : 'Qty'}</th>
                    <th className="p-3">{lang === 'ar' ? 'الخصم' : 'Discount'}</th>
                    <th className="p-3">{lang === 'ar' ? 'الضريبة' : 'Tax'}</th>
                    <th className="p-3 text-center">{lang === 'ar' ? 'حذف' : 'Del'}</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.map((item, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-background/20">
                      <td className="p-2">
                        <select
                          value={item.name}
                          onChange={(e) => updateItem(idx, 'name', e.target.value)}
                          className="w-full px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground outline-none font-bold"
                        >
                          <option value="">{lang === 'ar' ? '-- اختر منتجاً --' : '-- Select Product --'}</option>
                          {productsList.map((p) => (
                            <option key={p.id} value={p.name}>{p.name}</option>
                          ))}
                          {item.name && !productsList.some((p) => p.name === item.name) && (
                            <option value={item.name}>{item.name}</option>
                          )}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={item.price}
                          onChange={(e) => updateItem(idx, 'price', e.target.value)}
                          className="w-20 px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground font-mono font-bold outline-none"
                          min="0"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                          className="w-16 px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground font-mono font-bold outline-none"
                          min="1"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={item.discount}
                          onChange={(e) => updateItem(idx, 'discount', e.target.value)}
                          className="w-16 px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground font-mono font-bold outline-none"
                          min="0"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.taxRate}
                          onChange={(e) => updateItem(idx, 'taxRate', e.target.value)}
                          className="px-2 py-1.5 bg-background border border-border rounded text-xs text-foreground outline-none font-bold"
                        >
                          <option value="15">15%</option>
                          <option value="5">5%</option>
                          <option value="0">0%</option>
                        </select>
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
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

        {/* ── Right: Dates + Status + Treasury + Summary ── */}
        <div className="flex flex-col gap-6">

          {/* Dates */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'تواريخ الفاتورة' : 'Invoice Dates'}
            </h2>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'تاريخ الفاتورة' : 'Invoice Date'}</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none resize-none"
              />
            </div>
          </div>

          {/* Status & Treasury */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'الحالة والخزينة' : 'Status & Treasury'}
            </h2>

            {/* Status */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-sidebar-foreground">{lang === 'ar' ? 'حالة الفاتورة' : 'Invoice Status'}</label>
              <select
                value={invoiceStatus}
                onChange={(e) => setInvoiceStatus(e.target.value)}
                className="px-3 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary font-semibold"
              >
                {STATUS_LIST.map((s) => (
                  <option key={s.value} value={s.value}>
                    {lang === 'ar' ? s.labelAr : s.value}
                  </option>
                ))}
              </select>
            </div>

            {/* Treasury — required for Paid / Partially Paid */}
            {(invoiceStatus === 'Paid' || invoiceStatus === 'Partially Paid') && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-sidebar-foreground flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-primary" />
                  {lang === 'ar' ? 'الخزينة / الحساب' : 'Treasury / Account'}
                  <span className="text-rose-500">*</span>
                </label>
                {accounts.length === 0 ? (
                  <p className="text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded">
                    {lang === 'ar' ? 'لا توجد خزائن. أضف خزينة من قسم الخزائن.' : 'No accounts found. Add one in treasury management.'}
                  </p>
                ) : (
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="px-3 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary font-semibold"
                  >
                    <option value="">— {lang === 'ar' ? 'اختر الخزينة' : 'Select Account'} —</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                        {acc.balance !== undefined ? ` — ${Number(acc.balance).toLocaleString()}` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          {/* Financial summary */}
          <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-4">
            <h2 className="font-bold text-sm text-foreground border-b border-border pb-2">
              {lang === 'ar' ? 'الملخص المالي' : 'Financial Summary'}
            </h2>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between items-center text-sidebar-foreground">
                <span>{lang === 'ar' ? 'الإجمالي الفرعي:' : 'Subtotal:'}</span>
                <span className="font-mono font-semibold">{subtotal.toFixed(2)} {currencySetting}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between items-center text-emerald-500">
                  <span>{lang === 'ar' ? 'الخصم:' : 'Discount:'}</span>
                  <span className="font-mono font-semibold">− {totalDiscount.toFixed(2)} {currencySetting}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-sidebar-foreground">
                <span>{lang === 'ar' ? 'الضريبة المضافة:' : 'VAT:'}</span>
                <span className="font-mono font-semibold">{totalTax.toFixed(2)} {currencySetting}</span>
              </div>
              <hr className="border-border my-1" />
              <div className="flex justify-between items-center font-bold text-lg text-primary">
                <span>{lang === 'ar' ? 'المطلوب سداده:' : 'Amount Due:'}</span>
                <span className="font-mono">{grandTotal.toFixed(2)} {currencySetting}</span>
              </div>
            </div>

            {/* Save button */}
            <button
              type="button"
              onClick={saveInvoice}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving
                ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...')
                : (lang === 'ar' ? 'حفظ التعديلات' : 'Save Changes')
              }</span>
            </button>

            <button
              type="button"
              onClick={() => router.push('/sales/invoices')}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-background border border-border hover:bg-card text-foreground font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {lang === 'ar' ? 'إلغاء والعودة' : 'Cancel & Go Back'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
