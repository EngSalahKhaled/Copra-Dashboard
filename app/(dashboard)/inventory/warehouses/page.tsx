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
  Warehouse as WhIcon,
  MapPin,
  Users
} from 'lucide-react';

interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
}

export default function WarehousesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchWarehouses() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('warehouses')
        .select('*')
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching warehouses:', error);
      } else {
        const adapted = (data || []).map((w: any) => ({
          id: w.id,
          name: w.name,
          location: w.location || '',
          capacity: Number(w.capacity) || 1000
        }));
        setWarehouses(adapted);
      }
    } catch (err) {
      console.error('Warehouses fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchWarehouses();
    }
  }, [user?.companyId]);

  const handleAddWarehouse = async () => {
    if (!user?.companyId) return;

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إضافة مستودع جديد' : 'New Warehouse Registry',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اسم المستودع' : 'Warehouse Name'}</label>
          <input id="swal-w-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Riyadh Central Warehouse..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'الموقع / الفرع' : 'Location / Branch'}</label>
          <input id="swal-w-loc" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Riyadh - King Fahd Rd..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'السعة الاستيعابية (وحدة)' : 'Capacity (units)'}</label>
          <input id="swal-w-cap" class="swal2-input" type="number" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. 5000..." min="1" value="1000" />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إضافة' : 'Add',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          name: (document.getElementById('swal-w-name') as HTMLInputElement).value.trim(),
          location: (document.getElementById('swal-w-loc') as HTMLInputElement).value.trim(),
          capacity: parseInt((document.getElementById('swal-w-cap') as HTMLInputElement).value) || 1000
        };
      }
    });

    if (formValues) {
      const { name, location, capacity } = formValues;
      if (!name) {
        Swal.fire(lang === 'ar' ? 'تنبيه!' : 'Warning', lang === 'ar' ? 'يرجى إدخال اسم المستودع.' : 'Please enter warehouse name.', 'warning');
        return;
      }

      try {
        const { error } = await supabase
          .from('warehouses')
          .insert({
            company_id: user.companyId,
            name: name,
            location: location,
            capacity: capacity,
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'تم الحفظ!' : 'Success!',
          lang === 'ar' ? 'تم تسجيل المستودع الجديد بنجاح.' : 'Warehouse registered successfully.',
          'success'
        );
        fetchWarehouses();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم حذف هذا المستودع نهائياً من النظام!' : 'You will delete this warehouse record permanently!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3085d6',
      confirmButtonText: lang === 'ar' ? 'نعم، احذف!' : 'Yes, delete!',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from('warehouses')
          .delete()
          .eq('id', id);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم حذف المستودع.' : 'Warehouse deleted.', 'success');
        fetchWarehouses();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = warehouses.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'دليل المستودعات والمخازن' : 'Warehouse Registry'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل مستودعات ومخازن المركز الرئيسية والفرعية ومتابعة السعات الاستيعابية.' : 'Track physical storage centers, capacities, locations, and supervisor logs.'}
          </p>
        </div>
        <button 
          onClick={handleAddWarehouse}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة مستودع' : 'Add Warehouse'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم المستودع، الموقع...' : 'Search by warehouse name, location...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Grid Display of Warehouses */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'جاري تحميل قائمة المستودعات...' : 'Loading warehouses list...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'لا توجد مستودعات مسجلة حالياً' : 'No warehouses registered.'}
          </div>
        ) : (
          filtered.map((w) => (
            <div key={w.id} className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between shadow-sm hover:border-primary transition-all text-start relative group">
              <button 
                onClick={() => handleDelete(w.id)}
                className="absolute top-4 right-4 p-1.5 text-sidebar-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded border border-transparent transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                title="Delete Warehouse"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <WhIcon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-extrabold text-base text-foreground mt-2">{w.name}</h3>
                
                <div className="flex items-center gap-2 text-xs text-sidebar-foreground mt-1 font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{w.location || (lang === 'ar' ? 'غير محدد' : 'Not specified')}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 mt-5 flex justify-between items-center text-xs">
                <span className="text-sidebar-foreground font-semibold">{lang === 'ar' ? 'السعة الاستيعابية:' : 'Volume Capacity:'}</span>
                <span className="font-mono font-bold text-foreground">{w.capacity} units</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
