'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Plus, 
  Trash2,
  DollarSign,
  ArrowRightLeft
} from 'lucide-react';

interface ReturnedInvoice {
  id: string;
  number: string;
  invoice_id: string;
  total: number;
  date: string;
  customer_name?: string;
}

export default function ReturnedInvoicesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [returns, setReturns] = useState<ReturnedInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchReturns() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('returned_invoices')
        .select(`
          id,
          number,
          invoice_id,
          total,
          date,
          invoices (
            client
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching returned invoices:', error);
      } else {
        const adapted = (data || []).map((ri: any) => ({
          id: ri.id,
          number: ri.number,
          invoice_id: ri.invoice_id,
          total: Number(ri.total) || 0,
          date: ri.date,
          customer_name: ri.invoices?.client || (lang === 'ar' ? 'عميل غير معروف' : 'Unknown Client')
        }));
        setReturns(adapted);
      }
    } catch (err) {
      console.error('Returned invoices fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchReturns();
    }
  }, [user?.companyId]);

  const handleCreateReturn = async () => {
    if (!user?.companyId) return;

    // Get list of invoices to select from
    const { data: invoices } = await supabase
      .from('invoices')
      .select('id, client, total')
      .eq('company_id', user.companyId);

    if (!invoices || invoices.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يجب أن يكون لديك فاتورة واحدة على الأقل بالسيستم لعمل مرتجع.' : 'Must have at least one invoice registered to create return invoices.',
        'warning'
      );
      return;
    }

    const invoiceOptions = invoices.map((i: any) => `<option value="${i.id}">${i.id} - ${i.client} (${Number(i.total).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إصدار فاتورة مرتجعة' : 'Record Returned Invoice',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر الفاتورة الأصلية' : 'Select Invoice'}</label>
          <select id="swal-inv-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${invoiceOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'القيمة المرتجعة المستردة' : 'Returned Value'}</label>
          <input id="swal-total" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Refund Value (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'حفظ' : 'Save',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          invoiceId: (document.getElementById('swal-inv-id') as HTMLSelectElement).value,
          total: parseFloat((document.getElementById('swal-total') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { invoiceId, total } = formValues;
      if (!invoiceId || total <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const riNumber = `RET-${String(returns.length + 3001)}`;
        const { error } = await supabase
          .from('returned_invoices')
          .insert({
            company_id: user.companyId,
            number: riNumber,
            invoice_id: invoiceId,
            total: total,
            date: new Date().toISOString().split('T')[0],
            created_by: user.id
          });

        if (error) throw error;

        // Also update invoice status to indicate returned or partially returned if appropriate
        await supabase
          .from('invoices')
          .update({ status: 'Partially Paid' }) // Or customized status
          .eq('id', invoiceId);

        Swal.fire(
          lang === 'ar' ? 'مكتمل!' : 'Success!',
          lang === 'ar' ? `تم إصدار الفاتورة المرتجعة #${riNumber} بنجاح.` : `Returned invoice #${riNumber} created successfully.`,
          'success'
        );
        fetchReturns();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = returns.filter(ri =>
    ri.number.toLowerCase().includes(search.toLowerCase()) ||
    ri.invoice_id.toLowerCase().includes(search.toLowerCase()) ||
    (ri.customer_name && ri.customer_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'الفواتير المرتجعة' : 'Returned Invoices'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'متابعة مرتجعات المبيعات المستردة وإصدار سندات رد المبالغ للعملاء.' : 'Manage sales returns, refund records, and track merchandise offsets.'}
          </p>
        </div>
        <button 
          onClick={handleCreateReturn}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إصدار فاتورة مرتجعة' : 'Record Return'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم المرتجع، رقم الفاتورة أو العميل...' : 'Search by return ID, invoice ID, customer...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم المرتجع' : 'Return ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'رقم الفاتورة الأصلية' : 'Invoice Reference'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'القيمة المستردة' : 'Amount Refunded'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل المرتجعات...' : 'Loading returned invoices list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد مرتجعات مسجلة' : 'No returns recorded.'}
                  </td>
                </tr>
              ) : (
                filtered.map((ri) => (
                  <tr key={ri.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#{ri.number}</td>
                    <td className="p-4 font-bold text-foreground">{ri.customer_name}</td>
                    <td className="p-4 font-mono">#{ri.invoice_id}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{ri.date}</td>
                    <td className="p-4 font-mono font-bold text-rose-500">
                      - {ri.total.toFixed(2)} SAR
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500">
                        {lang === 'ar' ? 'تم الاسترداد' : 'Refunded'}
                      </span>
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
