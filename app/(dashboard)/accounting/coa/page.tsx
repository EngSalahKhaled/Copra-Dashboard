'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { accountingRepository } from '@/repositories/accountingRepository';
import Swal from 'sweetalert2';
import { 
  FolderTree,
  Plus, 
  Trash2,
  ChevronRight,
  ChevronDown,
  BookOpen
} from 'lucide-react';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  parent_id?: string | null;
  balance: number;
}

export default function ChartOfAccountsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  async function fetchAccounts() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const data = await accountingRepository.getLedgerAccounts(user.companyId);
      setAccounts(data);
    } catch (err) {
      console.error('Accounts load error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchAccounts();
    }
  }, [user?.companyId]);

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddAccount = async (parentId: string | null = null) => {
    if (!user?.companyId) return;

    // Filter available parent choices
    const parentOptions = accounts
      .map(a => `<option value="${a.id}" ${a.id === parentId ? 'selected' : ''}>[${a.code}] ${a.name}</option>`)
      .join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إضافة حساب جديد بالدليل' : 'Add New Ledger Account',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'رمز الحساب' : 'Account Code'}</label>
          <input id="swal-code" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. 1101, 2202..." />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'اسم الحساب' : 'Account Name'}</label>
          <input id="swal-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Petty Cash, Trade Creditors..." />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'الحساب الرئيسي (التابع له)' : 'Parent Account (Optional)'}</label>
          <select id="swal-parent-id" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="">-- ${lang === 'ar' ? 'حساب رئيسي مستقل' : 'Top Level Account'} --</option>
            ${parentOptions}
          </select>

          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'نوع الحساب' : 'Classification Type'}</label>
          <select id="swal-type" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            <option value="Asset">Asset (أصول)</option>
            <option value="Liability">Liability (خصوم)</option>
            <option value="Equity">Equity (حقوق ملكية)</option>
            <option value="Revenue">Revenue (إيرادات)</option>
            <option value="Expense">Expense (مصروفات)</option>
          </select>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إضافة' : 'Add Account',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          code: (document.getElementById('swal-code') as HTMLInputElement).value.trim(),
          name: (document.getElementById('swal-name') as HTMLInputElement).value.trim(),
          parentId: (document.getElementById('swal-parent-id') as HTMLSelectElement).value || null,
          type: (document.getElementById('swal-type') as HTMLSelectElement).value
        };
      }
    });

    if (formValues) {
      const { code, name, parentId: selectedParentId, type } = formValues;
      if (!code || !name) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال اسم ورمز الحساب.' : 'Code and Name are required.', 'error');
        return;
      }

      try {
        await accountingRepository.createLedgerAccount({
          company_id: user.companyId || 'mock-company-001',
          code,
          name,
          parent_id: selectedParentId,
          type,
          balance: 0.00
        });

        Swal.fire(lang === 'ar' ? 'تمت الإضافة!' : 'Success!', lang === 'ar' ? 'تم إضافة الحساب لدليل الحسابات.' : 'Account registered successfully.', 'success');
        fetchAccounts();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'حذف الحساب سيمحو جميع البيانات والقيود التابعة له!' : 'Deleting this ledger account will reject associated journal entry line checks!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: lang === 'ar' ? 'نعم، احذف الحساب!' : 'Yes, delete!',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        const deleted = await accountingRepository.deleteLedgerAccount(id);
        if (deleted) {
          Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم مسح الحساب.' : 'Account deleted successfully.', 'success');
          fetchAccounts();
        }
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete account', 'error');
      }
    }
  };

  // Build recursive rendering structure for COA Tree
  const buildTree = (parentId: string | null = null, depth = 0) => {
    const children = accounts.filter(a => a.parent_id === parentId);
    if (children.length === 0) return null;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {children.map(acc => {
          const hasChildren = accounts.some(a => a.parent_id === acc.id);
          const isExpanded = !!expandedNodes[acc.id];
          const indentClass = `pl-${depth * 6} pr-${depth * 6}`;

          return (
            <div key={acc.id} className="flex flex-col w-full">
              <div 
                className="flex items-center justify-between p-3.5 bg-card hover:bg-background border border-border/60 hover:border-primary rounded-sm transition-all text-start"
                style={{ paddingLeft: `${Math.max(16, depth * 24)}px` }}
              >
                <div className="flex items-center gap-3">
                  {hasChildren ? (
                    <button 
                      onClick={() => toggleExpand(acc.id)}
                      className="p-1 hover:bg-primary-soft rounded transition-colors text-sidebar-foreground hover:text-primary cursor-pointer"
                    >
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  ) : (
                    <span className="w-6"></span>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded">
                      {acc.code}
                    </span>
                    <span className="font-bold text-foreground text-sm">{acc.name}</span>
                    <span className="text-[10px] text-sidebar-foreground font-semibold uppercase px-1.5 py-0.5 bg-background rounded border border-border">
                      {acc.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`font-mono font-bold text-sm ${acc.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {acc.balance.toFixed(2)} SAR
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => handleAddAccount(acc.id)}
                      className="p-1.5 hover:bg-emerald-500/10 hover:text-emerald-500 rounded text-sidebar-foreground transition-colors cursor-pointer"
                      title={lang === 'ar' ? 'إضافة حساب فرعي' : 'Add Child Account'}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(acc.id)}
                      className="p-1.5 hover:bg-rose-500/10 hover:text-rose-500 rounded text-sidebar-foreground transition-colors cursor-pointer"
                      title={lang === 'ar' ? 'حذف الحساب' : 'Delete Account'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {hasChildren && isExpanded && (
                <div className="mt-1 flex flex-col gap-1 w-full border-l border-dashed border-border ml-4 pl-2">
                  {buildTree(acc.id, depth + 1)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const topLevelAccounts = accounts.filter(a => !a.parent_id);

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'دليل الحسابات وشجرة الحسابات' : 'Chart of Accounts'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تهيئة وتعديل الحسابات التفصيلية للأصول، الخصوم، الإيرادات والمصروفات لبناء دفتر الأستاذ العام.' : 'Configure general ledger accounts, parent hierarchies, sub-ledgers, and liquid credit levels.'}
          </p>
        </div>
        <button 
          onClick={() => handleAddAccount(null)}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة حساب رئيسي' : 'Add Main Account'}</span>
        </button>
      </div>

      <div className="bg-card border border-border p-5 rounded-lg flex flex-col gap-4">
        {loading ? (
          <div className="text-center p-8 text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'جاري تحميل دليل الحسابات...' : 'Loading accounts tree...'}
          </div>
        ) : topLevelAccounts.length === 0 ? (
          <div className="text-center p-8 text-sidebar-foreground font-semibold border border-dashed border-border rounded">
            {lang === 'ar' ? 'دليل الحسابات فارغ حالياً' : 'Chart of accounts is empty. Click Add Account to register main ledgers.'}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 w-full">
            {buildTree(null, 0)}
          </div>
        )}
      </div>
    </div>
  );
}
