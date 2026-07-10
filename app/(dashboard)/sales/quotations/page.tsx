'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Filter, 
  Plus, 
  Printer, 
  Eye,
  CheckCircle,
  XCircle,
  FileCheck
} from 'lucide-react';

interface Quotation {
  id: string;
  quotation_number: string;
  customer_name?: string; // resolved joined name
  date: string;
  total: number;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Expired';
  items: any[] | string;
}

export default function QuotationsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  async function fetchQuotations() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      // Select quotations and join with customer profile
      let query = supabase
        .from('quotations')
        .select(`
          id,
          quotation_number,
          date,
          total,
          status,
          items,
          customer_id,
          customers (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (statusFilter !== 'All') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching quotations:', error);
      } else {
        const adapted: Quotation[] = (data || []).map((q: any) => ({
          id: q.id,
          quotation_number: q.quotation_number,
          customer_name: q.customers?.name || (lang === 'ar' ? 'عميل غير معروف' : 'Unknown Client'),
          date: q.date,
          total: Number(q.total) || 0,
          status: q.status,
          items: q.items
        }));
        setQuotations(adapted);
      }
    } catch (err) {
      console.error('Quotations fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchQuotations();
    }
  }, [user?.companyId, statusFilter]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const filteredQuotations = (quotations || []).filter(q => {
    const term = (search || '').toLowerCase();
    return (
      (q.quotation_number || '').toLowerCase().includes(term) ||
      (q.customer_name && (q.customer_name || '').toLowerCase().includes(term))
    );
  });

  const updateStatus = async (id: string, status: 'Accepted' | 'Rejected') => {
    try {
      const { error } = await supabase
        .from('quotations')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      
      Swal.fire({
        title: lang === 'ar' ? 'تم التحديث!' : 'Updated!',
        text: lang === 'ar' ? 'تم تحديث حالة عرض السعر.' : 'Quotation status updated successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
      
      fetchQuotations();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Operation failed', 'error');
    }
  };

  const printQuotation = (q: Quotation) => {
    const itemsList = typeof q.items === 'string' ? JSON.parse(q.items) : (q.items || []);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
      <head>
        <title>Quotation #${q.quotation_number}</title>
        <style>
          body { font-family: 'Tahoma', 'Cairo', sans-serif; padding: 40px; color: #1e293b; background: #fff; }
          .invoice-header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
          .invoice-title { font-size: 24px; font-weight: bold; color: #2563eb; }
          .details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; }
          .details-card { background: #f8fafc; padding: 15px; border-radius: 6px; }
          .details-card h3 { margin: 0 0 10px 0; font-size: 14px; color: #64748b; }
          .details-card p { margin: 5px 0; font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th, td { border: 1px solid #e2e8f0; padding: 12px 15px; text-align: ${lang === 'ar' ? 'right' : 'left'}; }
          th { background: #f1f5f9; font-weight: bold; color: #475569; }
          .totals { width: 300px; margin-${lang === 'ar' ? 'right' : 'left'}: auto; font-size: 14px; }
          .totals-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
          .grand-total { font-size: 18px; font-weight: bold; color: #2563eb; border-bottom: none; }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div>
            <div class="invoice-title">${lang === 'ar' ? 'عرض سعر' : 'Quotation Proposal'}</div>
            <p style="margin: 5px 0;">#${q.quotation_number}</p>
          </div>
          <div style="text-align: ${lang === 'ar' ? 'left' : 'right'};">
            <h2 style="margin: 0; color: #0f172a;">Copra ERP</h2>
            <p style="margin: 5px 0; color: #64748b;">${q.date}</p>
          </div>
        </div>
        <div class="details">
          <div class="details-card">
            <h3>${lang === 'ar' ? 'بيانات العميل' : 'Client Info'}</h3>
            <p><strong>${q.customer_name || (lang === 'ar' ? 'عميل' : 'Customer')}</strong></p>
          </div>
          <div class="details-card" style="text-align: ${lang === 'ar' ? 'left' : 'right'};">
            <h3>${lang === 'ar' ? 'التفاصيل' : 'Proposal Details'}</h3>
            <p>${lang === 'ar' ? 'تاريخ العرض:' : 'Date:'} ${q.date}</p>
            <p>${lang === 'ar' ? 'حالة العرض:' : 'Status:'} ${q.status}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${lang === 'ar' ? 'البند / الخدمة' : 'Item Description'}</th>
              <th>${lang === 'ar' ? 'الكمية' : 'Qty'}</th>
              <th>${lang === 'ar' ? 'سعر الوحدة' : 'Unit Price'}</th>
              <th>${lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList.map((item: any, idx: number) => {
              const qty = item.qty || 1;
              const price = item.price || 0;
              const total = qty * price;
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong>${item.name}</strong></td>
                  <td>${qty}</td>
                  <td>${price.toFixed(2)} SAR</td>
                  <td>${total.toFixed(2)} SAR</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
        <div class="totals">
          <div class="totals-row">
            <span>${lang === 'ar' ? 'الإجمالي الفرعي:' : 'Subtotal:'}</span>
            <span>${(q.total / 1.15).toFixed(2)} SAR</span>
          </div>
          <div class="totals-row">
            <span>${lang === 'ar' ? 'الضريبة المضافة (15%):' : 'VAT (15%):'}</span>
            <span>${(q.total - q.total / 1.15).toFixed(2)} SAR</span>
          </div>
          <div class="totals-row grand-total">
            <span>${lang === 'ar' ? 'الإجمالي النهائي:' : 'Total Proposal Value:'}</span>
            <span>${q.total.toFixed(2)} SAR</span>
          </div>
        </div>
        <script>window.onload = function() { window.print(); window.close(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'إدارة عروض الأسعار' : 'Quotation Proposals'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'متابعة العروض المرسلة للعملاء وتحديث حالاتها وإصدار فواتير بناء عليها.' : 'Track price estimates sent to clients, update statuses, and print copies.'}
          </p>
        </div>
        <Link 
          href="/sales/quotations/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء عرض سعر جديد' : 'New Quotation'}</span>
        </Link>
      </div>

      {/* Searching and Filters */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center relative flex-1 min-w-[280px]">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم العرض، اسم العميل...' : 'Search by proposal number, client name...'} 
            value={search}
            onChange={handleSearchChange}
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
            <option value="Pending">{lang === 'ar' ? 'قيد الانتظار' : 'Pending'}</option>
            <option value="Accepted">{lang === 'ar' ? 'مقبول' : 'Accepted'}</option>
            <option value="Rejected">{lang === 'ar' ? 'مرفوض' : 'Rejected'}</option>
            <option value="Expired">{lang === 'ar' ? 'منتهي الصلاحية' : 'Expired'}</option>
          </select>
        </div>
      </div>

      {/* Quotations Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'رقم العرض' : 'Quotation ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'القيمة الإجمالية' : 'Total Amount'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة العروض...' : 'Loading quotations list...'}
                  </td>
                </tr>
              ) : filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد عروض أسعار مطابقة' : 'No quotations found.'}
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((q) => {
                  let badgeClass = 'bg-slate-500/10 text-slate-500';
                  if (q.status === 'Accepted') badgeClass = 'bg-emerald-500/10 text-emerald-500';
                  else if (q.status === 'Pending') badgeClass = 'bg-amber-500/10 text-amber-500';
                  else if (q.status === 'Rejected') badgeClass = 'bg-rose-500/10 text-rose-500';
                  else if (q.status === 'Expired') badgeClass = 'bg-red-500/10 text-red-500';

                  const clientName = q.customer_name || (lang === 'ar' ? 'عميل' : 'Customer');
                  const avatarText = clientName.split(' ').filter(Boolean).map(w => w[0] || '').join('').substring(0, 2).toUpperCase();

                  return (
                    <tr key={q.id} className="border-b border-border/50 hover:bg-background/30 transition-colors">
                      <td className="p-4 font-mono font-bold text-foreground">#{q.quotation_number}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                            {avatarText}
                          </div>
                          <span className="font-bold text-foreground">{q.customer_name || (lang === 'ar' ? 'عميل' : 'Customer')}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sidebar-foreground font-semibold">{q.date}</td>
                      <td className="p-4 font-mono font-bold text-primary">
                        {q.total.toFixed(2)} SAR
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeClass}`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => printQuotation(q)}
                            className="p-1.5 border border-border rounded hover:bg-background text-sidebar-foreground hover:text-foreground transition-all cursor-pointer"
                            title={lang === 'ar' ? 'طباعة العرض' : 'Print Proposal'}
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          
                          {q.status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => updateStatus(q.id, 'Accepted')}
                                className="p-1.5 border border-border rounded hover:bg-emerald-500/10 text-emerald-500 hover:border-emerald-500/30 transition-all cursor-pointer"
                                title={lang === 'ar' ? 'قبول العرض' : 'Accept Proposal'}
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => updateStatus(q.id, 'Rejected')}
                                className="p-1.5 border border-border rounded hover:bg-rose-500/10 text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer"
                                title={lang === 'ar' ? 'رفض العرض' : 'Reject Proposal'}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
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
    </div>
  );
}
