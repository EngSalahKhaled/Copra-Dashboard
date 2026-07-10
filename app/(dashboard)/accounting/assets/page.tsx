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
  TrendingDown,
  Building2,
  Calendar,
  Percent
} from 'lucide-react';

interface Asset {
  id: string;
  code: string;
  name: string;
  cost: number;
  purchase_date: string;
  depreciation_rate: number;
  current_value: number;
}

export default function AssetsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchAssets() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('company_id', user.companyId)
        .order('purchase_date', { ascending: false });

      if (error) {
        console.error('Error fetching assets:', error);
      } else {
        const adapted = (data || []).map((a: any) => ({
          id: a.id,
          code: a.code,
          name: a.name,
          cost: Number(a.cost) || 0,
          purchase_date: a.purchase_date,
          depreciation_rate: Number(a.depreciation_rate) || 0,
          current_value: Number(a.current_value) || 0
        }));
        setAssets(adapted);
      }
    } catch (err) {
      console.error('Assets fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchAssets();
    }
  }, [user?.companyId]);

  const handleAddAsset = async () => {
    if (!user?.companyId) return;

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'تسجيل أصل ثابت جديد' : 'Register New Fixed Asset',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'كود الأصل' : 'Asset Code'}</label>
          <input id="swal-code" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. AST-001..." />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'اسم الأصل الثابت' : 'Asset Name'}</label>
          <input id="swal-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Delivery Truck, Office Furniture..." />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'تكلفة الشراء (SAR)' : 'Purchase Cost (SAR)'}</label>
          <input id="swal-cost" class="swal2-input" type="number" step="0.01" style="margin: 0; width: 100%; font-size: 14px;" placeholder="Cost..." />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'تاريخ الشراء' : 'Purchase Date'}</label>
          <input id="swal-date" class="swal2-input" type="date" style="margin: 0; width: 100%; font-size: 14px;" value="${new Date().toISOString().split('T')[0]}" />
          
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'نسبة الاستهلاك السنوي (%)' : 'Annual Depreciation Rate (%)'}</label>
          <input id="swal-dep-rate" class="swal2-input" type="number" min="0" max="100" step="0.1" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. 10%, 20%..." value="10.0" />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'تسجيل' : 'Register',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          code: (document.getElementById('swal-code') as HTMLInputElement).value.trim(),
          name: (document.getElementById('swal-name') as HTMLInputElement).value.trim(),
          cost: parseFloat((document.getElementById('swal-cost') as HTMLInputElement).value) || 0,
          purchaseDate: (document.getElementById('swal-date') as HTMLInputElement).value,
          depreciationRate: parseFloat((document.getElementById('swal-dep-rate') as HTMLInputElement).value) || 0
        };
      }
    });

    if (formValues) {
      const { code, name, cost, purchaseDate, depreciationRate } = formValues;
      if (!code || !name || cost <= 0) {
        Swal.fire(lang === 'ar' ? 'خطأ!' : 'Error', lang === 'ar' ? 'يرجى إدخال قيم صحيحة.' : 'Please fill all fields correctly.', 'error');
        return;
      }

      // Calculate initial depreciated current value
      // Simple straight-line method calculation based on time passed:
      const purchaseYear = new Date(purchaseDate).getFullYear();
      const currentYear = new Date().getFullYear();
      const yearsDiff = Math.max(0, currentYear - purchaseYear);
      const totalDepPercentage = Math.min(100, yearsDiff * depreciationRate);
      const computedValue = cost - (cost * totalDepPercentage / 100);

      try {
        const { error } = await supabase
          .from('assets')
          .insert({
            company_id: user.companyId,
            code,
            name,
            cost,
            purchase_date: purchaseDate,
            depreciation_rate: depreciationRate,
            current_value: computedValue,
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'تم التسجيل!' : 'Success!',
          lang === 'ar' ? 'تم تسجيل الأصل الجديد واحتساب القيمة الحالية.' : 'Asset registered and depreciation applied.',
          'success'
        );
        fetchAssets();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم مسح الأصل من السجلات!' : 'You will delete this fixed asset ledger permanently!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: lang === 'ar' ? 'نعم، احذف!' : 'Yes, delete!',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from('assets')
          .delete()
          .eq('id', id);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم الحذف بنجاح.' : 'Asset deleted.', 'success');
        fetchAssets();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = assets.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سجل الأصول الثابتة' : 'Fixed Asset Registry'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل العقارات، الآلات، السيارات وأثاث المكاتب ومتابعة استهلاكها السنوي وقيمتها الحالية.' : 'Track physical company estates, vehicles, office equipment, purchase costs, and depreciation rates.'}
          </p>
        </div>
        <button 
          onClick={handleAddAsset}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل أصل جديد' : 'Register Asset'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم أو كود الأصل الثابت...' : 'Search by asset name, code...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Grid Display of Assets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'جاري تحميل الأصول الثابتة...' : 'Loading fixed assets...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold border border-dashed border-border rounded">
            {lang === 'ar' ? 'لا توجد أصول ثابتة مسجلة' : 'No assets registered.'}
          </div>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between shadow-sm hover:border-primary transition-all text-start relative group">
              <button 
                onClick={() => handleDelete(a.id)}
                className="absolute top-4 right-4 p-1.5 text-sidebar-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded border border-transparent transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                title="Delete Asset"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <h3 className="font-display font-extrabold text-base text-foreground mt-2">{a.name}</h3>
                
                <div className="flex items-center gap-2 text-xs text-sidebar-foreground font-mono font-bold">
                  <span>Code: #{a.code}</span>
                </div>

                <div className="flex flex-col gap-1.5 text-xs font-semibold text-sidebar-foreground border-t border-border pt-3 mt-1">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 opacity-70" />
                    <span>{lang === 'ar' ? 'تاريخ الشراء:' : 'Purchase:'} {a.purchase_date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Percent className="w-3.5 h-3.5 opacity-70" />
                    <span>{lang === 'ar' ? 'معدل الاستهلاك:' : 'Depreciation Rate:'} {a.depreciation_rate}% / year</span>
                  </div>
                  <div className="flex justify-between mt-2 pt-2 border-t border-border/40">
                    <span>{lang === 'ar' ? 'سعر التكلفة:' : 'Original Cost:'}</span>
                    <span className="font-mono font-bold text-foreground">{a.cost.toFixed(2)} SAR</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-3 mt-4 flex justify-between items-center text-sm font-bold">
                <span className="text-sidebar-foreground">{lang === 'ar' ? 'القيمة الحالية الدفترية:' : 'Current Book Value:'}</span>
                <span className="font-mono text-emerald-500">
                  {a.current_value.toFixed(2)} SAR
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
