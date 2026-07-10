'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Plus, 
  DollarSign,
  CreditCard,
  Layers
} from 'lucide-react';

interface Payment {
  id: string;
  customer_name?: string;
  invoice_id?: string;
  amount: number;
  date: string;
  method: 'Cash' | 'Card' | 'BankTransfer';
  notes?: string;
}

export default function ClientPaymentsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchPayments() {
    if (!user?.companyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {

      const { data, error } = await supabase
        .from('payments')
        .select(`
          id,
          invoice_id,
          amount,
          date,
          method,
          notes,
          customers (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching payments:', error);
      } else {
        const adapted = (data || [])
          .filter((pay: any) => {
            if (!user?.assignedTreasuries) return true;
            return !pay.account_id || user.assignedTreasuries.includes(pay.account_id);
          })
          .map((pay: any) => ({
            id: pay.id,
            invoice_id: pay.invoice_id,
            amount: Number(pay.amount) || 0,
            date: pay.date,
            method: pay.method,
            notes: pay.notes || '',
            customer_name: pay.customers?.name || (lang === 'ar' ? 'عميل غير معروف' : 'Unknown Client')
          }));
        setPayments(adapted);
      }
    } catch (err) {
      console.error('Payments fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  const [recording, setRecording] = useState(false);

  useEffect(() => {
    if (user?.companyId) {
      fetchPayments();
    }
  }, [user?.companyId]);

  const handleRecordPayment = async () => {
    if (!user?.companyId || recording) return;

    // Get list of unpaid/partially paid invoices
    const { data: invoices } = await supabase
      .from('invoices')
      .select('id, client, total')
      .eq('company_id', user.companyId)
      .neq('status', 'Paid');

    if (!invoices || invoices.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'لا توجد فواتير مستحقة الدفع حالياً.' : 'No unpaid invoices found currently.',
        'warning'
      );
      return;
    }

    // Get list of active financial accounts (treasuries)
    const { data: accounts } = await supabase
      .from('accounts')
      .select('id, name, balance')
      .eq('company_id', user.companyId);

    // Filter accounts based on user permissions
    const allowedAccounts = (accounts || []).filter((acc: any) => {
      if (!user?.assignedTreasuries) return true;
      return user.assignedTreasuries.includes(acc.id);
    });

    if (allowedAccounts.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'خطأ!' : 'Error',
        lang === 'ar' ? 'ليس لديك صلاحية الوصول لأي خزائن مالية لإيداع السداد.' : 'You do not have permission to access any treasuries for payment deposit.',
        'error'
      );
      return;
    }

    const invoiceOptions = invoices.map((i: any) => `<option value="${i.id}">${i.id} - ${i.client} (${Number(i.total).toFixed(2)} SAR)</option>`).join('');
    const accountOptions = allowedAccounts.map((a: any) => `<option value="${a.id}">${a.name} (${Number(a.balance).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'تسجيل دفعة عميل' : 'Record Client Payment',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'الفاتورة المستحقة' : 'Invoice Reference'}</label>
          <select id="swal-inv-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${invoiceOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'الخزينة / الحساب المودع فيه (المدين)' : 'Deposit Treasury (Debit Account)'}</label>
          <select id="swal-acc-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${accountOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'طريقة السداد' : 'Payment Method'}</label>
          <select id="swal-method" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="Cash">${lang === 'ar' ? 'كاش / نقدي' : 'Cash'}</option>
            <option value="Card">${lang === 'ar' ? 'شبكة / مدى' : 'Card'}</option>
            <option value="BankTransfer">${lang === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</option>
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'قيمة المبلغ المدفوع' : 'Amount Paid'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'تسجيل' : 'Record',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          invoiceId: (document.getElementById('swal-inv-id') as HTMLSelectElement).value,
          accountId: (document.getElementById('swal-acc-id') as HTMLSelectElement).value,
          method: (document.getElementById('swal-method') as HTMLSelectElement).value,
          amount: parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { invoiceId, accountId, method, amount } = formValues;
      if (!invoiceId || !accountId || amount <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      setRecording(true);
      try {
        const selectedInv = invoices.find((i: any) => i.id === invoiceId);
        
        // Find customer_id of the invoice
        const { data: fullInv } = await supabase
          .from('invoices')
          .select('customer_id')
          .eq('id', invoiceId)
          .single();

        // 1. Create payment record
        const { error } = await supabase
          .from('payments')
          .insert({
            company_id: user.companyId,
            customer_id: fullInv?.customer_id || null,
            invoice_id: invoiceId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            method: method,
            account_id: accountId,
            created_by: user.id
          });

        if (error) throw error;

        // 2. Automatically update the invoice status to Paid
        await supabase
          .from('invoices')
          .update({ status: 'Paid' })
          .eq('id', invoiceId);

        // 3. Decrease customer balance
        if (fullInv?.customer_id) {
          const { data: cust } = await supabase
            .from('customers')
            .select('balance')
            .eq('id', fullInv.customer_id)
            .single();
          if (cust) {
            const currentCustBal = Number(cust.balance) || 0;
            await supabase
              .from('customers')
              .update({ balance: Math.max(0, currentCustBal - amount) })
              .eq('id', fullInv.customer_id);
          }
        }

        // 4. Increase treasury balance
        const matchAcc = allowedAccounts.find((a: any) => a.id === accountId);
        if (matchAcc) {
          const currentBal = Number(matchAcc.balance) || 0;
          await supabase
            .from('accounts')
            .update({ balance: currentBal + amount })
            .eq('id', accountId);
        }

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? `تم تسجيل سند السداد وتحديث رصيد الخزينة والعميل.` : `Payment recorded. Customer balance decremented and treasury credited.`,
          'success'
        );
        fetchPayments();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      } finally {
        setRecording(false);
      }
    }
  };

  const filtered = payments.filter(pay =>
    (pay.customer_name && pay.customer_name.toLowerCase().includes(search.toLowerCase())) ||
    (pay.invoice_id && pay.invoice_id.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سندات قبض مبيعات العملاء' : 'Client Payments'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'سجل السداد التاريخي للعملاء، وتأكيد استلام الدفعات النقدية والشبكة.' : 'Historic ledger of customer payments, receipts verification, and deposit records.'}
          </p>
        </div>
        <button 
          onClick={handleRecordPayment}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل دفعة عميل' : 'Record Payment'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم العميل أو رقم الفاتورة...' : 'Search by customer or invoice reference...'} 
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
                <th className="p-4">{lang === 'ar' ? 'معرف السند' : 'Receipt ID'}</th>
                <th className="p-4">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="p-4">{lang === 'ar' ? 'الفاتورة المرتبطة' : 'Invoiced Reference'}</th>
                <th className="p-4">{lang === 'ar' ? 'طريقة الدفع' : 'Method'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Payment Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'القيمة المدفوعة' : 'Amount Paid'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل الدفعات المسددة...' : 'Loading payments list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد سندات قبض مسجلة' : 'No payments received.'}
                  </td>
                </tr>
              ) : (
                filtered.map((pay, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#TX-{10000 + idx}</td>
                    <td className="p-4 font-bold text-foreground">{pay.customer_name}</td>
                    <td className="p-4 font-mono">#{pay.invoice_id || '-'}</td>
                    <td className="p-4 font-semibold">{pay.method}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{pay.date}</td>
                    <td className="p-4 font-mono font-bold text-emerald-500">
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
