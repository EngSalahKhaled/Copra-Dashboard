'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { settingsRepository } from '@/repositories/settingsRepository';
import Swal from 'sweetalert2';
import { 
  Settings,
  BookOpen,
  DollarSign,
  Percent,
  Lock
} from 'lucide-react';

export default function AccountingSettingsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // States
  const [currency, setCurrency] = useState('SAR');
  const [taxRate, setTaxRate] = useState(15.00);
  const [fiscalYearStart, setFiscalYearStart] = useState('01-01');
  const [autoJournalPosting, setAutoJournalPosting] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await settingsRepository.getSettings(user?.companyId);
        if (s) {
          setCurrency(s.currency || 'SAR');
          setTaxRate(Number(s.taxRate) || 15.00);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setFetching(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Forbidden', 'Only Super Admin can update accounting configurations.', 'error');
      return;
    }

    setLoading(true);
    try {
      const current = await settingsRepository.getSettings(user?.companyId) || {};

      const response = await settingsRepository.updateSettings(user?.companyId, {
        ...current,
        currency,
        taxRate
      });

      if (response) {
        Swal.fire({
          title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
          text: lang === 'ar' ? 'تم تحديث الإعدادات المحاسبية بنجاح.' : 'General accounts configurations updated successfully.',
          icon: 'success',
          confirmButtonColor: '#2563eb'
        });
      }
    } catch (err: any) {
      console.error(err);
      Swal.fire('Error', err.message || 'Failed to update settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="w-full text-center p-8 text-sidebar-foreground font-semibold">
        {lang === 'ar' ? 'جاري تحميل الإعدادات المحاسبية...' : 'Loading accounting settings...'}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto w-full animate-slide-up select-none text-start">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'إعدادات الحسابات العامة' : 'Accounting & Ledger Settings'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' ? 'تهيئة القواعد المحاسبية العامة، ترحيل القيود التلقائي، والعملة والضرائب.' : 'Configure default general ledger accounting rules, automatic JV posting behaviors, tax parameters, and base currency.'}
        </p>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'العملة الأساسية للتقارير' : 'Base Reporting Currency'}
            </label>
            <div className="flex items-center gap-2 relative">
              <DollarSign className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <select 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-sidebar-foreground outline-none disabled:opacity-50 font-semibold"
              >
                <option value="SAR">Saudi Riyal (SAR)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="AED">UAE Dirham (AED)</option>
                <option value="EGP">Egyptian Pound (EGP)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'بداية السنة المالية' : 'Fiscal Year Start Date'}
            </label>
            <select
              value={fiscalYearStart}
              onChange={(e) => setFiscalYearStart(e.target.value)}
              disabled={!isSuperAdmin}
              className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-sidebar-foreground outline-none disabled:opacity-50 font-semibold"
            >
              <option value="01-01">{lang === 'ar' ? '1 يناير (الميلادي)' : 'January 1st'}</option>
              <option value="07-01">{lang === 'ar' ? '1 يوليو' : 'July 1st'}</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'الضريبة المفروضة الافتراضية (%)' : 'Standard VAT rate (%)'}
            </label>
            <div className="flex items-center gap-2 relative">
              <Percent className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <input 
                type="number" 
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                min="0"
                max="100"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4 mt-2">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-foreground">{lang === 'ar' ? 'ترحيل القيود التلقائي' : 'Auto Post Invoices & Payments'}</span>
              <span className="text-[10px] text-sidebar-foreground">{lang === 'ar' ? 'إنشاء قيود اليومية تلقائياً عند إصدار الفواتير وتسجيل المدفوعات.' : 'Auto-create journal entries for sales, purchases, and cash flows.'}</span>
            </div>
            <input 
              type="checkbox"
              checked={autoJournalPosting}
              onChange={(e) => setAutoJournalPosting(e.target.checked)}
              disabled={!isSuperAdmin}
              className="w-4 h-4 text-primary focus:ring-primary border-border rounded"
            />
          </div>

          {isSuperAdmin ? (
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-4"
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs text-rose-500 font-semibold p-3 bg-rose-500/10 rounded">
              <Lock className="w-4 h-4" />
              <span>{lang === 'ar' ? 'عذراً، يجب تسجيل الدخول كمدير لتعديل إعدادات المحاسبة.' : 'Read-only. Please login as Super Admin to edit.'}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
