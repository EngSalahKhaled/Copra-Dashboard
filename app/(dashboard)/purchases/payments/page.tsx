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

interface VendorPayment {
  id: string;
  vendor_name: string;
  purchase_order_number?: string;
  amount: number;
  date: string;
  method: 'Cash' | 'Card' | 'BankTransfer';
}

export default function VendorPaymentsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [payments, setPayments] = useState<VendorPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchPayments() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('supplier_payments')
        .select(`
          id,
          amount,
          date,
          method,
          suppliers (
            name
          ),
          purchase_orders (
            order_number
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching vendor payments:', error);
      } else {
        const adapted = (data || []).map((vp: any) => ({
          id: vp.id,
          vendor_name: vp.suppliers?.name || (lang === 'ar' ? 'مورد غير معروف' : 'Unknown Supplier'),
          purchase_order_number: vp.purchase_orders?.order_number || '',
          amount: Number(vp.amount) || 0,
          date: vp.date,
          method: vp.method
        }));
        setPayments(adapted);
      }
    } catch (err) {
      console.error('Payments fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchPayments();
    }
  }, [user?.companyId]);

  const handleRecordPayment = async () => {
    if (!user?.companyId) return;

    // Get list of vendors with balances > 0
    const { data: vendors } = await supabase
      .from('suppliers')
      .select('id, name, balance')
      .eq('company_id', user.companyId);

    if (!vendors || vendors.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى إضافة مورد أولاً.' : 'Please add a supplier first.',
        'warning'
      );
      return;
    }

    const vendorOptions = vendors.map((v: any) => `<option value="${v.id}">${v.name} (${Number(v.balance).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'سداد مستحقات المورد' : 'Record Supplier Payment',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر المورد' : 'Select Vendor'}</label>
          <select id="swal-vendor-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${vendorOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'طريقة السداد' : 'Payment Method'}</label>
          <select id="swal-method" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="Cash">${lang === 'ar' ? 'نقدي / كاش' : 'Cash'}</option>
            <option value="Card">${lang === 'ar' ? 'مدى / بطاقة' : 'Card'}</option>
            <option value="BankTransfer">${lang === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</option>
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'مبلغ السداد المدفوع' : 'Amount Paid'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'سجل السداد' : 'Submit',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          vendorId: (document.getElementById('swal-vendor-id') as HTMLSelectElement).value,
          method: (document.getElementById('swal-method') as HTMLSelectElement).value,
          amount: parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { vendorId, method, amount } = formValues;
      if (!vendorId || amount <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        // 1. Save payment record
        const { error } = await supabase
          .from('supplier_payments')
          .insert({
            company_id: user.companyId,
            supplier_id: vendorId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            method: method,
            created_by: user.id
          });

        if (error) throw error;

        // 2. Adjust supplier balance outstanding debt downwards
        const { data: dbVendor } = await supabase
          .from('suppliers')
          .select('balance')
          .eq('id', vendorId)
          .single();

        const currentBalance = dbVendor ? Number(dbVendor.balance) : 0;
        await supabase
          .from('suppliers')
          .update({ balance: Math.max(0, currentBalance - amount) })
          .eq('id', vendorId);

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? `تم تسجيل سند الصرف بقيمة ${amount} وتعديل رصيد المورد.` : `Payment registered and vendor balance settled.`,
          'success'
        );
        fetchPayments();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = payments.filter(pay =>
    pay.vendor_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سندات صرف مدفوعات الموردين' : 'Supplier Payments'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'سجل السداد التاريخي للذمم الدائنة والمبالغ المدفوعة نقداً أو تحويلات بنكية للموردين.' : 'Historic ledger of payout slips, cash out flows, and bank transfers to suppliers.'}
          </p>
        </div>
        <button 
          onClick={handleRecordPayment}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'سداد مستحقات' : 'Record Payout'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم المورد...' : 'Search by vendor name...'} 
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
                <th className="p-4">{lang === 'ar' ? 'معرف السند' : 'Payment ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'المورد' : 'Vendor'}</th>
                <th className="p-4">{lang === 'ar' ? 'طريقة السداد' : 'Method'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Payment Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'المبلغ المدفوع' : 'Amount Paid'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الدفعات المسددة...' : 'Loading payouts list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد دفعات مسجلة للموردين' : 'No payout slips found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((pay, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#VP-{9900 + idx}</td>
                    <td className="p-4 font-bold text-foreground">{pay.vendor_name}</td>
                    <td className="p-4 font-semibold">{pay.method}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{pay.date}</td>
                    <td className="p-4 font-mono font-bold text-emerald-500 font-bold">
                      {pay.amount.toFixed(2)} SAR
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
