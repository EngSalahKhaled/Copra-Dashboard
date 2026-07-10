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
  FolderTree
} from 'lucide-react';

interface CostCenter {
  id: string;
  code: string;
  name: string;
  created_at: string;
}

export default function CostCentersPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [centers, setCenters] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchCenters() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('cost_centers')
        .select('*')
        .eq('company_id', user.companyId)
        .order('code', { ascending: true });

      if (error) {
        console.error('Error fetching cost centers:', error);
      } else {
        setCenters(data || []);
      }
    } catch (err) {
      console.error('Cost centers exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchCenters();
    }
  }, [user?.companyId]);

  const handleAddCenter = async () => {
    if (!user?.companyId) return;

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إضافة مركز تكلفة جديد' : 'New Cost Center',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'كود المركز' : 'Center Code'}</label>
          <input id="swal-code" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. CC-100..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'اسم مركز التكلفة' : 'Cost Center Name'}</label>
          <input id="swal-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Riyadh Branch, Marketing..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'إنشاء' : 'Create',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          code: (document.getElementById('swal-code') as HTMLInputElement).value.trim(),
          name: (document.getElementById('swal-name') as HTMLInputElement).value.trim()
        };
      }
    });

    if (formValues) {
      const { code, name } = formValues;
      if (!code || !name) {
        Swal.fire(lang === 'ar' ? 'تنبيه!' : 'Warning', lang === 'ar' ? 'يرجى إدخال اسم وكود مركز التكلفة.' : 'Please enter code and name.', 'warning');
        return;
      }

      try {
        const { error } = await supabase
          .from('cost_centers')
          .insert({
            company_id: user.companyId,
            code: code,
            name: name,
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'تم الحفظ!' : 'Success!',
          lang === 'ar' ? 'تم إنشاء مركز التكلفة بنجاح.' : 'Cost center created successfully.',
          'success'
        );
        fetchCenters();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم مسح مركز التكلفة من الدفاتر تماماً!' : 'You will delete this cost center ledger permanently!',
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
          .from('cost_centers')
          .delete()
          .eq('id', id);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم مسح مركز التكلفة.' : 'Cost center deleted.', 'success');
        fetchCenters();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = centers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'مراكز التكلفة' : 'Cost Centers'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تقسيم إيرادات ومصروفات المنشأة وتوزيعها على المشاريع، الفروع، والأقسام.' : 'Organize project profitability and distribute corporate expense overhead to separate branches.'}
          </p>
        </div>
        <button 
          onClick={handleAddCenter}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة مركز تكلفة' : 'New Cost Center'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم أو كود مركز التكلفة...' : 'Search by cost center name, code...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Grid Display of Cost Centers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold">
            {lang === 'ar' ? 'جاري تحميل مراكز التكلفة...' : 'Loading cost centers...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sidebar-foreground font-semibold border border-dashed border-border rounded">
            {lang === 'ar' ? 'لا توجد مراكز تكلفة مسجلة' : 'No cost centers recorded.'}
          </div>
        ) : (
          filtered.map((c) => (
            <div key={c.id} className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between shadow-sm hover:border-primary transition-all text-start relative group">
              <button 
                onClick={() => handleDelete(c.id)}
                className="absolute top-4 right-4 p-1.5 text-sidebar-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded border border-transparent transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                title="Delete Cost Center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <h3 className="font-display font-extrabold text-base text-foreground mt-2">{c.name}</h3>
                
                <div className="flex items-center gap-2 text-xs text-sidebar-foreground font-mono font-bold">
                  <span>Code: #{c.code}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
