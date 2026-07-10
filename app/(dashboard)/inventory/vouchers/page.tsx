'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Plus, 
  ArrowRightLeft, 
  Trash2,
  Warehouse as WhIcon,
  CheckCircle,
  FileText
} from 'lucide-react';

interface Voucher {
  id: string;
  voucher_number: string;
  type: 'In' | 'Out' | 'Transfer';
  warehouse_name: string;
  dest_warehouse_name?: string;
  date: string;
  items_count: number;
  created_by_name?: string;
}

export default function InventoryVouchersPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchVouchers() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('inventory_vouchers')
        .select(`
          id,
          voucher_number,
          type,
          date,
          items,
          warehouse_id,
          dest_warehouse_id,
          warehouses!inventory_vouchers_warehouse_id_fkey (
            name
          ),
          dest_warehouses:warehouses!inventory_vouchers_dest_warehouse_id_fkey (
            name
          ),
          profiles:created_by (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching vouchers:', error);
      } else {
        const adapted = (data || []).map((v: any) => {
          let itemsList = [];
          try {
            itemsList = typeof v.items === 'string' ? JSON.parse(v.items) : (v.items || []);
          } catch(e) {}
          
          return {
            id: v.id,
            voucher_number: v.voucher_number,
            type: v.type,
            warehouse_name: v.warehouses?.name || (lang === 'ar' ? 'مستودع غير معروف' : 'Unknown Warehouse'),
            dest_warehouse_name: v.dest_warehouses?.name || '',
            date: v.date,
            items_count: itemsList.reduce((sum: number, it: any) => sum + (Number(it.qty) || 1), 0),
            created_by_name: v.profiles?.name || ''
          };
        });
        setVouchers(adapted);
      }
    } catch (err) {
      console.error('Vouchers fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchVouchers();
    }
  }, [user?.companyId]);

  const handleCreateVoucher = async () => {
    if (!user?.companyId) return;

    // Get list of warehouses and products
    const { data: warehouses } = await supabase
      .from('warehouses')
      .select('id, name')
      .eq('company_id', user.companyId);

    const { data: products } = await supabase
      .from('products')
      .select('id, name')
      .eq('company_id', user.companyId);

    if (!warehouses || warehouses.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى تسجيل مستودع واحد على الأقل أولاً.' : 'Please register at least one warehouse first.',
        'warning'
      );
      return;
    }

    const whOptions = warehouses.map((w: any) => `<option value="${w.id}">${w.name}</option>`).join('');
    const prodOptions = (products || []).map((p: any) => `<option value="${p.name}">${p.name}</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إصدار إذن مخزني جديد' : 'New Inventory Voucher',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'نوع الإذن' : 'Voucher Type'}</label>
          <select id="swal-type" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="In">${lang === 'ar' ? 'إدخال / توريد مواد' : 'In / Add Stock'}</option>
            <option value="Out">${lang === 'ar' ? 'صرف مواد للعمل' : 'Out / Consume Stock'}</option>
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'المستودع' : 'Warehouse'}</label>
          <select id="swal-wh-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${whOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'البند / المادة' : 'Product / Material'}</label>
          <select id="swal-prod-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${prodOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'الكمية' : 'Quantity'}</label>
          <input id="swal-qty" class="swal2-input" type="number" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Quantity..." min="1" value="1" />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'ترحيل الإذن' : 'Submit',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          type: (document.getElementById('swal-type') as HTMLSelectElement).value,
          warehouseId: (document.getElementById('swal-wh-id') as HTMLSelectElement).value,
          prodName: (document.getElementById('swal-prod-name') as HTMLSelectElement).value,
          qty: parseInt((document.getElementById('swal-qty') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { type, warehouseId, prodName, qty } = formValues;
      if (!warehouseId || !prodName || qty <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        const vNum = `VOU-${String(vouchers.length + 5001)}`;
        
        // 1. Insert Voucher record
        const { error } = await supabase
          .from('inventory_vouchers')
          .insert({
            company_id: user.companyId,
            voucher_number: vNum,
            type: type,
            warehouse_id: warehouseId,
            date: new Date().toISOString().split('T')[0],
            items: [{ name: prodName, qty: qty }],
            created_by: user.id
          });

        if (error) throw error;

        // 2. Adjust products stock levels accordingly (In: increase, Out: decrease)
        const matchProduct = products?.find((p: any) => p.name === prodName);
        if (matchProduct) {
          const { data: dbProd } = await supabase
            .from('products')
            .select('stock')
            .eq('id', matchProduct.id)
            .single();

          const currentStock = dbProd ? Number(dbProd.stock) : 0;
          const nextStock = type === 'In' ? currentStock + qty : Math.max(0, currentStock - qty);

          await supabase
            .from('products')
            .update({ stock: nextStock })
            .eq('id', matchProduct.id);
        }

        Swal.fire(
          lang === 'ar' ? 'مكتمل!' : 'Success!',
          lang === 'ar' ? `تم ترحيل وتعديل رصيد المخازن للإذن #${vNum}.` : `Voucher #${vNum} recorded and stock levels adjusted.`,
          'success'
        );
        fetchVouchers();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = vouchers.filter(v => {
    const term = (search || '').toLowerCase();
    return (
      (v.voucher_number || '').toLowerCase().includes(term) ||
      (v.warehouse_name || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'إدارة الأذون المخزنية' : 'Inventory Vouchers'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إصدار أذون صرف وإدخال للمواد والمنتجات وتعديل كميات المستودعات تلقائياً.' : 'Issue stock receipt/issue vouchers and automatically reconcile warehouse counts.'}
          </p>
        </div>
        <button 
          onClick={handleCreateVoucher}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إصدار إذن مخزني' : 'New Voucher'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم الإذن، اسم المستودع...' : 'Search by voucher number, warehouse name...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم الإذن' : 'Voucher Number'}</th>
                <th className="p-4">{lang === 'ar' ? 'نوع العملية' : 'Transaction Type'}</th>
                <th className="p-4">{lang === 'ar' ? 'المستودع' : 'Warehouse'}</th>
                <th className="p-4">{lang === 'ar' ? 'إجمالي المواد' : 'Total Items'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الأذون المخزنية...' : 'Loading vouchers list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد أذون مسجلة' : 'No inventory vouchers found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#{v.voucher_number}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${v.type === 'In' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                        {v.type === 'In' ? (lang === 'ar' ? 'إدخال / توريد' : 'Receipt / Stock In') : (lang === 'ar' ? 'صرف / سحب' : 'Issue / Stock Out')}
                      </span>
                    </td>
                    <td className="p-4 font-semibold">{v.warehouse_name}</td>
                    <td className="p-4 font-bold">{v.items_count} units</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{v.date}</td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                        {lang === 'ar' ? 'معتمد' : 'Approved'}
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
