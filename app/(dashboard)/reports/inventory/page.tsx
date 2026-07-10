'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  Package, 
  DollarSign, 
  AlertTriangle, 
  Archive 
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost_price: number;
  stock: number;
  category: string;
}

export default function InventoryReportsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalProducts: 0,
    totalStockQty: 0,
    stockValuation: 0,
    outOfStockCount: 0
  });

  const [categoryDistribution, setCategoryDistribution] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);

  async function loadReports() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', user.companyId);

      if (error) throw error;

      const list = products || [];

      let totalProducts = list.length;
      let totalStockQty = 0;
      let stockValuation = 0;
      let outOfStockCount = 0;

      const categoryStock: Record<string, number> = {};
      const lowStockList: Product[] = [];

      list.forEach((p: any) => {
        const stock = Number(p.stock) || 0;
        const price = Number(p.price) || 0;
        const cost = Number(p.cost_price) || price; // Fallback to selling price if cost is empty
        
        totalStockQty += stock;
        stockValuation += stock * cost;

        if (stock === 0) {
          outOfStockCount++;
        }

        if (stock > 0 && stock <= 10) {
          lowStockList.push({
            id: p.id,
            name: p.name,
            sku: p.sku || '',
            price,
            cost_price: cost,
            stock,
            category: p.category || 'General'
          });
        }

        const cat = p.category || (lang === 'ar' ? 'عام' : 'General');
        categoryStock[cat] = (categoryStock[cat] || 0) + stock;
      });

      const chartCategory = Object.keys(categoryStock).map(cat => ({
        category: cat,
        Stock: categoryStock[cat]
      }));

      setMetrics({
        totalProducts,
        totalStockQty,
        stockValuation,
        outOfStockCount
      });
      setCategoryDistribution(chartCategory);
      setLowStockProducts(lowStockList.slice(0, 10)); // Top 10 low stock items

    } catch (err) {
      console.error('Failed to compile inventory statistics:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      loadReports();
    }
  }, [user?.companyId]);

  if (loading) {
    return (
      <div className="w-full text-center p-8 text-sidebar-foreground font-semibold">
        {lang === 'ar' ? 'جاري تحميل تحليلات المستودعات وقيمة المخزون...' : 'Analyzing stock items and computing asset valuations...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center text-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'تقارير وتحليلات المخازن والمستودعات' : 'Inventory & Stock Analytics'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'حساب القيمة الدفترية الكلية للمخزون استناداً لتكلفة الشراء ورصد الأصناف شحيحة الكمية.' : 'Evaluate overall stock asset values, monitor low stock items, and audit inventory distributions.'}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <Package className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي عدد المنتجات' : 'Unique SKUs'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.totalProducts}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <Archive className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي كمية المخزون' : 'Total Stock Qty'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.totalStockQty} {lang === 'ar' ? 'قطعة' : 'units'}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'القيمة الدفترية للمخزون' : 'Inventory Asset Value'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.stockValuation.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'أصناف غير متوفرة (نفذت)' : 'Out of Stock SKUs'}</span>
            <span className="text-xl font-bold font-mono text-rose-500 mt-1">{metrics.outOfStockCount}</span>
          </div>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-start">
        <div className="bg-card border border-border rounded-lg p-5 lg:col-span-2 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'كمية المخزون حسب التصنيف' : 'Stock Level by Product Category'}</h3>
          <div className="w-full h-[320px]">
            {categoryDistribution.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-sidebar-foreground">
                {lang === 'ar' ? 'لا توجد منتجات مسجلة بالمستودعات' : 'No items recorded.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="category" stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '4px' }} />
                  <Bar dataKey="Stock" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground flex items-center gap-2 text-amber-500">
            <AlertTriangle className="w-5 h-5" />
            <span>{lang === 'ar' ? 'أصناف قريبة من النفاد' : 'Low Stock Alerts'}</span>
          </h3>
          <div className="flex-1 overflow-y-auto">
            {lowStockProducts.length === 0 ? (
              <div className="text-xs text-sidebar-foreground text-center py-8">{lang === 'ar' ? 'جميع مستويات المخزون ممتازة' : 'All stock levels are optimal.'}</div>
            ) : (
              <ul className="flex flex-col gap-4">
                {lowStockProducts.map((p) => (
                  <li key={p.id} className="flex justify-between items-center border-b border-border/40 pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-col text-start">
                      <span className="font-bold text-foreground text-sm">{p.name}</span>
                      <span className="text-[10px] text-sidebar-foreground mt-0.5">SKU: {p.sku || '-'} | Category: {p.category}</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-rose-500 bg-rose-500/10 px-2.5 py-0.5 rounded-full">{p.stock} units left</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
