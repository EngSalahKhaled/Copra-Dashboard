'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingDown, 
  ShoppingBag, 
  CheckSquare, 
  Clock, 
  XCircle 
} from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#ef4444'];

export default function PurchaseReportsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalSpending: 0,
    completedOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0
  });

  const [monthlySpending, setMonthlySpending] = useState<any[]>([]);
  const [statusBreakup, setStatusBreakup] = useState<any[]>([]);

  async function loadReports() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data: purchaseOrders, error } = await supabase
        .from('purchase_orders')
        .select('*')
        .eq('company_id', user.companyId);

      if (error) throw error;

      const list = purchaseOrders || [];
      
      let totalSpending = 0;
      let completedOrders = 0;
      let pendingOrders = 0;
      let cancelledOrders = 0;

      const monthlyBuckets: Record<string, number> = {};
      const statusCounts: Record<string, number> = {};

      list.forEach((ord: any) => {
        const amt = Number(ord.total) || 0;
        
        if (ord.status === 'Received') {
          completedOrders++;
          totalSpending += amt; // Add to cost if received successfully
        } else if (ord.status === 'Pending') {
          pendingOrders++;
        } else {
          cancelledOrders++;
        }

        statusCounts[ord.status] = (statusCounts[ord.status] || 0) + 1;

        const monthKey = ord.date ? ord.date.substring(0, 7) : 'Unknown';
        monthlyBuckets[monthKey] = (monthlyBuckets[monthKey] || 0) + amt;
      });

      const chartMonthly = Object.keys(monthlyBuckets)
        .sort()
        .map(key => ({
          month: key,
          Purchases: monthlyBuckets[key]
        }));

      const chartStatus = Object.keys(statusCounts).map(key => ({
        name: key,
        value: statusCounts[key]
      }));

      setMetrics({
        totalSpending,
        completedOrders,
        pendingOrders,
        cancelledOrders
      });
      setMonthlySpending(chartMonthly);
      setStatusBreakup(chartStatus);

    } catch (err) {
      console.error('Failed to aggregate purchase metrics:', err);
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
        {lang === 'ar' ? 'جاري تحميل تقارير المشتريات وتحليل البيانات...' : 'Analyzing supplier invoices and purchase orders...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center text-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'تقارير المشتريات والموردين' : 'Purchases & Expenses Analytics'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'تتبع إجمالي النفقات والمشتريات المستلمة والموردين وتحليل هيكلية تكاليف التوريد.' : 'Track total procurement spending, purchase orders completion, and vendor bills.'}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي الإنفاق المعتمد' : 'Total Spending'}</span>
            <span className="text-xl font-bold font-mono text-rose-500 mt-1">{metrics.totalSpending.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'طلبات مكتملة الاستلام' : 'Received Orders'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.completedOrders}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'طلبات قيد الانتظار' : 'Pending Orders'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.pendingOrders}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-slate-500/10 rounded-lg text-slate-500">
            <XCircle className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'طلبات ملغاة' : 'Cancelled Orders'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.cancelledOrders}</span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-start">
        <div className="bg-card border border-border rounded-lg p-5 lg:col-span-2 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'منحنى الإنفاق الشهري للتوريد' : 'Monthly Supply Spending Trend'}</h3>
          <div className="w-full h-[320px]">
            {monthlySpending.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-sidebar-foreground">
                {lang === 'ar' ? 'لا توجد بيانات كافية للرسم البياني' : 'No purchase orders registered.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySpending}>
                  <defs>
                    <linearGradient id="colorPurchases" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '4px' }} />
                  <Area type="monotone" dataKey="Purchases" stroke="#f43f5e" fillOpacity={1} fill="url(#colorPurchases)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'نسب حالات طلبات الشراء' : 'Purchase Orders Status'}</h3>
          <div className="w-full h-[250px] flex items-center justify-center">
            {statusBreakup.length === 0 ? (
              <div className="text-xs text-sidebar-foreground">{lang === 'ar' ? 'لا توجد طلبات بعد' : 'No purchase orders tracked.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakup}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusBreakup.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
