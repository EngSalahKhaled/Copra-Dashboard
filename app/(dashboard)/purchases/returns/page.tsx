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

interface PurchaseReturn {
  id: string;
  number: string;
  purchase_order_number: string;
  vendor_name: string;
  total: number;
  date: string;
}

export default function PurchaseReturnsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [returns, setReturns] = useState<PurchaseReturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchReturns() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('purchase_returns')
        .select(`
          id,
          number,
          total,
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
        console.error('Error fetching purchase returns:', error);
      } else {
        const adapted = (data || []).map((pr: any) => ({
          id: pr.id,
          number: pr.number,
          purchase_order_number: pr.purchase_orders?.order_number || '',
          vendor_name: pr.purchase_orders?.suppliers?.name || (lang === 'ar' ? 'مورد غير معروف' : 'Unknown Supplier'),
          total: Number(pr.total) || 0,
          date: pr.date
        }));
        setReturns(adapted);
      }
    } catch (err) {
      console.error('Purchase returns fetch exception:', err);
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

    // Get list of purchase invoices (purchase_orders)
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
        lang === 'ar' ? 'لا توجد فواتير مبيعات واردة لعمل مرتجع.' : 'No purchase bills registered to credit returns.',
        'warning'
      );
      return;
    }

    const orderOptions = purchaseOrders.map((po: any) => `<option value="${po.id}">${po.order_number} - ${(po.suppliers as any)?.name ?? ''} (${Number(po.total).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إثبات مرتجع مشتريات' : 'Record Purchase Return',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'فاتورة الشراء الأصلية' : 'Purchase Reference'}</label>
          <select id="swal-po-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${orderOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'قيمة المواد المرتجعة' : 'Return Value'}</label>
          <input id="swal-total" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Refund Value (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إثبات' : 'Record',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          poId: (document.getElementById('swal-po-id') as HTMLSelectElement).value,
          total: parseFloat((document.getElementById('swal-total') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { poId, total } = formValues;
      if (!poId || total <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const prNumber = `PORET-${String(returns.length + 8001)}`;
        
        // 1. Insert Return record
        const { error } = await supabase
          .from('purchase_returns')
          .insert({
            company_id: user.companyId,
            number: prNumber,
            purchase_order_id: poId,
            total: total,
            date: new Date().toISOString().split('T')[0],
            created_by: user.id
          });

        if (error) throw error;

        // 2. Adjust supplier balance outstanding debt downwards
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
            .update({ balance: Math.max(0, currentBalance - total) })
            .eq('id', (dbVendor as any).id);
        }

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? `تم تسجيل مرتجع المشتريات #${prNumber} وتعديل رصيد المورد.` : `Purchase return #${prNumber} logged.`,
          'success'
        );
        fetchReturns();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = returns.filter(pr =>
    pr.number.toLowerCase().includes(search.toLowerCase()) ||
    pr.purchase_order_number.toLowerCase().includes(search.toLowerCase()) ||
    pr.vendor_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'مرتجع المشتريات والمواد' : 'Purchase Returns'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل مرتجعات المواد والمخزون التالف للموردين وتعديل أرصدتهم المستحقة.' : 'Track inventory items returned to vendors for defective credit or refunds.'}
          </p>
        </div>
        <button 
          onClick={handleCreateReturn}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إثبات مرتجع' : 'Record Return'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم المرتجع، المورد...' : 'Search by return ID, supplier...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم الإرجاع' : 'Return ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'المورد' : 'Vendor'}</th>
                <th className="p-4">{lang === 'ar' ? 'رقم الفاتورة الأصلية' : 'Purchase Bill Reference'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'القيمة المرتجعة' : 'Refund Balance'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل المرتجعات...' : 'Loading returns catalogue...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد مرتجعات مشتريات مسجلة' : 'No purchase returns found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((pr) => (
                  <tr key={pr.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#{pr.number}</td>
                    <td className="p-4 font-bold text-foreground">{pr.vendor_name}</td>
                    <td className="p-4 font-mono">#{pr.purchase_order_number}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{pr.date}</td>
                    <td className="p-4 font-mono font-bold text-rose-500">
                      - {pr.total.toFixed(2)} SAR
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500">
                        {lang === 'ar' ? 'مكتمل' : 'Completed'}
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
