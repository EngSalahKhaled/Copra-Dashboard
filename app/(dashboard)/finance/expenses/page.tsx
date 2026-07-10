'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { financeRepository } from '@/repositories/financeRepository';
import Swal from 'sweetalert2';
import { Search, Plus, TrendingDown } from 'lucide-react';

interface Expense {
  id: string;
  amount: number;
  date: string;
  category: string;
  account_name: string;
}

export default function ExpensesPage() {
  const { lang } = useLangStore();
  const { user } = useAuthStore();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');

  // ── Fetch ──────────────────────────────────────────────────────────────────

  async function fetchExpenses() {
    setLoading(true);
    try {
      const data = await financeRepository.getExpenses(user?.companyId);
      const allowed = data.filter(exp => {
        if (!user?.assignedTreasuries) return true;
        return !exp.account_id || user.assignedTreasuries.includes(exp.account_id);
      });
      setExpenses(allowed.map(exp => ({
        id: exp.id,
        amount: exp.amount,
        date: exp.date,
        category: exp.category,
        account_name: exp.account_name
      })));
    } catch (err) {
      console.error('Expenses fetch exception:', err);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Wait for auth rehydration (user might be null on first render)
    const timer = setTimeout(() => {
      fetchExpenses();
    }, 100);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.companyId]);

  // ── Record Expense ─────────────────────────────────────────────────────────

  const [recording, setRecording] = useState(false);

  const handleRecordExpense = async () => {
    if (recording) return;
    const accounts = await financeRepository.getAccounts(user?.companyId);
    // Filter accounts based on user permissions
    const allowedAccounts = (accounts || []).filter((acc: any) => {
      if (!user?.assignedTreasuries) return true;
      return user.assignedTreasuries.includes(acc.id);
    });

    if (!allowedAccounts?.length) {
      Swal.fire(
        lang === 'ar' ? 'غير مصرح!' : 'Unauthorized!',
        lang === 'ar' ? 'ليس لديك صلاحية الوصول لأي خزنة للدفع منها.' : 'You do not have permission to access any treasury for payment.',
        'error'
      );
      return;
    }

    const accountOptions = allowedAccounts
      .map(a => `<option value="${a.id}">${a.name} (${Number(a.balance).toFixed(2)} SAR)</option>`)
      .join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'تسجيل مصروف جديد' : 'Record Expense',
      html: `
        <div style="text-align:start;display:flex;flex-direction:column;gap:10px;">
          <label style="font-size:12px;font-weight:bold;">${lang === 'ar' ? 'الحساب الدائن' : 'Credit Account'}</label>
          <select id="swal-acc-id" class="swal2-input" style="margin:0;width:100%;font-size:14px;">${accountOptions}</select>
          <label style="font-size:12px;font-weight:bold;margin-top:10px;">${lang === 'ar' ? 'بند المصروف' : 'Category'}</label>
          <input id="swal-category" class="swal2-input" style="margin:0;width:100%;font-size:14px;" placeholder="${lang === 'ar' ? 'مثال: إيجار، كهرباء...' : 'e.g. Rent, Electricity...'}" />
          <label style="font-size:12px;font-weight:bold;margin-top:10px;">${lang === 'ar' ? 'المبلغ' : 'Amount'}</label>
          <input id="swal-amount" class="swal2-input" type="number" step="0.01" style="margin:0;width:100%;font-size:14px;" placeholder="SAR" />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'تسجيل' : 'Record',
      cancelButtonText:  lang === 'ar' ? 'إلغاء'  : 'Cancel',
      preConfirm: () => ({
        accountId: (document.getElementById('swal-acc-id') as HTMLSelectElement).value,
        category:  (document.getElementById('swal-category') as HTMLInputElement).value.trim(),
        amount:    parseFloat((document.getElementById('swal-amount') as HTMLInputElement).value) || 0,
      }),
    });

    if (formValues && formValues.category && formValues.amount > 0) {
      const { accountId, category, amount } = formValues;
      const acct = allowedAccounts.find(a => a.id === accountId);
      
      if (acct && Number(acct.balance) < amount) {
        Swal.fire(
          lang === 'ar' ? 'رصيد غير كافٍ!' : 'Insufficient Balance!',
          lang === 'ar' 
            ? `رصيد الخزينة الحالي (${Number(acct.balance).toFixed(2)} SAR) غير كافٍ لتغطية قيمة المصروف.` 
            : `The current treasury balance is insufficient to process this expense.`,
          'error'
        );
        return;
      }

      setRecording(true);
      try {
        // Save expense
        await financeRepository.createExpense({
          company_id: user?.companyId || 'mock-company-001',
          account_id: accountId,
          account_name: acct?.name ?? (lang === 'ar' ? 'خزينة عامة' : 'General'),
          amount,
          currency: 'SAR',
          category,
          date: new Date().toISOString().split('T')[0],
          notes: '',
          created_by: user?.id || 'mock-user-001'
        });

        // Deduct balance
        if (acct) {
          await financeRepository.updateAccount(accountId, {
            balance: Number(acct.balance) - amount
          });
        }

        Swal.fire(lang === 'ar' ? 'تم!' : 'Done!',
          lang === 'ar' ? 'تم تسجيل المصروف بنجاح.' : 'Expense recorded successfully.', 'success');
        
        fetchExpenses();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      } finally {
        setRecording(false);
      }
    }
  };

  // ── UI ─────────────────────────────────────────────────────────────────────

  const filtered = expenses.filter(exp =>
    exp.category.toLowerCase().includes(search.toLowerCase()) ||
    exp.account_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalAmount = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سندات المصروفات التشغيلية' : 'Manage Expenses'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل وتصنيف المصروفات النثرية والتشغيلية.' : 'Record and categorize operational expenses.'}
          </p>
        </div>
        <button
          onClick={handleRecordExpense}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل مصروف' : 'Record Expense'}</span>
        </button>
      </div>

      {/* Summary card */}
      {!loading && filtered.length > 0 && (
        <div className="bg-rose-500/5 border border-rose-500/20 rounded-lg p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-sidebar-foreground font-bold">
              {lang === 'ar' ? 'إجمالي المصروفات المعروضة' : 'Total Shown Expenses'}
            </p>
            <p className="font-mono font-extrabold text-rose-500 text-lg">
              {totalAmount.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} SAR
            </p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'ابحث ببند المصروف أو الحساب...' : 'Search by category or account...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? '#' : '#'}</th>
                <th className="p-4">{lang === 'ar' ? 'بند المصروف' : 'Category'}</th>
                <th className="p-4">{lang === 'ar' ? 'الحساب المخصوم' : 'Account Debited'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل المصاريف...' : 'Loading expenses...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد مصاريف مسجلة.' : 'No expenses recorded.'}
                  </td>
                </tr>
              ) : (
                filtered.map((exp, idx) => (
                  <tr key={exp.id} className="border-b border-border/50 hover:bg-background/30 transition-colors">
                    <td className="p-4 font-mono text-sidebar-foreground text-xs">{idx + 1}</td>
                    <td className="p-4 font-bold text-foreground">{exp.category}</td>
                    <td className="p-4 font-semibold text-sidebar-foreground">{exp.account_name}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{exp.date}</td>
                    <td className="p-4 font-mono font-bold text-rose-500">
                      {exp.amount.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} SAR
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
