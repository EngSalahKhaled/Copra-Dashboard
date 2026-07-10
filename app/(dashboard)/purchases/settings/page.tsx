'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import Swal from 'sweetalert2';
import { 
  Settings as SettingsIcon,
  ShoppingBag,
  Bell,
  AlertTriangle
} from 'lucide-react';

export default function PurchaseSettingsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';

  const [loading, setLoading] = useState(false);
  const [purchasePrefix, setPurchasePrefix] = useState('PO-');
  const [autoReorder, setAutoReorder] = useState(true);

  useEffect(() => {
    // Load config from localStorage
    const savedPrefix = localStorage.getItem('setting_po_prefix') || 'PO-';
    setPurchasePrefix(savedPrefix);

    const savedReorder = localStorage.getItem('setting_po_auto_reorder') !== 'false';
    setAutoReorder(savedReorder);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Forbidden', 'Only Super Admin can edit purchase settings.', 'error');
      return;
    }

    setLoading(true);
    // Save to localStorage
    localStorage.setItem('setting_po_prefix', purchasePrefix);
    localStorage.setItem('setting_po_auto_reorder', String(autoReorder));

    Swal.fire({
      title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
      text: lang === 'ar' ? 'تم حفظ إعدادات المشتريات بنجاح.' : 'Purchase settings saved successfully.',
      icon: 'success',
      confirmButtonColor: '#2563eb'
    });
    setLoading(false);
  };

  return (
    <div className="max-w-xl mx-auto w-full animate-slide-up select-none text-start">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'إعدادات المشتريات والمدفوعات الآجلة' : 'Purchase Settings'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' ? 'تهيئة بادئات ترقيم الفواتير الواردة وجدولة تذكيرات الموردين.' : 'Reconcile invoice prefixes, auto-reorder triggers, and supplier reminders.'}
        </p>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'بادئة ترقيم فواتير الشراء' : 'Purchase Bill Prefix'}
            </label>
            <div className="flex items-center gap-2 relative">
              <ShoppingBag className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <input 
                type="text" 
                value={purchasePrefix}
                onChange={(e) => setPurchasePrefix(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                placeholder="PO-"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-3 py-2">
            <input 
              type="checkbox" 
              id="autoReorderCheck"
              checked={autoReorder}
              onChange={(e) => setAutoReorder(e.target.checked)}
              disabled={!isSuperAdmin}
              className="w-4 h-4 accent-primary disabled:opacity-50 cursor-pointer"
            />
            <label htmlFor="autoReorderCheck" className="text-xs font-bold text-foreground cursor-pointer disabled:opacity-50 select-none">
              {lang === 'ar' ? 'تفعيل تنبيهات الطلب التلقائي للمواد من الموردين' : 'Enable auto reorder trigger notifications'}
            </label>
          </div>

          {isSuperAdmin && (
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          )}

        </form>
      </div>
    </div>
  );
}
