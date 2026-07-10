'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Plus, 
  Calendar,
  RefreshCw,
  Pause,
  Play
} from 'lucide-react';

interface RecurringInvoice {
  id: string;
  customer_name?: string;
  total: number;
  interval: 'Weekly' | 'Monthly' | 'Yearly';
  status: 'Active' | 'Paused';
  next_date: string;
}

export default function RecurringInvoicesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [recurring, setRecurring] = useState<RecurringInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchRecurring() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('recurring_invoices')
        .select(`
          id,
          total,
          interval,
          status,
          next_date,
          customers (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching recurring invoices:', error);
      } else {
        const adapted = (data || []).map((rec: any) => ({
          id: rec.id,
          customer_name: rec.customers?.name || (lang === 'ar' ? 'عميل غير معروف' : 'Unknown Client'),
          total: Number(rec.total) || 0,
          interval: rec.interval,
          status: rec.status,
          next_date: rec.next_date
        }));
        setRecurring(adapted);
      }
    } catch (err) {
      console.error('Recurring invoices fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchRecurring();
    }
  }, [user?.companyId]);

  const toggleStatus = async (id: string, currentStatus: 'Active' | 'Paused') => {
    try {
      const nextStatus = currentStatus === 'Active' ? 'Paused' : 'Active';
      const { error } = await supabase
        .from('recurring_invoices')
        .update({ status: nextStatus })
        .eq('id', id);

      if (error) throw error;
      
      Swal.fire({
        title: lang === 'ar' ? 'تم التحديث!' : 'Updated!',
        text: lang === 'ar' ? 'تم تحديث حالة الفاتورة الدورية.' : 'Recurring schedule updated.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
      fetchRecurring();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Operation failed', 'error');
    }
  };

  const handleAddRecurring = async () => {
    if (!user?.companyId) return;

    // Get list of customers
    const { data: customers } = await supabase
      .from('customers')
      .select('id, name')
      .eq('company_id', user.companyId);

    if (!customers || customers.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى تسجيل عميل واحد على الأقل أولاً.' : 'Please register at least one client first.',
        'warning'
      );
      return;
    }

    const customerOptions = customers.map((c: any) => `<option value="${c.id}">${c.name}</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'جدولة فاتورة دورية' : 'Schedule Recurring Invoice',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر العميل' : 'Select Client'}</label>
          <select id="swal-cust-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${customerOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'دورة التكرار' : 'Repeat Interval'}</label>
          <select id="swal-interval" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="Weekly">${lang === 'ar' ? 'أسبوعي' : 'Weekly'}</option>
            <option value="Monthly" selected>${lang === 'ar' ? 'شهري' : 'Monthly'}</option>
            <option value="Yearly">${lang === 'ar' ? 'سنوي' : 'Yearly'}</option>
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'قيمة الفاتورة الدورية' : 'Amount'}</label>
          <input id="swal-total" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'جدولة' : 'Schedule',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          customerId: (document.getElementById('swal-cust-id') as HTMLSelectElement).value,
          interval: (document.getElementById('swal-interval') as HTMLSelectElement).value,
          total: parseFloat((document.getElementById('swal-total') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { customerId, interval, total } = formValues;
      if (!customerId || total <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 30); // default to 30 days from now

        const { error } = await supabase
          .from('recurring_invoices')
          .insert({
            company_id: user.companyId,
            customer_id: customerId,
            interval: interval,
            total: total,
            status: 'Active',
            next_date: nextDate.toISOString().split('T')[0],
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'تمت الجدولة!' : 'Success!',
          lang === 'ar' ? 'تمت جدولة الفاتورة الدورية وتفعيل التكرار تلقائياً.' : 'Recurring billing schedule created successfully.',
          'success'
        );
        fetchRecurring();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = recurring.filter(rec =>
    rec.customer_name && rec.customer_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'الفواتير الدورية' : 'Recurring Invoices'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'جدولة فواتير مبيعات دورية مكررة تلقائياً (شهري، أسبوعي) وإرسالها للعملاء الدائمين.' : 'Schedule recurring sales invoices (monthly, weekly) and dispatch to subscribers.'}
          </p>
        </div>
        <button 
          onClick={handleAddRecurring}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{lang === 'ar' ? 'جدولة فاتورة مكررة' : 'Schedule Billing'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم العميل...' : 'Search by client name...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'دورة الفاتورة' : 'Billing Cycle'}</th>
                <th className="p-4">{lang === 'ar' ? 'تاريخ التكرار القادم' : 'Next Billing Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'قيمة الدورة' : 'Cycle Amount'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة الجدولة الدورية...' : 'Loading recurring list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد فواتير دورية مسجلة' : 'No recurring billing records.'}
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-bold text-foreground">{rec.customer_name}</td>
                    <td className="p-4 font-semibold">{rec.interval}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{rec.next_date}</td>
                    <td className="p-4 font-mono font-bold text-primary">
                      {rec.total.toFixed(2)} SAR
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${rec.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => toggleStatus(rec.id, rec.status)}
                        className={`p-1.5 border border-border rounded hover:bg-background transition-all cursor-pointer ${rec.status === 'Active' ? 'text-amber-500' : 'text-emerald-500'}`}
                        title={rec.status === 'Active' ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause Billing') : (lang === 'ar' ? 'تشغيل المكرر' : 'Activate Billing')}
                      >
                        {rec.status === 'Active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
