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
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  FileCheck, 
  FileWarning, 
  FileText 
} from 'lucide-react';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

export default function SalesReportsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalSales: 0,
    totalPaid: 0,
    totalUnpaid: 0,
    totalInvoicesCount: 0
  });

  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);

  async function loadReports() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data: invoices, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('company_id', user.companyId);

      if (error) throw error;

      const list = invoices || [];
      
      // Compute metrics
      let totalSales = 0;
      let totalPaid = 0;
      let totalUnpaid = 0;
      const statusCounts: Record<string, number> = {};

      // Compute monthly distribution
      const monthlyBuckets: Record<string, number> = {};

      list.forEach((inv: any) => {
        const amt = Number(inv.total) || 0;
        totalSales += amt;
        
        if (inv.status === 'Paid') {
          totalPaid += amt;
        } else {
          totalUnpaid += amt;
        }

        statusCounts[inv.status] = (statusCounts[inv.status] || 0) + 1;

        // Extract month (YYYY-MM)
        const monthKey = inv.date ? inv.date.substring(0, 7) : 'Unknown';
        monthlyBuckets[monthKey] = (monthlyBuckets[monthKey] || 0) + amt;
      });

      // Prepare Recharts format
      const chartMonthly = Object.keys(monthlyBuckets)
        .sort()
        .map(key => ({
          month: key,
          Sales: monthlyBuckets[key]
        }));

      const chartStatus = Object.keys(statusCounts).map((key, index) => ({
        name: key,
        value: statusCounts[key]
      }));

      setMetrics({
        totalSales,
        totalPaid,
        totalUnpaid,
        totalInvoicesCount: list.length
      });
      setMonthlyData(chartMonthly);
      setStatusData(chartStatus);

    } catch (err) {
      console.error('Failed to aggregate sales metrics:', err);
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
        {lang === 'ar' ? 'جاري تحميل تقارير المبيعات وتحليل البيانات...' : 'Analyzing invoice datasets and rendering graphs...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center text-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'تقارير المبيعات والفواتير' : 'Sales Analytics'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'عرض ملخص الأداء المالي، إجمالي المبيعات، ومعدلات السداد والتدفقات الشهرية.' : 'Audit fiscal sales cycles, overall corporate billable revenue, and outstanding invoices.'}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي حجم المبيعات' : 'Total Revenue'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.totalSales.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <FileCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'المبالغ المحصلة' : 'Collected Payments'}</span>
            <span className="text-xl font-bold font-mono text-emerald-500 mt-1">{metrics.totalPaid.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
            <FileWarning className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'المبالغ غير المحصلة' : 'Outstanding Balances'}</span>
            <span className="text-xl font-bold font-mono text-rose-500 mt-1">{metrics.totalUnpaid.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
            <FileText className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'عدد الفواتير الصادرة' : 'Issued Invoices'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.totalInvoicesCount}</span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-start">
        <div className="bg-card border border-border rounded-lg p-5 lg:col-span-2 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'نمو المبيعات الشهري' : 'Monthly Sales Volumes'}</h3>
          <div className="w-full h-[320px]">
            {monthlyData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-sidebar-foreground">
                {lang === 'ar' ? 'لا توجد بيانات كافية للرسم البياني' : 'No data trends registered.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '4px' }} />
                  <Bar dataKey="Sales" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'توزيع حالات الفواتير' : 'Invoices Status Breakup'}</h3>
          <div className="w-full h-[250px] flex items-center justify-center">
            {statusData.length === 0 ? (
              <div className="text-xs text-sidebar-foreground">{lang === 'ar' ? 'لا توجد فواتير بعد' : 'No invoices tracked.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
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
