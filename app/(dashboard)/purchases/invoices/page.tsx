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
  Printer, 
  ShoppingBag
} from 'lucide-react';

interface PurchaseInvoice {
  id: string;
  order_number: string;
  vendor_name: string;
  date: string;
  total: number;
  status: 'Pending' | 'Received' | 'Cancelled';
  items: any[] | string;
}

export default function PurchaseInvoicesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  async function fetchPurchases() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      let query = supabase
        .from('purchase_orders')
        .select(`
          id,
          order_number,
          date,
          total,
          status,
          items,
          suppliers (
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
        console.error('Error fetching purchases:', error);
      } else {
        const adapted = (data || []).map((po: any) => ({
          id: po.id,
          order_number: po.order_number,
          vendor_name: po.suppliers?.name || (lang === 'ar' ? 'مورد' : 'Supplier'),
          date: po.date,
          total: Number(po.total) || 0,
          status: po.status,
          items: po.items
        }));
        setPurchases(adapted);
      }
    } catch (err) {
      console.error('Purchases fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchPurchases();
    }
  }, [user?.companyId, statusFilter]);

  const handleRecordPurchase = async () => {
    if (!user?.companyId) return;

    // Get list of vendors
    const { data: vendors } = await supabase
      .from('suppliers')
      .select('id, name')
      .eq('company_id', user.companyId);

    if (!vendors || vendors.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى تسجيل مورد واحد على الأقل أولاً.' : 'Please register at least one vendor first.',
        'warning'
      );
      return;
    }

    const vendorOptions = (vendors || []).map((v: any) => `<option value="${v.id}">${v.name || (lang === 'ar' ? 'مورد' : 'Supplier')}</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'سجل فاتورة شراء جديدة' : 'Record Purchase Invoice',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر المورد' : 'Select Vendor'}</label>
          <select id="swal-vendor-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${vendorOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'اسم البند / المادة المشتراة' : 'Item Description'}</label>
          <input id="swal-item-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. 3M Crystalline film rolls..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'إجمالي قيمة الفاتورة' : 'Total Amount'}</label>
          <input id="swal-total" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Total Value (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'تسجيل' : 'Record',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          vendorId: (document.getElementById('swal-vendor-id') as HTMLSelectElement).value,
          itemName: (document.getElementById('swal-item-name') as HTMLInputElement).value.trim(),
          total: parseFloat((document.getElementById('swal-total') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { vendorId, itemName, total } = formValues;
      if (!vendorId || !itemName || total <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى تعبئة الحقول بشكل صحيح.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const poNum = `PO-${String(purchases.length + 7001)}`;
        
        // 1. Insert Purchase Order
        const { error } = await supabase
          .from('purchase_orders')
          .insert({
            company_id: user.companyId,
            order_number: poNum,
            supplier_id: vendorId,
            date: new Date().toISOString().split('T')[0],
            total: total,
            status: 'Received',
            items: [{ name: itemName, price: total, qty: 1 }],
            created_by: user.id
          });

        if (error) throw error;

        // 2. Adjust supplier balance outstanding debt
        const { data: dbVendor } = await supabase
          .from('suppliers')
          .select('balance')
          .eq('id', vendorId)
          .single();

        const currentBalance = dbVendor ? Number(dbVendor.balance) : 0;
        await supabase
          .from('suppliers')
          .update({ balance: currentBalance + total })
          .eq('id', vendorId);

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? `تم تسجيل فاتورة الشراء #${poNum} بنجاح.` : `Purchase invoice #${poNum} recorded.`,
          'success'
        );
        fetchPurchases();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = (purchases || []).filter(po => {
    const term = (search || '').toLowerCase();
    return (
      (po.order_number || '').toLowerCase().includes(term) ||
      (po.vendor_name || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'فواتير المشتريات' : 'Purchase Invoices'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'عرض فواتير المشتريات والمواد الواردة وتسجيل مستحقات الموردين.' : 'View purchases bills, supplier receipts, and log outstanding trade debts.'}
          </p>
        </div>
        <button 
          onClick={handleRecordPurchase}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل فاتورة شراء' : 'New Purchase Invoice'}</span>
        </button>
      </div>

      {/* Searching and Filters */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center relative flex-1 min-w-[280px]">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم الفاتورة، اسم المورد...' : 'Search by bill number, supplier name...'} 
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
            <option value="Received">{lang === 'ar' ? 'مستلمة' : 'Received'}</option>
            <option value="Pending">{lang === 'ar' ? 'قيد الانتظار' : 'Pending'}</option>
            <option value="Cancelled">{lang === 'ar' ? 'ملغاة' : 'Cancelled'}</option>
          </select>
        </div>
      </div>

      {/* Invoices Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'رقم الفاتورة' : 'Purchase ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'المورد' : 'Vendor'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'الإجمالي الفرعي' : 'Amount'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة المشتريات...' : 'Loading purchases catalogue...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد فواتير شراء مسجلة' : 'No purchase invoices logged.'}
                  </td>
                </tr>
              ) : (
                filtered.map((po) => {
                  let badgeClass = 'bg-slate-500/10 text-slate-500';
                  if (po.status === 'Received') badgeClass = 'bg-emerald-500/10 text-emerald-500';
                  else if (po.status === 'Pending') badgeClass = 'bg-amber-500/10 text-amber-500';
                  else if (po.status === 'Cancelled') badgeClass = 'bg-rose-500/10 text-rose-500';

                  const supplierName = po.vendor_name || (lang === 'ar' ? 'مورد' : 'Supplier');
                  const avatarText = supplierName.split(' ').filter(Boolean).map(w => w[0] || '').join('').substring(0, 2).toUpperCase();

                  return (
                    <tr key={po.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                      <td className="p-4 font-mono font-bold text-foreground">#{po.order_number}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {avatarText}
                          </div>
                          <span className="font-bold text-foreground">{po.vendor_name || (lang === 'ar' ? 'مورد' : 'Supplier')}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sidebar-foreground font-semibold">{po.date}</td>
                      <td className="p-4 font-mono font-bold text-primary">
                        {po.total.toFixed(2)} SAR
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeClass}`}>
                          {po.status}
                        </span>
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
