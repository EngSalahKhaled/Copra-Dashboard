'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import { MockDatabase } from '@/repositories/baseRepository';
import Swal from 'sweetalert2';
import {
  Search,
  Plus,
  Trash2,
  Edit2,
  Wallet,
  CreditCard,
  ArrowLeftRight,
  X,
  Check,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  History,
} from 'lucide-react';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  balance: number;
  currency?: string;
}

interface Transfer {
  fromId: string;
  toId: string;
  amount: string;
  note: string;
}

type ModalMode = 'none' | 'add' | 'edit' | 'transfer' | 'adjust';

// ── Transfer log stored in localStorage ───────────────────────────────────────
const TRANSFER_LOG_KEY = 'copra_transfer_log';
interface TransferLog {
  id: string;
  fromName: string;
  toName: string;
  amount: number;
  note: string;
  date: string;
  by: string;
}
function getTransferLog(): TransferLog[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(TRANSFER_LOG_KEY) || '[]'); } catch { return []; }
}
function appendTransferLog(entry: TransferLog) {
  const log = getTransferLog();
  log.unshift(entry);
  localStorage.setItem(TRANSFER_LOG_KEY, JSON.stringify(log.slice(0, 100)));
}

export default function FinanceAccountsPage() {
  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const isSuperAdmin =
    (user?.role || '').toLowerCase().includes('super') ||
    (user?.role || '').toLowerCase().includes('admin');

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [transferLog, setTransferLog] = useState<TransferLog[]>([]);

  // ── Modal state ────────────────────────────────────────────────────────────
  const [modal, setModal] = useState<ModalMode>('none');
  const [editTarget, setEditTarget] = useState<Account | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields — Add / Edit
  const [fCode, setFCode] = useState('');
  const [fName, setFName] = useState('');
  const [fType, setFType] = useState('Asset');
  const [fBalance, setFBalance] = useState('0');

  // Form fields — Transfer
  const [tfFrom, setTfFrom] = useState('');
  const [tfTo, setTfTo] = useState('');
  const [tfAmount, setTfAmount] = useState('');
  const [tfNote, setTfNote] = useState('');

  // Form fields — Adjust balance
  const [adjTarget, setAdjTarget] = useState<Account | null>(null);
  const [adjAmount, setAdjAmount] = useState('');
  const [adjDirection, setAdjDirection] = useState<'add' | 'subtract'>('add');
  const [adjNote, setAdjNote] = useState('');

  // ── Data fetch ─────────────────────────────────────────────────────────────
  async function fetchAccounts() {
    if (!user?.companyId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('accounts')
        .select('*')
        .eq('company_id', user.companyId);
      const adapted = (data || []).map((a: any) => ({
        id: a.id || '',
        code: a.code || '',
        name: a.name || '',
        type: a.type || 'Asset',
        balance: Number(a.balance) || 0,
        currency: a.currency || 'SAR',
      })).sort((a: Account, b: Account) => (a.code || '').localeCompare(b.code || ''));
      setAccounts(adapted);
    } catch (err) {
      console.error('Accounts fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAccounts();
    setTransferLog(getTransferLog());
  }, [user?.companyId]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  function closeModal() {
    setModal('none');
    setEditTarget(null);
    setAdjTarget(null);
    setFCode(''); setFName(''); setFType('Asset'); setFBalance('0');
    setTfFrom(''); setTfTo(''); setTfAmount(''); setTfNote('');
    setAdjAmount(''); setAdjDirection('add'); setAdjNote('');
    setSaving(false);
  }

  function openAdd() {
    closeModal();
    setModal('add');
  }

  function openEdit(a: Account) {
    closeModal();
    setEditTarget(a);
    setFCode(a.code);
    setFName(a.name);
    setFType(a.type);
    setFBalance(String(a.balance));
    setModal('edit');
  }

  function openTransfer() {
    closeModal();
    setTfFrom(accounts[0]?.id || '');
    setTfTo(accounts[1]?.id || '');
    setModal('transfer');
  }

  function openAdjust(a: Account) {
    closeModal();
    setAdjTarget(a);
    setAdjAmount('');
    setAdjDirection('add');
    setAdjNote('');
    setModal('adjust');
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  async function saveAdd() {
    if (!fCode.trim() || !fName.trim()) {
      Swal.fire(lang === 'ar' ? 'تنبيه' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال كود واسم الحساب.' : 'Please enter code and name.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await supabase.from('accounts').insert({
        company_id: user?.companyId || 'mock-company-001',
        code: fCode.trim(),
        name: fName.trim(),
        type: fType,
        balance: parseFloat(fBalance) || 0,
        currency: 'SAR',
        status: 'Active',
      });
      closeModal();
      fetchAccounts();
      Swal.fire({ title: lang === 'ar' ? 'تم الإنشاء!' : 'Created!', icon: 'success', timer: 1500, showConfirmButton: false });
    } catch (err: any) {
      Swal.fire('Error', err.message, 'error');
    } finally { setSaving(false); }
  }

  async function saveEdit() {
    if (!editTarget) return;
    if (!fCode.trim() || !fName.trim()) {
      Swal.fire(lang === 'ar' ? 'تنبيه' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال كود واسم الحساب.' : 'Please enter code and name.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await supabase.from('accounts').update({
        code: fCode.trim(),
        name: fName.trim(),
        type: fType,
        balance: parseFloat(fBalance) || 0,
      }).eq('id', editTarget.id);
      closeModal();
      fetchAccounts();
      Swal.fire({ title: lang === 'ar' ? 'تم التعديل!' : 'Updated!', icon: 'success', timer: 1500, showConfirmButton: false });
    } catch (err: any) {
      Swal.fire('Error', err.message, 'error');
    } finally { setSaving(false); }
  }

  async function handleDelete(acc: Account) {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'حذف الخزينة؟' : 'Delete Account?',
      text: lang === 'ar'
        ? `سيتم حذف "${acc.name}" بشكل دائم. هذا الإجراء لا يمكن التراجع عنه.`
        : `"${acc.name}" will be permanently deleted.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: lang === 'ar' ? 'نعم، احذف' : 'Yes, Delete',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
    });
    if (!result.isConfirmed) return;
    try {
      await supabase.from('accounts').delete().eq('id', acc.id);
      fetchAccounts();
      Swal.fire({ title: lang === 'ar' ? 'تم الحذف!' : 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false });
    } catch (err: any) {
      Swal.fire('Error', err.message, 'error');
    }
  }

  // ── Transfer ───────────────────────────────────────────────────────────────
  async function executeTransfer() {
    const amount = parseFloat(tfAmount);
    if (!tfFrom || !tfTo || !amount || amount <= 0) {
      Swal.fire(lang === 'ar' ? 'تنبيه' : 'Warning',
        lang === 'ar' ? 'يرجى تحديد الخزينتين والمبلغ.' : 'Please select both accounts and a valid amount.', 'warning');
      return;
    }
    if (tfFrom === tfTo) {
      Swal.fire(lang === 'ar' ? 'تنبيه' : 'Warning',
        lang === 'ar' ? 'لا يمكن التحويل من وإلى نفس الخزينة.' : 'Source and destination cannot be the same.', 'warning');
      return;
    }
    const fromAcc = accounts.find(a => a.id === tfFrom);
    const toAcc = accounts.find(a => a.id === tfTo);
    if (!fromAcc || !toAcc) return;

    if (fromAcc.balance < amount) {
      Swal.fire(lang === 'ar' ? 'رصيد غير كافٍ' : 'Insufficient Balance',
        lang === 'ar'
          ? `رصيد "${fromAcc.name}" (${fromAcc.balance.toFixed(2)} SAR) أقل من المبلغ المحول.`
          : `"${fromAcc.name}" balance (${fromAcc.balance.toFixed(2)} SAR) is less than the transfer amount.`,
        'error');
      return;
    }

    setSaving(true);
    try {
      // Debit source
      MockDatabase.debitAccount(tfFrom, amount);
      // Credit destination
      MockDatabase.creditAccount(tfTo, amount);

      // Log the transfer
      const logEntry: TransferLog = {
        id: `tr-${Date.now()}`,
        fromName: fromAcc.name,
        toName: toAcc.name,
        amount,
        note: tfNote.trim() || (lang === 'ar' ? 'تحويل بين خزائن' : 'Inter-treasury transfer'),
        date: new Date().toLocaleDateString('ar-SA'),
        by: user?.name || user?.username || 'Super Admin',
      };
      appendTransferLog(logEntry);
      setTransferLog(getTransferLog());

      closeModal();
      fetchAccounts();
      Swal.fire({
        title: lang === 'ar' ? 'تم التحويل!' : 'Transfer Done!',
        html: lang === 'ar'
          ? `تم تحويل <strong>${amount.toFixed(2)} SAR</strong> من <b>${fromAcc.name}</b> إلى <b>${toAcc.name}</b>`
          : `<strong>${amount.toFixed(2)} SAR</strong> transferred from <b>${fromAcc.name}</b> to <b>${toAcc.name}</b>`,
        icon: 'success',
        timer: 2500,
        showConfirmButton: false,
      });
    } catch (err: any) {
      Swal.fire('Error', err.message, 'error');
    } finally { setSaving(false); }
  }

  // ── Manual balance adjustment ─────────────────────────────────────────────
  async function executeAdjust() {
    if (!adjTarget) return;
    const amount = parseFloat(adjAmount);
    if (!amount || amount <= 0) {
      Swal.fire(lang === 'ar' ? 'تنبيه' : 'Warning',
        lang === 'ar' ? 'يرجى إدخال مبلغ صحيح.' : 'Please enter a valid amount.', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (adjDirection === 'add') {
        MockDatabase.creditAccount(adjTarget.id, amount);
      } else {
        if (adjTarget.balance < amount) {
          Swal.fire(lang === 'ar' ? 'خطأ' : 'Error',
            lang === 'ar' ? 'المبلغ أكبر من الرصيد الحالي.' : 'Amount exceeds current balance.', 'error');
          setSaving(false);
          return;
        }
        MockDatabase.debitAccount(adjTarget.id, amount);
      }
      closeModal();
      fetchAccounts();
      Swal.fire({ title: lang === 'ar' ? 'تم التعديل!' : 'Adjusted!', icon: 'success', timer: 1500, showConfirmButton: false });
    } catch (err: any) {
      Swal.fire('Error', err.message, 'error');
    } finally { setSaving(false); }
  }

  // ── Derived ────────────────────────────────────────────────────────────────
  const filtered = accounts.filter(a => {
    const term = (search || '').toLowerCase();
    return (
      (a.name || '').toLowerCase().includes(term) ||
      (a.code || '').toLowerCase().includes(term) ||
      (a.type || '').toLowerCase().includes(term)
    );
  });

  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">

      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'الخزائن والحسابات البنكية' : 'Treasury & Bank Accounts'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar'
              ? 'إدارة أرصدة الخزائن، التحويل بين الحسابات، وتسوية الأرصدة — للمسؤول العام فقط.'
              : 'Manage treasury balances, inter-account transfers, and manual adjustments — Super Admin only.'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isSuperAdmin && (
            <button
              onClick={openTransfer}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 border border-indigo-500/30 font-bold text-sm rounded-sm transition-all cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تحويل بين خزائن' : 'Transfer'}</span>
            </button>
          )}
          {isSuperAdmin && (
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة خزينة' : 'New Account'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Total Balance KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-5 flex justify-between items-center shadow-sm col-span-1 md:col-span-2 lg:col-span-1">
          <div className="flex flex-col gap-1 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              {lang === 'ar' ? 'إجمالي السيولة المتاحة' : 'Total Liquid Balance'}
            </span>
            <span className="text-2xl font-extrabold text-foreground font-mono">
              {totalBalance.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} SAR
            </span>
            <span className="text-[10px] text-sidebar-foreground">
              {accounts.length} {lang === 'ar' ? 'خزينة / حساب' : 'accounts'}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-500 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input
            type="text"
            placeholder={lang === 'ar' ? 'ابحث باسم الخزينة أو الكود...' : 'Search by name or code...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'جاري تحميل الخزائن...' : 'Loading accounts...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'لا توجد خزائن مسجلة' : 'No accounts found.'}
          </div>
        ) : (
          filtered.map((a) => (
            <div
              key={a.id}
              className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 shadow-sm hover:border-primary/50 hover:shadow-md transition-all text-start relative group"
            >
              {/* Action buttons — Super Admin */}
              {isSuperAdmin && (
                <div className="absolute top-3 end-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    onClick={() => openAdjust(a)}
                    className="p-1.5 text-sidebar-foreground hover:text-indigo-500 hover:bg-indigo-500/10 rounded border border-transparent transition-all cursor-pointer"
                    title={lang === 'ar' ? 'تسوية الرصيد' : 'Adjust Balance'}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openEdit(a)}
                    className="p-1.5 text-sidebar-foreground hover:text-primary hover:bg-primary/10 rounded border border-transparent transition-all cursor-pointer"
                    title={lang === 'ar' ? 'تعديل' : 'Edit'}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(a)}
                    className="p-1.5 text-sidebar-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded border border-transparent transition-all cursor-pointer"
                    title={lang === 'ar' ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Icon + Type */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-sidebar-foreground uppercase tracking-wider">{a.type}</span>
                  <span className="text-xs font-mono text-sidebar-foreground">#{a.code}</span>
                </div>
              </div>

              {/* Name */}
              <h3 className="font-display font-extrabold text-base text-foreground leading-tight">{a.name}</h3>

              {/* Balance */}
              <div className="border-t border-border pt-3 flex justify-between items-center">
                <span className="text-xs text-sidebar-foreground font-semibold">
                  {lang === 'ar' ? 'الرصيد المتاح' : 'Balance'}
                </span>
                <span className={`font-mono font-bold text-base ${a.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {a.balance.toLocaleString('ar-SA', { minimumFractionDigits: 2 })} SAR
                </span>
              </div>

              {/* Quick transfer button */}
              {isSuperAdmin && accounts.length > 1 && (
                <button
                  onClick={() => { openTransfer(); setTfFrom(a.id); }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 border border-border rounded hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:text-indigo-500 text-sidebar-foreground text-xs font-bold transition-all cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>{lang === 'ar' ? 'تحويل من هذه الخزينة' : 'Transfer From'}</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Transfer Log */}
      {transferLog.length > 0 && (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border flex items-center gap-2 text-start">
            <History className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground">
              {lang === 'ar' ? 'سجل التحويلات بين الخزائن' : 'Inter-Treasury Transfer Log'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-border bg-background/50 text-sidebar-foreground font-bold">
                  <th className="p-3">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="p-3">{lang === 'ar' ? 'من' : 'From'}</th>
                  <th className="p-3">{lang === 'ar' ? 'إلى' : 'To'}</th>
                  <th className="p-3">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                  <th className="p-3">{lang === 'ar' ? 'ملاحظة' : 'Note'}</th>
                  <th className="p-3">{lang === 'ar' ? 'بواسطة' : 'By'}</th>
                </tr>
              </thead>
              <tbody>
                {transferLog.slice(0, 10).map(tr => (
                  <tr key={tr.id} className="border-b border-border/40 hover:bg-background/20">
                    <td className="p-3 font-mono text-sidebar-foreground">{tr.date}</td>
                    <td className="p-3 font-bold text-rose-500">{tr.fromName}</td>
                    <td className="p-3 font-bold text-emerald-500">{tr.toName}</td>
                    <td className="p-3 font-mono font-bold text-foreground">{tr.amount.toFixed(2)} SAR</td>
                    <td className="p-3 text-sidebar-foreground">{tr.note}</td>
                    <td className="p-3 font-semibold text-primary">{tr.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════ MODALS ════════════════════ */}
      {modal !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden animate-slide-up">

            {/* ── Add / Edit Account Modal ── */}
            {(modal === 'add' || modal === 'edit') && (
              <>
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background/50">
                  <h2 className="font-bold text-base text-foreground">
                    {modal === 'add'
                      ? (lang === 'ar' ? 'إضافة خزينة / حساب جديد' : 'Add New Account')
                      : (lang === 'ar' ? `تعديل — ${editTarget?.name}` : `Edit — ${editTarget?.name}`)}
                  </h2>
                  <button onClick={closeModal} className="p-1.5 rounded hover:bg-background text-sidebar-foreground cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-sidebar-foreground">
                        {lang === 'ar' ? 'كود الحساب' : 'Account Code'} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={fCode}
                        onChange={e => setFCode(e.target.value)}
                        placeholder="e.g. 1001"
                        className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-sidebar-foreground">
                        {lang === 'ar' ? 'نوع الحساب' : 'Type'}
                      </label>
                      <select
                        value={fType}
                        onChange={e => setFType(e.target.value)}
                        className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-semibold"
                      >
                        <option value="cash">{lang === 'ar' ? 'نقدي / خزينة' : 'Cash / Safe'}</option>
                        <option value="bank">{lang === 'ar' ? 'حساب بنكي' : 'Bank Account'}</option>
                        <option value="Asset">{lang === 'ar' ? 'أصول' : 'Asset'}</option>
                        <option value="Liability">{lang === 'ar' ? 'خصوم' : 'Liability'}</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'اسم الخزينة / الحساب' : 'Account Name'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fName}
                      onChange={e => setFName(e.target.value)}
                      placeholder={lang === 'ar' ? 'مثال: الخزينة الرئيسية' : 'e.g. Main Safe Box'}
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'الرصيد (SAR)' : 'Balance (SAR)'}
                    </label>
                    <input
                      type="number"
                      value={fBalance}
                      onChange={e => setFBalance(e.target.value)}
                      min="0"
                      step="0.01"
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-border flex gap-3 justify-end bg-background/30">
                  <button onClick={closeModal} disabled={saving} className="px-4 py-2 bg-background border border-border text-foreground text-sm font-bold rounded-lg cursor-pointer">
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={modal === 'add' ? saveAdd : saveEdit}
                    disabled={saving}
                    className="px-5 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-lg cursor-pointer disabled:opacity-50 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {saving ? (lang === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (lang === 'ar' ? 'حفظ' : 'Save')}
                  </button>
                </div>
              </>
            )}

            {/* ── Transfer Modal ── */}
            {modal === 'transfer' && (
              <>
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background/50">
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-indigo-500" />
                    <h2 className="font-bold text-base text-foreground">
                      {lang === 'ar' ? 'تحويل بين الخزائن' : 'Inter-Treasury Transfer'}
                    </h2>
                  </div>
                  <button onClick={closeModal} className="p-1.5 rounded hover:bg-background text-sidebar-foreground cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4">
                  {/* From */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground flex items-center gap-1">
                      <TrendingDown className="w-3 h-3 text-rose-500" />
                      {lang === 'ar' ? 'من الخزينة (المصدر)' : 'From Account'}
                    </label>
                    <select
                      value={tfFrom}
                      onChange={e => setTfFrom(e.target.value)}
                      className="px-3 py-2.5 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-semibold"
                    >
                      <option value="">— {lang === 'ar' ? 'اختر' : 'Select'} —</option>
                      {accounts.map(a => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {a.balance.toFixed(2)} SAR
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* To */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-emerald-500" />
                      {lang === 'ar' ? 'إلى الخزينة (الوجهة)' : 'To Account'}
                    </label>
                    <select
                      value={tfTo}
                      onChange={e => setTfTo(e.target.value)}
                      className="px-3 py-2.5 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-semibold"
                    >
                      <option value="">— {lang === 'ar' ? 'اختر' : 'Select'} —</option>
                      {accounts.filter(a => a.id !== tfFrom).map(a => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {a.balance.toFixed(2)} SAR
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Amount */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'المبلغ (SAR)' : 'Amount (SAR)'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={tfAmount}
                      onChange={e => setTfAmount(e.target.value)}
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                    />
                    {tfFrom && tfAmount && parseFloat(tfAmount) > 0 && (() => {
                      const from = accounts.find(a => a.id === tfFrom);
                      const amt = parseFloat(tfAmount);
                      if (from && amt > from.balance) {
                        return (
                          <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1.5 rounded flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {lang === 'ar' ? `الرصيد المتاح: ${from.balance.toFixed(2)} SAR فقط.` : `Available: ${from.balance.toFixed(2)} SAR only.`}
                          </p>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Note */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'ملاحظة (اختياري)' : 'Note (optional)'}
                    </label>
                    <input
                      type="text"
                      value={tfNote}
                      onChange={e => setTfNote(e.target.value)}
                      placeholder={lang === 'ar' ? 'سبب التحويل...' : 'Transfer reason...'}
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-border flex gap-3 justify-end bg-background/30">
                  <button onClick={closeModal} disabled={saving} className="px-4 py-2 bg-background border border-border text-foreground text-sm font-bold rounded-lg cursor-pointer">
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={executeTransfer}
                    disabled={saving || !tfFrom || !tfTo || !tfAmount || parseFloat(tfAmount) <= 0}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-2"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    {saving ? (lang === 'ar' ? 'جاري التحويل...' : 'Transferring...') : (lang === 'ar' ? 'تأكيد التحويل' : 'Confirm Transfer')}
                  </button>
                </div>
              </>
            )}

            {/* ── Adjust Balance Modal ── */}
            {modal === 'adjust' && adjTarget && (
              <>
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background/50">
                  <div>
                    <h2 className="font-bold text-base text-foreground">
                      {lang === 'ar' ? 'تسوية رصيد الخزينة' : 'Adjust Account Balance'}
                    </h2>
                    <p className="text-xs text-sidebar-foreground">{adjTarget.name}</p>
                  </div>
                  <button onClick={closeModal} className="p-1.5 rounded hover:bg-background text-sidebar-foreground cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4">
                  {/* Current balance */}
                  <div className="bg-background border border-border rounded-lg p-3 flex justify-between items-center">
                    <span className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'الرصيد الحالي' : 'Current Balance'}
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {adjTarget.balance.toFixed(2)} SAR
                    </span>
                  </div>

                  {/* Direction */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setAdjDirection('add')}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg border font-bold text-sm transition-all cursor-pointer ${
                        adjDirection === 'add'
                          ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500'
                          : 'bg-background border-border text-sidebar-foreground'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" />
                      {lang === 'ar' ? 'إضافة' : 'Add'}
                    </button>
                    <button
                      onClick={() => setAdjDirection('subtract')}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg border font-bold text-sm transition-all cursor-pointer ${
                        adjDirection === 'subtract'
                          ? 'bg-rose-500/10 border-rose-500/50 text-rose-500'
                          : 'bg-background border-border text-sidebar-foreground'
                      }`}
                    >
                      <TrendingDown className="w-4 h-4" />
                      {lang === 'ar' ? 'خصم' : 'Subtract'}
                    </button>
                  </div>

                  {/* Amount */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'المبلغ (SAR)' : 'Amount (SAR)'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={adjAmount}
                      onChange={e => setAdjAmount(e.target.value)}
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                    />
                    {adjAmount && parseFloat(adjAmount) > 0 && (
                      <p className={`text-xs px-2.5 py-1.5 rounded border ${adjDirection === 'add' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-rose-500/10 border-rose-500/20 text-rose-600'}`}>
                        {lang === 'ar' ? 'الرصيد بعد التسوية: ' : 'Balance after: '}
                        <strong>{(adjDirection === 'add'
                          ? adjTarget.balance + parseFloat(adjAmount)
                          : Math.max(0, adjTarget.balance - parseFloat(adjAmount))
                        ).toFixed(2)} SAR</strong>
                      </p>
                    )}
                  </div>

                  {/* Note */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-sidebar-foreground">
                      {lang === 'ar' ? 'سبب التسوية' : 'Adjustment Reason'}
                    </label>
                    <input
                      type="text"
                      value={adjNote}
                      onChange={e => setAdjNote(e.target.value)}
                      placeholder={lang === 'ar' ? 'مثال: تسوية كشف حساب بنكي...' : 'e.g. Bank statement reconciliation...'}
                      className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-border flex gap-3 justify-end bg-background/30">
                  <button onClick={closeModal} disabled={saving} className="px-4 py-2 bg-background border border-border text-foreground text-sm font-bold rounded-lg cursor-pointer">
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    onClick={executeAdjust}
                    disabled={saving || !adjAmount || parseFloat(adjAmount) <= 0}
                    className={`px-5 py-2 text-white text-sm font-bold rounded-lg cursor-pointer disabled:opacity-40 flex items-center gap-2 ${adjDirection === 'add' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
                  >
                    {adjDirection === 'add' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {saving
                      ? (lang === 'ar' ? 'جاري التسوية...' : 'Adjusting...')
                      : (lang === 'ar' ? 'تأكيد التسوية' : 'Confirm Adjustment')}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
