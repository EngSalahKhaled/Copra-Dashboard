'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { inventoryRepository } from '@/repositories/inventoryRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Filter, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  X,
  Package,
  Layers,
  Info
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost_price: number;
  stock: number;
  category: string;
  status: 'Active' | 'Draft' | 'Out of Stock';
  image_url?: string;
}

export default function ProductsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editProductId, setEditProductId] = useState('');
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'Active' | 'Draft' | 'Out of Stock'>('Active');
  const [imageUrl, setImageUrl] = useState('');

  async function fetchProducts() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      let data = await inventoryRepository.getProducts(user.companyId);

      if (categoryFilter !== 'All') {
        data = data.filter(p => p.category === categoryFilter);
      }

      // Sort by created_at descending if available, or ID
      data.sort((a, b) => {
        const timeA = a.created_at || '';
        const timeB = b.created_at || '';
        return timeB.localeCompare(timeA);
      });

      const adapted = (data || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        sku: p.sku || '',
        price: Number(p.price) || 0,
        cost_price: Number(p.cost_price) || Number(p.cost) || 0,
        stock: Number(p.stock) || 0,
        category: p.category || (lang === 'ar' ? 'عام' : 'General'),
        status: p.status || 'Active',
        image_url: p.image_url || ''
      }));
      setProducts(adapted);
    } catch (err) {
      console.error('Products fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchProducts();
    }
  }, [user?.companyId, categoryFilter]);

  const handleOpenAddModal = () => {
    setEditMode(false);
    setName('');
    setSku('');
    setPrice(0);
    setCostPrice(0);
    setStock(0);
    setCategory(lang === 'ar' ? 'عام' : 'General');
    setStatus('Active');
    setImageUrl('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditMode(true);
    setEditProductId(p.id);
    setName(p.name);
    setSku(p.sku);
    setPrice(p.price);
    setCostPrice(p.cost_price);
    setStock(p.stock);
    setCategory(p.category);
    setStatus(p.status);
    setImageUrl(p.image_url || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.companyId) return;

    try {
      if (editMode) {
        await inventoryRepository.updateProduct(editProductId, {
          name,
          sku,
          price,
          cost_price: costPrice,
          cost: costPrice,
          stock,
          category,
          status: status as any,
          image_url: imageUrl || undefined
        });

        Swal.fire(lang === 'ar' ? 'مكتمل!' : 'Success!', lang === 'ar' ? 'تم تعديل بيانات المنتج بنجاح.' : 'Product updated successfully.', 'success');
      } else {
        const prodId = sku || 'PROD-' + Math.floor(10000 + Math.random() * 90000).toString();
        await inventoryRepository.createProduct({
          id: prodId,
          company_id: user.companyId || 'mock-company-001',
          name,
          name_en: name,
          sku: sku || prodId,
          price,
          cost: costPrice,
          cost_price: costPrice,
          stock,
          min_stock: 5,
          warehouse_id: 'wh-001',
          currency: 'SAR',
          tax_rate: 15,
          category,
          status: status as any,
          image_url: imageUrl || undefined,
          description: '',
          unit: lang === 'ar' ? 'وحدة' : 'unit'
        } as any);

        Swal.fire(lang === 'ar' ? 'مكتمل!' : 'Success!', lang === 'ar' ? 'تم إضافة المنتج الجديد.' : 'Product registered successfully.', 'success');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: lang === 'ar' ? 'هل أنت متأكد؟' : 'Are you sure?',
      text: lang === 'ar' ? 'سيتم حذف هذا المنتج نهائياً من المستودع!' : 'You will not be able to revert this product record!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3085d6',
      confirmButtonText: lang === 'ar' ? 'نعم، احذف!' : 'Yes, delete!',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        const deleted = await inventoryRepository.deleteProduct(id);
        if (deleted) {
          Swal.fire(lang === 'ar' ? 'تم الحذف!' : 'Deleted!', lang === 'ar' ? 'تم مسح سجل المنتج.' : 'Product record deleted.', 'success');
          fetchProducts();
        }
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to delete', 'error');
      }
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  // Get unique categories for filter
  const categories = Array.from(new Set(products.map(p => p.category)));

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'إدارة خدمات 3M والمنتجات' : 'Products & Services Catalogue'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إضافة خدمات تلميع، عوازل حرارية، PPF، وجرد كميات المواد المتوفرة بالمستودعات.' : 'Register 3M services, glass coatings, body films, and manage real-time inventory.'}
          </p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة خدمة / منتج' : 'Add Product'}</span>
        </button>
      </div>

      {/* Searching and Filters */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center relative flex-1 min-w-[280px]">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم المنتج، كود الباركود SKU...' : 'Search by product name, SKU barcode...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sidebar-foreground" />
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2.5 bg-background border border-border rounded-sm text-sm text-sidebar-foreground outline-none focus:border-primary font-semibold"
          >
            <option value="All">{lang === 'ar' ? 'جميع التصنيفات' : 'All Categories'}</option>
            {categories.map((c, idx) => (
              <option key={idx} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table grid */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">{lang === 'ar' ? 'الرمز (SKU)' : 'SKU / Barcode'}</th>
                <th className="p-4">{lang === 'ar' ? 'الاسم' : 'Product Name'}</th>
                <th className="p-4">{lang === 'ar' ? 'سعر البيع' : 'Selling Price'}</th>
                <th className="p-4">{lang === 'ar' ? 'التكلفة' : 'Cost Price'}</th>
                <th className="p-4">{lang === 'ar' ? 'الكمية الحالية' : 'Stock Value'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قائمة المنتجات...' : 'Loading catalogue list...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد منتجات مسجلة' : 'No items found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  let badgeClass = 'bg-emerald-500/10 text-emerald-500';
                  if (p.status === 'Draft') badgeClass = 'bg-amber-500/10 text-amber-500';
                  else if (p.status === 'Out of Stock') badgeClass = 'bg-rose-500/10 text-rose-500';

                  const avatarText = p.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

                  return (
                    <tr key={p.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                      <td className="p-4 font-mono font-bold text-foreground">{p.sku || '#N/A'}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-blue-500/20 to-primary/20 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {p.image_url ? (
                              <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              avatarText
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-foreground">{p.name}</span>
                            <span className="text-[10px] text-sidebar-foreground font-semibold uppercase">{p.category}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono font-bold text-primary">{p.price.toFixed(2)} SAR</td>
                      <td className="p-4 font-mono font-bold text-sidebar-foreground">{p.cost_price.toFixed(2)} SAR</td>
                      <td className="p-4 font-mono font-bold">
                        <span className={p.stock <= 5 ? 'text-amber-500 font-extrabold' : 'text-foreground'}>
                          {p.stock} {lang === 'ar' ? 'وحدة' : 'units'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeClass}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 border border-border rounded hover:bg-background text-primary hover:border-primary transition-all cursor-pointer"
                            title="Edit Item"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 border border-border rounded hover:bg-red-500/10 text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer"
                            title="Delete Item"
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
          <div className="bg-card border border-border rounded-lg shadow-xl w-full max-w-lg overflow-hidden animate-slide-up text-start">
            <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-background/50">
              <h3 className="font-display font-extrabold text-lg text-foreground">
                {editMode ? (lang === 'ar' ? 'تعديل بيانات الخدمة / المنتج' : 'Edit Product details') : (lang === 'ar' ? 'تسجيل خدمة / منتج جديد' : 'Register New Item')}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-sidebar-foreground hover:text-foreground cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'الاسم' : 'Item Name'}</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-semibold"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'رمز SKU / الباركود' : 'SKU / Barcode'}</label>
                  <input 
                    type="text" 
                    value={sku} 
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-mono"
                    placeholder="e.g. 3M-CS-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'سعر البيع' : 'Selling Price'}</label>
                  <input 
                    type="number" 
                    value={price} 
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'سعر التكلفة' : 'Cost Price'}</label>
                  <input 
                    type="number" 
                    value={costPrice} 
                    onChange={(e) => setCostPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'الكمية الافتتاحية' : 'Stock units'}</label>
                  <input 
                    type="number" 
                    value={stock} 
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-mono font-bold"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'التصنيف' : 'Category'}</label>
                  <input 
                    type="text" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-semibold"
                    placeholder="e.g. PPF, Nanoceramic, Coating"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'الحالة' : 'Status'}</label>
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none font-semibold"
                  >
                    <option value="Active">{lang === 'ar' ? 'نشط' : 'Active'}</option>
                    <option value="Draft">{lang === 'ar' ? 'مسودة' : 'Draft'}</option>
                    <option value="Out of Stock">{lang === 'ar' ? 'غير متوفر' : 'Out of Stock'}</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">{lang === 'ar' ? 'رابط صورة المنتج (اختياري)' : 'Product Image URL (Optional)'}</label>
                <input 
                  type="text" 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  placeholder="https://..."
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
                  {editMode ? (lang === 'ar' ? 'حفظ التعديلات' : 'Save Changes') : (lang === 'ar' ? 'إضافة المنتج' : 'Add Item')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
