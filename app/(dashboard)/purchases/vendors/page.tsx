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
  Edit, 
  Check, 
  X,
  Users,
  Building,
  Mail,
  Phone
} from 'lucide-react';

interface Vendor {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  balance: number;
}

export default function VendorsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editVendorId, setEditVendorId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(0);

  async function fetchVendors() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching suppliers:', error);
      } else {
        const adapted = (data || []).map((v: any) => ({
          id: v.id,
          name: v.name,
          email: v.email || '',
          phone: v.phone || '',
          address: v.address || '',
          balance: Number(v.balance) || 0
        }));
        setVendors(adapted);
      }
    } catch (err) {
      console.error('Suppliers fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchVendors();
    }
  }, [user?.companyId]);

  const handleOpenAddModal = () => {
    setEditMode(false);
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setBalance(0);
    setModalOpen(true);
  };

  const handleOpenEditModal = (v: Vendor) => {
    setEditMode(true);
    setEditVendorId(v.id);
    setName(v.name);
    setEmail(v.email || '');
    setPhone(v.phone || '');
    setAddress(v.address || '');
    setBalance(v.balance);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.companyId) return;

    try {
      if (editMode) {
        const { error } = await supabase
          .from('suppliers')
          .update({
            name,
            email: email || null,
            phone: phone || null,
            address: address || null,
            balance,
            updated_at: new Date().toISOString()
          })
          .eq('id', editVendorId);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'مكتمل!' : 'Success!', lang === 'ar' ? 'تم تعديل بيانات المورد بنجاح.' : 'Vendor updated successfully.', 'success');
      } else {
        const { error } = await supabase
          .from('suppliers')
          .insert({
            company_id: user.companyId,
            name,
            email: email || null,
            phone: phone || null,
            address: address || null,
            balance,
            created_by: user.id
          });

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'مكتمل!' : 'Success!', lang === 'ar' ? 'تم إضافة المورد بنجاح.' : 'Vendor profile added.', 'success');
      }
      setModalOpen(false);
      fetchVendors();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم حذف هذا المورد وتصفير أرصدته المعلقة!' : 'You will delete this vendor profile permanently!',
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
          .from('suppliers')
          .delete()
          .eq('id', id);

        if (error) throw error;
        Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم مسح سجل المورد.' : 'Vendor profile deleted.', 'success');
        fetchVendors();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = (vendors || []).filter(v => {
    const term = (search || '').toLowerCase();
    return (
      (v.name || '').toLowerCase().includes(term) ||
      (v.phone && String(v.phone).includes(search)) ||
      (v.email && (v.email || '').toLowerCase().includes(term))
    );
  });

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'إدارة الموردين والشركات' : 'Vendors Registry'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تسجيل الموردين المعتمدين لمواد عوازل 3M والنانو، ومطابقة الأرصدة والمدفوعات الآجلة.' : 'Track verified suppliers of raw materials, trade accounts, and balance sheets.'}
          </p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة مورد جديد' : 'New Vendor'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم المورد، البريد، أو الجوال...' : 'Search by vendor name, email, or phone...'} 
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
                <th className="p-4">{lang === 'ar' ? 'اسم المورد' : 'Vendor Name'}</th>
                <th className="p-4">{lang === 'ar' ? 'رقم الاتصال' : 'Phone'}</th>
                <th className="p-4">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}</th>
                <th className="p-4">{lang === 'ar' ? 'العنوان' : 'Address'}</th>
                <th className="p-4">{lang === 'ar' ? 'الرصيد المستحق' : 'Outstanding Balance'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة الموردين...' : 'Loading vendors list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد نتائج مطابقة' : 'No vendors registered.'}
                  </td>
                </tr>
              ) : (
                filtered.map((v) => {
                  const supplierName = v.name || (lang === 'ar' ? 'مورد' : 'Supplier');
                  const avatarText = supplierName.split(' ').filter(Boolean).map(w => w[0] || '').join('').substring(0, 2).toUpperCase();

                  return (
                    <tr key={v.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {avatarText}
                          </div>
                          <span className="font-bold text-foreground">{v.name || (lang === 'ar' ? 'مورد' : 'Supplier')}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sidebar-foreground font-semibold">{v.phone || '-'}</td>
                      <td className="p-4 text-sidebar-foreground">{v.email || '-'}</td>
                      <td className="p-4 text-sidebar-foreground font-semibold">{v.address || '-'}</td>
                      <td className="p-4 font-mono font-bold text-rose-500">
                        {v.balance.toFixed(2)} SAR
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenEditModal(v)}
                            className="p-1.5 border border-border rounded hover:bg-background text-primary hover:border-primary transition-all cursor-pointer"
                            title="Edit Vendor"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDelete(v.id)}
                            className="p-1.5 border border-border rounded hover:bg-red-500/10 text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer"
                            title="Delete Vendor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in select-none">
          <div className="bg-card border border-border rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-slide-up text-start">
            <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-background/50">
              <h3 className="font-display font-extrabold text-lg text-foreground">
                {editMode ? (lang === 'ar' ? 'تعديل بيانات المورد' : 'Edit Vendor profile') : (lang === 'ar' ? 'تسجيل مورد جديد' : 'New Vendor profile')}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-sidebar-foreground hover:text-foreground cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'اسم المورد' : 'Vendor / Company Name'}</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-semibold"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  placeholder="vendor@company.com"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'رقم الهاتف / الجوال' : 'Phone / Mobile'}</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  placeholder="+966 5..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'العنوان' : 'Address'}</label>
                <input 
                  type="text" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  placeholder="City, District..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'الرصيد الافتتاحي المستحق' : 'Opening Outstanding balance (SAR)'}</label>
                <input 
                  type="number" 
                  value={balance} 
                  onChange={(e) => setBalance(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-border pt-4 mt-2 bg-background/10">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-border text-xs rounded-sm hover:bg-background cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-primary text-white hover:bg-primary-hover font-bold text-xs rounded-sm cursor-pointer"
                >
                  {editMode ? (lang === 'ar' ? 'حفظ التعديلات' : 'Save Changes') : (lang === 'ar' ? 'تسجيل المورد' : 'Record Profile')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
