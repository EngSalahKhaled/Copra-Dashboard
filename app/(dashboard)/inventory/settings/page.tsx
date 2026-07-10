'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Settings as SettingsIcon,
  Package,
  AlertTriangle,
  Warehouse
} from 'lucide-react';

export default function InventorySettingsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';
  const supabase = db;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  // Config fields
  const [lowStockAlertLimit, setLowStockAlertLimit] = useState(5);
  const [defaultWarehouseId, setDefaultWarehouseId] = useState('');

  useEffect(() => {
    async function loadData() {
      if (!user?.companyId) return;

      // Fetch warehouses
      const { data: whs } = await supabase
        .from('warehouses')
        .select('id, name')
        .eq('company_id', user.companyId);
      setWarehouses(whs || []);

      // Load config from localStorage for simplicity or default settings
      const savedLimit = localStorage.getItem('setting_low_stock_limit');
      if (savedLimit) setLowStockAlertLimit(Number(savedLimit));

      const savedWh = localStorage.getItem('setting_default_warehouse');
      if (savedWh) setDefaultWarehouseId(savedWh);

      setFetching(false);
    }
    loadData();
  }, [user?.companyId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Forbidden', 'Only Super Admin can edit inventory settings.', 'error');
      return;
    }

    setLoading(true);
    // Save to localStorage
    localStorage.setItem('setting_low_stock_limit', String(lowStockAlertLimit));
    localStorage.setItem('setting_default_warehouse', defaultWarehouseId);

    Swal.fire({
      title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
      text: lang === 'ar' ? 'تم حفظ إعدادات المخزون بنجاح.' : 'Inventory configurations saved successfully.',
      icon: 'success',
      confirmButtonColor: '#2563eb'
    });
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="w-full text-center p-8 text-sidebar-foreground font-semibold">
        {lang === 'ar' ? 'جاري تحميل إعدادات المخزون...' : 'Loading inventory settings...'}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto w-full animate-slide-up select-none text-start">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'إعدادات المنتجات والمستودعات' : 'Inventory Settings'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' ? 'تهيئة تنبيهات النقص المخزني واختيار المستودعات الافتراضية للمطابقة.' : 'Reconcile automatic warning triggers, stock alert margins, and base warehouse.'}
        </p>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'تنبيه انخفاض المخزون (أقل من كمية)' : 'Low Stock Alert Limit (units)'}
            </label>
            <div className="flex items-center gap-2 relative">
              <AlertTriangle className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <input 
                type="number" 
                value={lowStockAlertLimit}
                onChange={(e) => setLowStockAlertLimit(Number(e.target.value))}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                min="1"
                required
              />
            </div>
            <span className="text-[10px] text-sidebar-foreground">
              {lang === 'ar' ? 'سيتم تمييز المنتجات التي يقل رصيدها عن هذا الرقم باللون البرتقالي للفت الانتباه.' : 'Highlights products with stock quantities below this threshold in dashboard tables.'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'المستودع الافتراضي للفواتير والأذون' : 'Default Corporate Warehouse'}
            </label>
            <div className="flex items-center gap-2 relative">
              <Warehouse className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <select 
                value={defaultWarehouseId}
                onChange={(e) => setDefaultWarehouseId(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50 font-semibold"
              >
                <option value="">{lang === 'ar' ? '-- اختر مستودعاً --' : '-- Choose Warehouse --'}</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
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
