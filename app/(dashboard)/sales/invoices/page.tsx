'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import {
  Search,
  Filter,
  Plus,
  Printer,
  Edit2,
  X,
  Wallet,
  Check,
  ChevronDown,
  Lock,
  Unlock,
} from 'lucide-react';

interface InvoiceItem {
  name: string;
  qty: number;
  price: number;
  discount?: number;
  taxRate?: number;
}

interface Invoice {
  id: string;
  client: string;
  customer_id?: string;
  date: string;
  due_date?: string;
  total: number;
  subtotal?: number;
  tax?: number;
  discount?: number;
  status: 'Draft' | 'Paid' | 'Sent' | 'Overdue' | 'Partially Paid';
  items: InvoiceItem[] | string;
  notes?: string;
  account_id?: string;
  created_at: string;
}

interface Account {
  id: string;
  name: string;
  code?: string;
  type?: string;
  balance?: number;
}

const STATUS_LIST = [
  { value: 'Draft',          labelAr: 'مسودة',           color: 'bg-amber-500/10 text-amber-500 border-amber-500/30' },
  { value: 'Sent',           labelAr: 'تم الإرسال',       color: 'bg-blue-500/10 text-blue-500 border-blue-500/30' },
  { value: 'Paid',           labelAr: 'مدفوعة',           color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' },
  { value: 'Partially Paid', labelAr: 'مدفوعة جزئياً',   color: 'bg-teal-500/10 text-teal-500 border-teal-500/30' },
  { value: 'Overdue',        labelAr: 'متأخرة',           color: 'bg-red-500/10 text-red-500 border-red-500/30' },
];

function getStatusMeta(status: string) {
  return STATUS_LIST.find(s => s.value === status) ?? { value: status, labelAr: status, color: 'bg-slate-500/10 text-slate-500 border-slate-500/30' };
}

export default function InvoicesPage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const isSuperAdmin = (user?.role || '').toLowerCase().includes('super') || (user?.role || '').toLowerCase().includes('admin');

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // ── Status-change modal state ──────────────────────────────────
  const [modalInvoice, setModalInvoice] = useState<Invoice | null>(null);
  const [modalStatus, setModalStatus] = useState('');
  const [modalAccountId, setModalAccountId] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // ── Data fetching ──────────────────────────────────────────────
  async function fetchInvoices() {
    setLoading(true);
    try {
      if (!user?.companyId) return;
      let query = supabase
        .from('invoices')
        .select('*')
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (statusFilter !== 'All') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) console.error('Error fetching invoices:', error);
      else setInvoices(data || []);
    } catch (err) {
      console.error('Invoices fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAccounts() {
    if (!user?.companyId) return;
    const { data } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', user.companyId);
    setAccounts(data || []);
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchInvoices();
      fetchAccounts();
    }
  }, [user?.companyId, statusFilter]);

  // ── Filter ─────────────────────────────────────────────────────
  const filteredInvoices = (invoices || []).filter(inv => {
    const term = (search || '').toLowerCase();
    return (
      (inv.id || '').toLowerCase().includes(term) ||
      (inv.client || '').toLowerCase().includes(term) ||
      (inv.notes || '').toLowerCase().includes(term)
    );
  });

  // ── Status modal helpers ───────────────────────────────────────
  function openStatusModal(inv: Invoice) {
    setModalInvoice(inv);
    setModalStatus(inv.status);
    setModalAccountId(inv.account_id || '');
  }

  function closeStatusModal() {
    setModalInvoice(null);
    setModalStatus('');
    setModalAccountId('');
    setSavingStatus(false);
  }

  async function confirmStatusChange() {
    if (!modalInvoice) return;

    // Treasury is required when marking as Paid or Partially Paid
    if ((modalStatus === 'Paid' || modalStatus === 'Partially Paid') && !modalAccountId) {
      Swal.fire({
        title: lang === 'ar' ? 'تنبيه' : 'Warning',
        text: lang === 'ar'
          ? 'يجب تحديد الخزينة قبل تسجيل الفاتورة كمدفوعة.'
          : 'You must select a treasury account before marking as paid.',
        icon: 'warning',
        confirmButtonText: lang === 'ar' ? 'حسناً' : 'OK',
      });
      return;
    }

    setSavingStatus(true);
    try {
      const updates: any = { status: modalStatus };
      if (modalAccountId) updates.account_id = modalAccountId;
      if (modalStatus === 'Paid') updates.paid_at = new Date().toISOString();

      await supabase
        .from('invoices')
        .update(updates)
        .eq('id', modalInvoice.id);

      // Auto-create revenue record when marking as Paid
      if (modalStatus === 'Paid' && modalAccountId && modalInvoice.status !== 'Paid') {
        await supabase.from('revenues').insert({
          company_id: user?.companyId,
          amount: modalInvoice.total,
          date: new Date().toISOString().split('T')[0],
          category: lang === 'ar' ? 'مبيعات خدمات' : 'Service Sales',
          description: `${lang === 'ar' ? 'فاتورة' : 'Invoice'} #${modalInvoice.id} — ${modalInvoice.client || ''}`,
          account_id: modalAccountId,
        });
      }

      closeStatusModal();
      fetchInvoices();

      Swal.fire({
        title: lang === 'ar' ? 'تم!' : 'Done!',
        text: lang === 'ar' ? 'تم تحديث حالة الفاتورة بنجاح.' : 'Invoice status updated successfully.',
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error(err);
      Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error!', err.message || 'Failed', 'error');
    } finally {
      setSavingStatus(false);
    }
  }

  // ── Print ──────────────────────────────────────────────────────
  const printInvoice = (inv: Invoice) => {
    const itemsList: InvoiceItem[] =
      typeof inv.items === 'string' ? JSON.parse(inv.items || '[]') : (inv.items || []);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
      <head>
        <title>Invoice #${inv.id}</title>
        <style>
          body { font-family: 'Tahoma','Cairo',sans-serif; padding:40px; color:#1e293b; background:#fff; }
          .invoice-header { display:flex; justify-content:space-between; border-bottom:2px solid #e2e8f0; padding-bottom:20px; margin-bottom:30px; }
          .invoice-title { font-size:24px; font-weight:bold; color:#2563eb; }
          .details { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:40px; }
          .details-card { background:#f8fafc; padding:15px; border-radius:6px; }
          .details-card h3 { margin:0 0 10px 0; font-size:14px; color:#64748b; text-transform:uppercase; }
          .details-card p { margin:5px 0; font-size:14px; }
          table { width:100%; border-collapse:collapse; margin-bottom:30px; }
          th,td { border:1px solid #e2e8f0; padding:12px 15px; text-align:${lang === 'ar' ? 'right' : 'left'}; }
          th { background:#f1f5f9; font-weight:bold; color:#475569; }
          .totals { width:300px; margin-${lang === 'ar' ? 'right' : 'left'}:auto; font-size:14px; }
          .totals-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #e2e8f0; }
          .grand-total { font-size:18px; font-weight:bold; color:#2563eb; border-bottom:none; }
          .notes { margin-top:50px; font-size:12px; color:#64748b; border-top:1px solid #e2e8f0; padding-top:15px; }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div>
            <div class="invoice-title">${lang === 'ar' ? 'فاتورة ضريبية' : 'Tax Invoice'}</div>
            <p style="margin:5px 0;">#${inv.id}</p>
          </div>
          <div style="text-align:${lang === 'ar' ? 'left' : 'right'};">
            <h2 style="margin:0;color:#0f172a;">Copra ERP</h2>
            <p style="margin:5px 0;color:#64748b;">${inv.date}</p>
          </div>
        </div>
        <div class="details">
          <div class="details-card">
            <h3>${lang === 'ar' ? 'بيانات العميل' : 'Client Info'}</h3>
            <p><strong>${inv.client || (lang === 'ar' ? 'عميل' : 'Customer')}</strong></p>
          </div>
          <div class="details-card" style="text-align:${lang === 'ar' ? 'left' : 'right'};">
            <h3>${lang === 'ar' ? 'تواريخ الفاتورة' : 'Dates'}</h3>
            <p>${lang === 'ar' ? 'تاريخ الإصدار:' : 'Issue Date:'} ${inv.date}</p>
            <p>${lang === 'ar' ? 'تاريخ الاستحقاق:' : 'Due Date:'} ${inv.due_date || '-'}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${lang === 'ar' ? 'البند' : 'Description'}</th>
              <th>${lang === 'ar' ? 'السعر' : 'Price'}</th>
              <th>${lang === 'ar' ? 'الكمية' : 'Qty'}</th>
              <th>${lang === 'ar' ? 'الضريبة' : 'Tax'}</th>
              <th>${lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList.map((item, idx) => {
              const qty = item.qty || 1;
              const price = item.price || 0;
              const discount = item.discount || 0;
              const taxRate = item.taxRate || 15;
              const sub = qty * price - discount;
              const total = sub + (sub * taxRate / 100);
              return `<tr>
                <td>${idx + 1}</td>
                <td><strong>${item.name}</strong></td>
                <td>${price.toFixed(2)} SAR</td>
                <td>${qty}</td>
                <td>${taxRate}%</td>
                <td>${total.toFixed(2)} SAR</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
        <div class="totals">
          <div class="totals-row">
            <span>${lang === 'ar' ? 'الإجمالي الفرعي:' : 'Subtotal:'}</span>
            <span>${(Number(inv.subtotal) || Number(inv.total) / 1.15).toFixed(2)} SAR</span>
          </div>
          <div class="totals-row">
            <span>${lang === 'ar' ? 'الضريبة المضافة:' : 'VAT (15%):'}</span>
            <span>${(Number(inv.tax) || Number(inv.total) * 0.13).toFixed(2)} SAR</span>
          </div>
          <div class="totals-row grand-total">
            <span>${lang === 'ar' ? 'الإجمالي النهائي:' : 'Grand Total:'}</span>
            <span>${Number(inv.total).toFixed(2)} SAR</span>
          </div>
        </div>
        ${inv.notes ? `<div class="notes"><p><strong>${lang === 'ar' ? 'ملاحظات:' : 'Notes:'}</strong></p><p>${inv.notes}</p></div>` : ''}
        <script>window.onload=function(){window.print();window.close();}</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // ── Render ─────────────────────────────────────────────────────
  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">

      {/* ── Header ── */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'إدارة الفواتير' : 'Manage Invoices'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar'
              ? 'عرض الفواتير الضريبية، تعديل الحالات، وإدارة الخزائن.'
              : 'View tax invoices, manage payment statuses and treasury assignment.'}
          </p>
        </div>
        <Link
          href="/sales/invoices/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء فاتورة جديدة' : 'Create New Invoice'}</span>
        </Link>
      </div>

      {/* ── Search & Filter ── */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center relative flex-1 min-w-[280px]">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'ابحث برقم الفاتورة أو اسم العميل...' : 'Search by invoice number or client name...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sidebar-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-background border border-border rounded-sm text-sm text-sidebar-foreground outline-none focus:border-primary font-semibold"
          >
            <option value="All">{lang === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
            {STATUS_LIST.map(s => (
              <option key={s.value} value={s.value}>{lang === 'ar' ? s.labelAr : s.value}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الفواتير...' : 'Loading invoices...'}
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد فواتير مطابقة' : 'No invoices found.'}
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const meta = getStatusMeta(inv.status);
                  const clientName = inv.client || (lang === 'ar' ? 'عميل' : 'Customer');
                  const avatarText = clientName
                    .split(' ')
                    .filter(Boolean)
                    .map((w: string) => w[0] || '')
                    .join('')
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <tr key={inv.id} className="border-b border-border/50 hover:bg-background/30 transition-colors">
                      {/* ID */}
                      <td className="p-4 font-mono font-bold text-foreground">#{inv.id}</td>

                      {/* Client */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {avatarText}
                          </div>
                          <span className="font-bold text-foreground">{clientName}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="p-4 text-sidebar-foreground font-semibold">{inv.date}</td>

                      {/* Due Date */}
                      <td className="p-4 text-sidebar-foreground font-semibold">{inv.due_date || '-'}</td>

                      {/* Total */}
                      <td className="p-4 font-mono font-bold text-primary">
                        {Number(inv.total).toFixed(2)} SAR
                      </td>

                      {/* Status badge — clickable for Super Admin */}
                      <td className="p-4 text-center">
                        {isSuperAdmin ? (
                          <button
                            onClick={() => openStatusModal(inv)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer hover:opacity-80 transition-opacity ${meta.color}`}
                            title={lang === 'ar' ? 'انقر لتغيير الحالة' : 'Click to change status'}
                          >
                            {lang === 'ar' ? meta.labelAr : meta.value}
                            <ChevronDown className="w-3 h-3 opacity-70" />
                          </button>
                        ) : (
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${meta.color}`}>
                            {lang === 'ar' ? meta.labelAr : meta.value}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* Print */}
                          <button
                            onClick={() => printInvoice(inv)}
                            className="p-1.5 border border-border rounded hover:bg-background text-sidebar-foreground hover:text-foreground transition-all cursor-pointer"
                            title={lang === 'ar' ? 'طباعة الفاتورة' : 'Print Invoice'}
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit — Super Admin only */}
                          {isSuperAdmin && (
                            <button
                              onClick={() => router.push(`/sales/invoices/${inv.id}/edit`)}
                              className="p-1.5 border border-border rounded hover:bg-primary/10 text-sidebar-foreground hover:text-primary transition-all cursor-pointer"
                              title={lang === 'ar' ? 'فتح وتعديل الفاتورة' : 'Open & Edit Invoice'}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Change Status — Super Admin only */}
                          {isSuperAdmin && (
                            <button
                              onClick={() => openStatusModal(inv)}
                              className="p-1.5 border border-border rounded hover:bg-amber-500/10 text-sidebar-foreground hover:text-amber-500 transition-all cursor-pointer"
                              title={lang === 'ar' ? 'تغيير حالة الفاتورة' : 'Change Status'}
                            >
                              {inv.status === 'Paid' ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Status Change Modal ── */}
      {modalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md flex flex-col gap-0 overflow-hidden animate-slide-up">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background/50">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-bold text-base text-foreground">
                  {lang === 'ar' ? 'تعديل حالة الفاتورة' : 'Update Invoice Status'}
                </h2>
                <p className="text-xs text-sidebar-foreground font-mono">#{modalInvoice.id}</p>
              </div>
              <button
                onClick={closeStatusModal}
                className="p-1.5 rounded hover:bg-background text-sidebar-foreground hover:text-foreground cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 flex flex-col gap-5">

              {/* Client summary */}
              <div className="bg-background border border-border rounded-lg p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {(modalInvoice.client || 'ع')
                    .split(' ')
                    .filter(Boolean)
                    .map((w: string) => w[0] || '')
                    .join('')
                    .substring(0, 2)
                    .toUpperCase()}
                </div>
                <div className="flex flex-col text-start">
                  <span className="font-bold text-foreground text-sm">{modalInvoice.client || (lang === 'ar' ? 'عميل' : 'Customer')}</span>
                  <span className="text-xs text-sidebar-foreground font-mono">{Number(modalInvoice.total).toFixed(2)} SAR</span>
                </div>
                <div className="ms-auto">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusMeta(modalInvoice.status).color}`}>
                    {lang === 'ar' ? getStatusMeta(modalInvoice.status).labelAr : modalInvoice.status}
                  </span>
                </div>
              </div>

              {/* New Status Select */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-sidebar-foreground uppercase tracking-wider">
                  {lang === 'ar' ? 'الحالة الجديدة' : 'New Status'}
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm text-foreground outline-none focus:border-primary font-semibold"
                >
                  {STATUS_LIST.map(s => (
                    <option key={s.value} value={s.value}>
                      {lang === 'ar' ? s.labelAr : s.value}
                    </option>
                  ))}
                </select>
              </div>

              {/* Treasury select — shown only when status is Paid or Partially Paid */}
              {(modalStatus === 'Paid' || modalStatus === 'Partially Paid') && (
                <div className="flex flex-col gap-2 animate-slide-up">
                  <label className="text-xs font-bold text-sidebar-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-primary" />
                    <span>
                      {lang === 'ar' ? 'الخزينة / الحساب البنكي' : 'Treasury / Bank Account'}
                    </span>
                    <span className="text-rose-500">*</span>
                  </label>
                  {accounts.length === 0 ? (
                    <p className="text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-lg">
                      {lang === 'ar' ? 'لا توجد خزائن مسجلة. أضف خزينة من قسم إدارة الخزائن.' : 'No accounts found. Add an account in treasury management.'}
                    </p>
                  ) : (
                    <select
                      value={modalAccountId}
                      onChange={(e) => setModalAccountId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm text-foreground outline-none focus:border-primary font-semibold"
                    >
                      <option value="">— {lang === 'ar' ? 'اختر الخزينة' : 'Select Account'} —</option>
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                          {acc.balance !== undefined ? ` — ${Number(acc.balance).toLocaleString()} SAR` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                  {modalAccountId && (
                    <p className="text-xs text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg">
                      {lang === 'ar'
                        ? `✓ سيتم تسجيل مبلغ ${Number(modalInvoice.total).toFixed(2)} SAR في هذه الخزينة تلقائياً.`
                        : `✓ ${Number(modalInvoice.total).toFixed(2)} SAR will be recorded to this account automatically.`}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-border flex gap-3 justify-end bg-background/30">
              <button
                onClick={closeStatusModal}
                disabled={savingStatus}
                className="px-4 py-2 bg-background border border-border hover:bg-card text-foreground text-sm font-bold rounded-lg cursor-pointer transition-all disabled:opacity-50"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={confirmStatusChange}
                disabled={savingStatus || ((modalStatus === 'Paid' || modalStatus === 'Partially Paid') && !modalAccountId)}
                className="px-5 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-lg cursor-pointer transition-all disabled:opacity-40 flex items-center gap-2"
              >
                {savingStatus ? (
                  <span className="animate-pulse">{lang === 'ar' ? 'جاري الحفظ...' : 'Saving...'}</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'تأكيد التعديل' : 'Confirm Change'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
