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
  DollarSign
} from 'lucide-react';

interface DebitNote {
  id: string;
  number: string;
  purchase_order_number: string;
  vendor_name: string;
  amount: number;
  date: string;
}

export default function DebitNotesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [debitNotes, setDebitNotes] = useState<DebitNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchDebitNotes() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('debit_notes')
        .select(`
          id,
          number,
          amount,
          date,
          purchase_orders (
            order_number,
            suppliers (
              name
            )
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching debit notes:', error);
      } else {
        const adapted = (data || []).map((dn: any) => ({
          id: dn.id,
          number: dn.number,
          purchase_order_number: dn.purchase_orders?.order_number || '',
          vendor_name: dn.purchase_orders?.suppliers?.name || (lang === 'ar' ? 'مورد غير معروف' : 'Unknown Supplier'),
          amount: Number(dn.amount) || 0,
          date: dn.date
        }));
        setDebitNotes(adapted);
      }
    } catch (err) {
      console.error('Debit notes fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchDebitNotes();
    }
  }, [user?.companyId]);

  const handleCreateDebitNote = async () => {
    if (!user?.companyId) return;

    // Get list of purchase invoices
    const { data: purchaseOrders } = await supabase
      .from('purchase_orders')
      .select(`
        id,
        order_number,
        total,
        suppliers (
          name
        )
      `)
      .eq('company_id', user.companyId);

    if (!purchaseOrders || purchaseOrders.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'لا توجد فواتير مشتريات مسجلة لإصدار إشعار مدين.' : 'No purchase bills found to adjust liabilities.',
        'warning'
      );
      return;
    }

    const orderOptions = purchaseOrders.map((po: any) => `<option value="${po.id}">${po.order_number} - ${(po.suppliers as any)?.name ?? ''} (${Number(po.total).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إصدار إشعار مدين جديد' : 'New Debit Note',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'فاتورة المشتريات المرتبطة' : 'Purchase Reference'}</label>
          <select id="swal-po-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${orderOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'قيمة التعديل الدائن للمورد' : 'Debit Amount'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إصدار' : 'Issue',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          poId: (document.getElementById('swal-po-id') as HTMLSelectElement).value,
          amount: parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { poId, amount } = formValues;
      if (!poId || amount <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const dnNumber = `DN-${String(debitNotes.length + 9001)}`;
        
        const { error } = await supabase
          .from('debit_notes')
          .insert({
            company_id: user.companyId,
            number: dnNumber,
            purchase_order_id: poId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            created_by: user.id
          });

        if (error) throw error;

        // Reconcile/reduce outstanding balance in suppliers
        const selectedPo = purchaseOrders.find((po: any) => po.id === poId);
        const supplierName = (selectedPo?.suppliers as any)?.name;
        const { data: dbVendor } = await supabase
          .from('suppliers')
          .select('id, balance')
          .eq('name', supplierName)
          .maybeSingle();

        if (dbVendor) {
          const currentBalance = Number((dbVendor as any).balance) || 0;
          await supabase
            .from('suppliers')
            .update({ balance: Math.max(0, currentBalance - amount) })
            .eq('id', (dbVendor as any).id);
        }

        Swal.fire(
          lang === 'ar' ? 'تم الإصدار!' : 'Success!',
          lang === 'ar' ? `تم تسجيل الإشعار المدين #${dnNumber} وتعديل المستحقات للمورد.` : `Debit note #${dnNumber} recorded.`,
          'success'
        );
        fetchDebitNotes();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = debitNotes.filter(dn =>
    dn.number.toLowerCase().includes(search.toLowerCase()) ||
    dn.purchase_order_number.toLowerCase().includes(search.toLowerCase()) ||
    dn.vendor_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'الإشعارات المدينة للموردين' : 'Debit Notes'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إصدار إشعارات لتسوية مستحقات الموردين وتخفيض مديونية المشتريات الآجلة.' : 'Issue debit notes to adjust vendor invoices and lower corporate payment obligations.'}
          </p>
        </div>
        <button 
          onClick={handleCreateDebitNote}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إصدار إشعار مدين' : 'Issue Debit Note'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم الإشعار، رقم الفاتورة أو المورد...' : 'Search by debit note number, purchase bill reference, supplier...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم الإشعار' : 'Debit Note ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'المورد' : 'Vendor'}</th>
                <th className="p-4">{lang === 'ar' ? 'رقم فاتورة الشراء الأصلية' : 'Purchase Bill Reference'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'قيمة الخصم' : 'Amount Debited'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الإشعارات المدينة...' : 'Loading debit notes...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد إشعارات مدينة مسجلة' : 'No debit notes logged.'}
                  </td>
                </tr>
              ) : (
                filtered.map((dn) => (
                  <tr key={dn.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#{dn.number}</td>
                    <td className="p-4 font-bold text-foreground">{dn.vendor_name}</td>
                    <td className="p-4 font-mono">#{dn.purchase_order_number}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{dn.date}</td>
                    <td className="p-4 font-mono font-bold text-rose-500 font-bold">
                      - {dn.amount.toFixed(2)} SAR
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                        {lang === 'ar' ? 'تمت التسوية' : 'Reconciled'}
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
