'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Plus, 
  Trash2, 
  Check, 
  ArrowLeft,
  BookOpen
} from 'lucide-react';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  balance: number;
}

interface JournalLineInput {
  accountId: string;
  debit: number;
  credit: number;
}

export default function NewJournalEntryPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const supabase = db;

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [entryNumber, setEntryNumber] = useState('');
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState<JournalLineInput[]>([
    { accountId: '', debit: 0, credit: 0 },
    { accountId: '', debit: 0, credit: 0 }
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Generate sequence number
  useEffect(() => {
    const timestamp = Date.now().toString().slice(-6);
    setEntryNumber(`JV-${timestamp}`);
  }, []);

  // Fetch accounts list
  useEffect(() => {
    async function fetchAccounts() {
      if (!user?.companyId) return;
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('company_id', user.companyId)
        .order('code', { ascending: true });

      if (!error && data) {
        setAccounts(data);
      }
    }
    fetchAccounts();
  }, [user?.companyId]);

  const addLine = () => {
    setLines([...lines, { accountId: '', debit: 0, credit: 0 }]);
  };

  const removeLine = (idx: number) => {
    if (lines.length <= 2) {
      Swal.fire(lang === 'ar' ? 'تنبيه!' : 'Warning', lang === 'ar' ? 'يجب أن يحتوي القيد المزدوج على سطرين على الأقل.' : 'Double entry must consist of at least two lines.', 'warning');
      return;
    }
    setLines(lines.filter((_, i) => i !== idx));
  };

  const updateLine = (idx: number, field: keyof JournalLineInput, value: any) => {
    const newLines = [...lines];
    if (field === 'accountId') {
      newLines[idx].accountId = value;
    } else {
      const numVal = parseFloat(value) || 0;
      newLines[idx][field] = numVal;
      // Zero-out opposite column to maintain strict standard double entry input per row
      if (field === 'debit' && numVal > 0) {
        newLines[idx].credit = 0;
      } else if (field === 'credit' && numVal > 0) {
        newLines[idx].debit = 0;
      }
    }
    setLines(newLines);
  };

  // Calculations
  const totalDebits = lines.reduce((acc, curr) => acc + curr.debit, 0);
  const totalCredits = lines.reduce((acc, curr) => acc + curr.credit, 0);
  const difference = Math.abs(totalDebits - totalCredits);
  const isBalanced = totalDebits === totalCredits && totalDebits > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.companyId) return;

    if (!isBalanced) {
      Swal.fire(lang === 'ar' ? 'القيد غير متوازن!' : 'Entry Out of Balance', lang === 'ar' ? 'يجب توازن مجموع المدين والدائن.' : 'The total debit amount must equal total credit amount.', 'error');
      return;
    }

    // Verify all lines have accounts selected
    if (lines.some(l => !l.accountId)) {
      Swal.fire(lang === 'ar' ? 'بيانات ناقصة!' : 'Incomplete Data', lang === 'ar' ? 'يرجى تحديد حساب مالي لكل سطر من سطور القيد.' : 'Please select an account for all lines.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Insert parent journal entry
      const { data: entry, error: entryErr } = await supabase
        .from('journal_entries')
        .insert({
          company_id: user.companyId,
          entry_number: entryNumber,
          date: date,
          description: description,
          created_by: user.id
        })
        .select()
        .single();

      if (entryErr) throw entryErr;

      // 2. Insert lines and update corresponding accounts balances
      for (const line of lines) {
        const { error: lineErr } = await supabase
          .from('journal_lines')
          .insert({
            company_id: user.companyId,
            entry_id: entry.id,
            account_id: line.accountId,
            debit: line.debit,
            credit: line.credit,
            created_by: user.id
          });

        if (lineErr) throw lineErr;

        // Fetch corresponding account to adjust its balance based on standard accounting rules
        const matchAcc = accounts.find(a => a.id === line.accountId);
        if (matchAcc) {
          let balanceChange = 0;
          const currentBal = Number(matchAcc.balance) || 0;

          // Assets & Expenses increase with debit, decrease with credit
          if (matchAcc.type === 'Asset' || matchAcc.type === 'Expense') {
            balanceChange = line.debit - line.credit;
          } 
          // Liabilities, Equity & Revenues increase with credit, decrease with debit
          else {
            balanceChange = line.credit - line.debit;
          }

          const { error: updateAccErr } = await supabase
            .from('accounts')
            .update({ balance: currentBal + balanceChange })
            .eq('id', line.accountId);

          if (updateAccErr) throw updateAccErr;
        }
      }

      Swal.fire({
        title: lang === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved successfully!',
        text: lang === 'ar' ? 'تم ترحيل قيد اليومية وتحديث حسابات الأستاذ العام.' : 'Journal entry posted and ledger accounts balanced.',
        icon: 'success',
        confirmButtonColor: '#2563eb'
      });

      router.push('/accounting/journal-entries');

    } catch (err: any) {
      console.error(err);
      Swal.fire('Error', err.message || 'Failed to post entry', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none text-start">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push('/accounting/journal-entries')}
            className="p-2 hover:bg-card border border-border rounded transition-all cursor-pointer text-sidebar-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex flex-col">
            <h1 className="font-display font-extrabold text-2xl text-foreground">
              {lang === 'ar' ? 'إضافة قيد يومية جديد' : 'Record Journal Entry'}
            </h1>
            <p className="text-xs text-sidebar-foreground">
              {lang === 'ar' ? 'إدخال قيد محاسبي مزدوج يدوي لترحيل الأرصدة.' : 'Create general ledger adjustments using double-entry lines.'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col gap-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">
                {lang === 'ar' ? 'رقم القيد' : 'Entry Reference'}
              </label>
              <input 
                type="text" 
                value={entryNumber}
                onChange={(e) => setEntryNumber(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none font-mono"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">
                {lang === 'ar' ? 'تاريخ الاستحقاق' : 'Posting Date'}
              </label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">
                {lang === 'ar' ? 'البيان المحاسبي' : 'General Description'}
              </label>
              <input 
                type="text" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none"
                placeholder={lang === 'ar' ? 'تسوية أرصدة البنوك، إثبات عجز...' : 'e.g. Month-end adjustments...'}
              />
            </div>
          </div>

          {/* Journal Entries Lines Table */}
          <div className="border border-border rounded overflow-hidden mt-4">
            <table className="w-full text-start text-sm border-collapse">
              <thead>
                <tr className="bg-background/80 font-bold border-b border-border text-sidebar-foreground">
                  <th className="p-3 w-7/12">{lang === 'ar' ? 'الحساب' : 'Account'}</th>
                  <th className="p-3 w-2/12 text-right">{lang === 'ar' ? 'مدين (Debit)' : 'Debit'}</th>
                  <th className="p-3 w-2/12 text-right">{lang === 'ar' ? 'دائن (Credit)' : 'Credit'}</th>
                  <th className="p-3 w-1/12 text-center">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="border-b border-border/40 hover:bg-background/10">
                    <td className="p-3">
                      <select
                        value={line.accountId}
                        onChange={(e) => updateLine(idx, 'accountId', e.target.value)}
                        className="w-full p-2 bg-background border border-border rounded text-xs text-foreground outline-none font-semibold focus:border-primary"
                        required
                      >
                        <option value="">-- {lang === 'ar' ? 'اختر الحساب المالي' : 'Select Ledger Account'} --</option>
                        {accounts.map(acc => (
                          <option key={acc.id} value={acc.id}>
                            [{acc.code}] {acc.name} ({acc.type})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.debit || ''}
                        onChange={(e) => updateLine(idx, 'debit', e.target.value)}
                        className="w-full p-2 bg-background border border-border rounded text-xs text-foreground text-right outline-none font-mono"
                        placeholder="0.00"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.credit || ''}
                        onChange={(e) => updateLine(idx, 'credit', e.target.value)}
                        className="w-full p-2 bg-background border border-border rounded text-xs text-foreground text-right outline-none font-mono"
                        placeholder="0.00"
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        className="p-1.5 hover:bg-rose-500/10 hover:text-rose-500 text-sidebar-foreground rounded transition-colors cursor-pointer"
                        title="Remove Line"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={addLine}
              className="flex items-center gap-1 px-4 py-2 border border-dashed border-border rounded hover:border-primary font-bold text-xs text-sidebar-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إضافة سطر قيد' : 'Add Line Item'}</span>
            </button>

            <div className="flex flex-col gap-1 items-end text-xs font-semibold text-sidebar-foreground">
              <div>
                <span>{lang === 'ar' ? 'إجمالي المدين:' : 'Total Debits:'} </span>
                <span className="font-mono text-emerald-500 font-bold">{totalDebits.toFixed(2)} SAR</span>
              </div>
              <div>
                <span>{lang === 'ar' ? 'إجمالي الدائن:' : 'Total Credits:'} </span>
                <span className="font-mono text-rose-500 font-bold">{totalCredits.toFixed(2)} SAR</span>
              </div>
              {difference > 0 && (
                <div className="text-rose-500 animate-pulse font-bold mt-1">
                  <span>{lang === 'ar' ? 'فرق التوازن:' : 'Difference:'} </span>
                  <span className="font-mono">{difference.toFixed(2)} SAR</span>
                </div>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={submitting || !isBalanced}
            className="w-full py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{submitting ? (lang === 'ar' ? 'جاري الترحيل...' : 'Posting JV...') : (lang === 'ar' ? 'ترحيل وحفظ القيد اليومي' : 'Post Journal Entry')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
