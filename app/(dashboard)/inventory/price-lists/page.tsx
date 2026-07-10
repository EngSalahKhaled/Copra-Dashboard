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
  DollarSign,
  Tag
} from 'lucide-react';

interface PriceList {
  id: string;
  name: string;
  target: string;
  adjustment: string;
  validity: string;
  status: string;
}

export default function PriceListsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchPriceLists() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('price_lists')
        .select('*')
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching price lists:', error);
      } else {
        const adapted = (data || []).map((pl: any) => ({
          id: pl.id,
          name: pl.name,
          target: pl.target || '',
          adjustment: pl.adjustment || '',
          validity: pl.validity || '',
          status: pl.status || 'Active'
        }));
        setPriceLists(adapted);
      }
    } catch (err) {
      console.error('Price lists fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchPriceLists();
    }
  }, [user?.companyId]);

  const handleAddPriceList = async () => {
    if (!user?.companyId) return;

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'إنشاء قائمة أسعار جديدة' : 'New Price List',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اسم قائمة الأسعار' : 'Price List Name'}</label>
          <input id="swal-pl-name" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Winter Sale VIP..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'الفئة المستهدفة' : 'Target Category'}</label>
          <input id="swal-pl-target" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. Regular Customers..." />
          <label style="font-size: 12px; font-weight: bold; margin-top: 10px;">${lang === 'ar' ? 'معدل التعديل (خصم/زيادة)' : 'Adjustment'}</label>
          <input id="swal-pl-adjustment" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;" placeholder="e.g. 10% Discount..." />
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'حفظ' : 'Save',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return {
          name: (document.getElementById('swal-pl-name') as HTMLInputElement).value.trim(),
          target: (document.getElementById('swal-pl-target') as HTMLInputElement).value.trim(),
          adjustment: (document.getElementById('swal-pl-adjustment') as HTMLInputElement).value.trim()
        };
      }
    });

    if (formValues) {
      const { name, target, adjustment } = formValues;
      if (!name || !adjustment) {
        Swal.fire(lang === 'ar' ? 'تنبيه!' : 'Warning', lang === 'ar' ? 'يرجى ملء الحقول الضرورية.' : 'Please fill required fields.', 'warning');
        return;
      }

      try {
        const valDate = new Date();
        valDate.setDate(valDate.getDate() + 90); // valid for 90 days

        const { error } = await supabase
          .from('price_lists')
          .insert({
            company_id: user.companyId,
            name: name,
            target: target,
            adjustment: adjustment,
            validity: valDate.toISOString().split('T')[0],
            status: 'Active',
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'تم الحفظ!' : 'Success!',
          lang === 'ar' ? 'تم تفعيل قائمة الأسعار الجديدة.' : 'Price list created and activated.',
          'success'
        );
        fetchPriceLists();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم تعطيل هذه القائمة نهائياً!' : 'You will delete this pricing list permanently!',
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
          .from('price_lists')
          .delete()
          .eq('id', id);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'تم الحفظ!' : 'Success!', lang === 'ar' ? 'تم حذف القائمة.' : 'Deleted.', 'success');
        fetchPriceLists();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = priceLists.filter(pl =>
    pl.name.toLowerCase().includes(search.toLowerCase()) ||
    pl.target.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'قوائم أسعار المنتجات والخدمات' : 'Price Lists'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إصدار قوائم تسعير مخصصة لكبار العملاء أو مواسم العروض والتخفيضات.' : 'Setup custom pricing grids for corporate accounts, volume clients, or seasonal sales.'}
          </p>
        </div>
        <button 
          onClick={handleAddPriceList}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء قائمة أسعار' : 'New Price List'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم القائمة، الفئة المستهدفة...' : 'Search by price list name, target...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'القائمة' : 'List Name'}</th>
                <th className="p-4">{lang === 'ar' ? 'الفئة المستهدفة' : 'Target Category'}</th>
                <th className="p-4">{lang === 'ar' ? 'الخصم / الزيادة' : 'Adjustment'}</th>
                <th className="p-4">{lang === 'ar' ? 'تاريخ الصلاحية' : 'Expiry Date'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قوائم الأسعار...' : 'Loading price lists...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد قوائم أسعار مسجلة' : 'No price lists found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((pl) => (
                  <tr key={pl.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-bold text-foreground">{pl.name}</td>
                    <td className="p-4 font-semibold">{pl.target}</td>
                    <td className="p-4 font-mono font-bold text-emerald-500">{pl.adjustment}</td>
                    <td className="p-4 text-sidebar-foreground font-semibold">{pl.validity}</td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                        {pl.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDelete(pl.id)}
                        className="p-1.5 border border-border rounded hover:bg-red-500/10 text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer"
                        title="Delete List"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
