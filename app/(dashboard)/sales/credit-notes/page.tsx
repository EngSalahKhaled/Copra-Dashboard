'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Filter, 
  Plus, 
  FileText, 
  Trash2,
  DollarSign
} from 'lucide-react';

interface CreditNote {
  id: string;
  number: string;
  invoice_id: string;
  amount: number;
  date: string;
  customer_name?: string;
  invoices?: {
    client: string;
  };
}

export default function CreditNotesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchCreditNotes() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('credit_notes')
        .select(`
          id,
          number,
          invoice_id,
          amount,
          date,
          invoices (
            client
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching credit notes:', error);
      } else {
        const adapted = (data || []).map((cn: any) => ({
          id: cn.id,
          number: cn.number,
          invoice_id: cn.invoice_id,
          amount: Number(cn.amount) || 0,
          date: cn.date,
          customer_name: cn.invoices?.client || (lang === 'ar' ? 'عميل غير معروف' : 'Unknown Client')
        }));
        setCreditNotes(adapted);
      }
    } catch (err) {
      console.error('Credit notes fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchCreditNotes();
    }
  }, [user?.companyId]);

  const handleIssueCreditNote = async () => {
    if (!user?.companyId) return;

    // Get list of invoices to select from
    const { data: invoices } = await supabase
      .from('invoices')
      .select('id, client, total')
      .eq('company_id', user.companyId);

    if (!invoices || invoices.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يجب أن يكون لديك فاتورة واحدة على الأقل بالسيستم لإصدار إشعار دائن.' : 'Must have at least one invoice registered to issue credit notes.',
        'warning'
      );
      return;
    }

    const invoiceOptions = invoices.map((i: any) => `<option value="${i.id}">${i.id} - ${i.client} (${Number(i.total).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إصدار إشعار دائن جديد' : 'New Credit Note',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر الفاتورة المرتبطة' : 'Select Invoice'}</label>
          <select id="swal-inv-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${invoiceOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'مبلغ الإشعار الدائن' : 'Credit Amount'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إصدار' : 'Issue',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          invoiceId: (document.getElementById('swal-inv-id') as HTMLSelectElement).value,
          amount: parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { invoiceId, amount } = formValues;
      if (!invoiceId || amount <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال مبلغ صحيح.' : 'Please enter a valid amount.', 'error');
        return;
      }

      try {
        const cnNumber = `CN-${String(creditNotes.length + 2001)}`;
        const { error } = await supabase
          .from('credit_notes')
          .insert({
            company_id: user.companyId,
            number: cnNumber,
            invoice_id: invoiceId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'مكتمل!' : 'Success!',
          lang === 'ar' ? `تم إصدار الإشعار الدائن #${cnNumber} بنجاح.` : `Credit note #${cnNumber} issued successfully.`,
          'success'
        );
        fetchCreditNotes();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = creditNotes.filter(cn =>
    cn.number.toLowerCase().includes(search.toLowerCase()) ||
    cn.invoice_id.toLowerCase().includes(search.toLowerCase()) ||
    (cn.customer_name && cn.customer_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'الإشعارات الدائنة' : 'Credit Notes'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إصدار أرصدة دائنة للعملاء وربطها بالفواتير الأصلية لتسوية الديون.' : 'Issue credit notes for customers linked to original invoices for debt adjustment.'}
          </p>
        </div>
        <button 
          onClick={handleIssueCreditNote}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إصدار إشعار دائن' : 'Issue Credit Note'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم الإشعار، رقم الفاتورة أو العميل...' : 'Search by credit note number, invoice, client...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم الإشعار' : 'Credit Note ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'رقم الفاتورة الأصلية' : 'Invoice Reference'}</th>
                <th className="p-4">{lang === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'المبلغ المعتمد' : 'Amount Credited'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الإشعارات الدائنة...' : 'Loading credit notes list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد نتائج مطابقة' : 'No credit notes recorded.'}
                  </td>
                </tr>
              ) : (
                filtered.map((cn) => (
                  <tr key={cn.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#{cn.number}</td>
                    <td className="p-4 font-bold text-foreground">{cn.customer_name}</td>
                    <td className="p-4 font-mono">#{cn.invoice_id}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{cn.date}</td>
                    <td className="p-4 font-mono font-bold text-emerald-500">
                      + {cn.amount.toFixed(2)} SAR
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                        {lang === 'ar' ? 'مطبّق' : 'Applied'}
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
