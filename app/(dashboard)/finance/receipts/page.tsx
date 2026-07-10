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
  TrendingUp
} from 'lucide-react';

interface Revenue {
  id: string;
  amount: number;
  date: string;
  category: string;
  account_name: string;
}

export default function ReceiptsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [revenues, setRevenues] = useState<Revenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchRevenues() {
    if (!user?.companyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {

      const { data, error } = await supabase
        .from('revenues')
        .select(`
          id,
          amount,
          date,
          category,
          accounts (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching revenues:', error);
      } else {
        const adapted = (data || [])
          .filter((rev: any) => {
            if (!user?.assignedTreasuries) return true;
            return !rev.account_id || user.assignedTreasuries.includes(rev.account_id);
          })
          .map((rev: any) => ({
            id: rev.id,
            amount: Number(rev.amount) || 0,
            date: rev.date || '',
            category: rev.category || rev.description || (lang === 'ar' ? 'سند قبض عام' : 'General Receipt'),
            account_name: rev.accounts?.name || (lang === 'ar' ? 'خزينة عامة' : 'General safe')
          }));
        setRevenues(adapted);
      }
    } catch (err) {
      console.error('Revenues fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchRevenues();
    }
  }, [user?.companyId]);

  const handleRecordReceipt = async () => {
    if (!user?.companyId) return;

    // Get list of active asset accounts (safes & checking accounts)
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
        lang === 'ar' ? 'غير مصرح!' : 'Unauthorized!',
        lang === 'ar' ? 'ليس لديك صلاحية الوصول لأي خزينة للإيداع.' : 'You do not have permission to access any treasury for deposit.',
        'error'
      );
      return;
    }

    const accountOptions = allowedAccounts.map((a: any) => `<option value="${a.id}">${a.name} (${Number(a.balance).toFixed(2)} SAR)</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'تسجيل سند قبض جديد' : 'Record New Receipt',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'الحساب المودع فيه (المدين)' : 'Debit Account (Deposit To)'}</label>
          <select id="swal-acc-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${accountOptions}
          </select>
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'بند المقبوضات / الإيراد' : 'Revenue Category'}</label>
          <input id="swal-category" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Consulting, Sales, Rent..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'قيمة المبلغ' : 'Amount'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Amount (SAR)..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'تسجيل' : 'Record',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          accountId: (document.getElementById('swal-acc-id') as HTMLSelectElement).value,
          category: (document.getElementById('swal-category') as HTMLInputElement).value.trim(),
          amount: parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { accountId, category, amount } = formValues;
      if (!accountId || !category || amount <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please enter valid values.', 'error');
        return;
      }

      try {
        // 1. Save revenue entry
        const { error } = await supabase
          .from('revenues')
          .insert({
            company_id: user.companyId,
            amount: amount,
            date: new Date().toISOString().split('T')[0],
            category: category,
            account_id: accountId,
            created_by: user.id
          });

        if (error) throw error;

        // 2. Increase balance in bank account/safe
        const matchAcc = accounts.find((a: any) => a.id === accountId);
        if (matchAcc) {
          const currentBalance = Number(matchAcc.balance) || 0;
          await supabase
            .from('accounts')
            .update({ balance: currentBalance + amount })
            .eq('id', accountId);
        }

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? `تم تسجيل سند القبض بقيمة ${amount} وإيداعه بالحساب.` : `Receipt voucher recorded and account credited.`,
          'success'
        );
        fetchRevenues();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const filtered = revenues.filter(rev =>
    (rev.category || '').toLowerCase().includes(search.toLowerCase()) ||
    (rev.account_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سندات القبض ومقبوضات الإيرادات' : 'Manage Receipt Vouchers'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل إيرادات الخدمات والمبيعات المباشرة وإيداع المقبوضات بالحسابات والسنادق البنكية.' : 'Record external service revenue, customer retainers, and direct deposits into safes.'}
          </p>
        </div>
        <button 
          onClick={handleRecordReceipt}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل سند قبض' : 'Record Receipt'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث ببند القبض، اسم الحساب...' : 'Search by category, account name...'} 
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
                <th className="p-4">{lang === 'ar' ? 'بند المقبوضات' : 'Category'}</th>
                <th className="p-4">{lang === 'ar' ? 'حساب الإيداع' : 'Deposit Account'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة السندات...' : 'Loading receipt vouchers...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد سندات قبض مسجلة' : 'No receipt vouchers recorded.'}
                  </td>
                </tr>
              ) : (
                filtered.map((rev, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">#RC-{7000 + idx}</td>
                    <td className="p-4 font-bold text-foreground">{rev.category}</td>
                    <td className="p-4 font-semibold">{rev.account_name}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{rev.date}</td>
                    <td className="p-4 font-mono font-bold text-emerald-500">
                      +{rev.amount.toFixed(2)} SAR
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
