'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { settingsRepository } from '@/repositories/settingsRepository';
import Swal from 'sweetalert2';
import { 
  Settings as SettingsIcon,
  Percent,
  FileText,
  DollarSign
} from 'lucide-react';

export default function SalesSettingsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Configuration settings fields
  const [invoicePrefix, setInvoicePrefix] = useState('INV-');
  const [taxRate, setTaxRate] = useState(15.00);
  const [currency, setCurrency] = useState('SAR');

  // Load configuration from database
  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await settingsRepository.getSettings(user?.companyId);
        if (s) {
          setInvoicePrefix(s.invoicePrefix || 'INV-');
          setTaxRate(Number(s.taxRate) || 15.00);
          setCurrency(s.currency || 'SAR');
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
      Swal.fire('Forbidden', 'Only Super Admin can edit sales configurations.', 'error');
      return;
    }

    setLoading(true);
    try {
      // Fetch current settings first to preserve other fields like SMTP/SMS Gateway
      const current = await settingsRepository.getSettings(user?.companyId) || {};

      const response = await settingsRepository.updateSettings(user?.companyId, {
        ...current,
        invoicePrefix,
        taxRate,
        currency
      });

      if (response) {
        Swal.fire({
          title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
          text: lang === 'ar' ? 'تم تحديث إعدادات المبيعات الضريبية بنجاح.' : 'Sales invoice parameters updated successfully.',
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
        {lang === 'ar' ? 'جاري تحميل إعدادات المبيعات...' : 'Loading sales settings...'}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto w-full animate-slide-up select-none text-start">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'إعدادات المبيعات' : 'Sales Settings'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' ? 'تهيئة بادئة الترقيم التلقائي للفواتير وعروض الأسعار والضريبة الافتراضية.' : 'Configure automatic invoice prefix numbering, tax parameters, and base currency.'}
        </p>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'بادئة ترقيم الفواتير' : 'Invoice Prefix Numbering'}
            </label>
            <div className="flex items-center gap-2 relative">
              <FileText className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <input 
                type="text" 
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                placeholder="INV-"
                required
              />
            </div>
            <span className="text-[10px] text-sidebar-foreground">
              {lang === 'ar' ? 'مثال: INV-00001 (تتغير تلقائياً حسب الفواتير المصدرة)' : 'Example: INV-00001 (auto-generates sequence numbers)'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'الضريبة المضافة الافتراضية (%)' : 'Default VAT percentage (%)'}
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

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'العملة الأساسية للفواتير' : 'Base Invoicing Currency'}
            </label>
            <div className="flex items-center gap-2 relative">
              <DollarSign className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <select 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
              >
                <option value="SAR">Saudi Riyal (SAR)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="AED">UAE Dirham (AED)</option>
                <option value="EGP">Egyptian Pound (EGP)</option>
              </select>
            </div>
          </div>

          {isSuperAdmin && (
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
