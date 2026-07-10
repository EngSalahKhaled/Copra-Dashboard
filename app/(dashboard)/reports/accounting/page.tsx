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
  TrendingUp, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Percent 
} from 'lucide-react';

export default function AccountingReportsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalRevenues: 0,
    totalExpenses: 0,
    netProfit: 0,
    profitMargin: 0
  });

  const [monthlyComparison, setMonthlyComparison] = useState<any[]>([]);

  async function loadReports() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      // 1. Fetch Revenues
      const { data: revenues, error: revError } = await supabase
        .from('revenues')
        .select('*')
        .eq('company_id', user.companyId);

      if (revError) throw revError;

      // 2. Fetch Expenses
      const { data: expenses, error: expError } = await supabase
        .from('expenses')
        .select('*')
        .eq('company_id', user.companyId);

      if (expError) throw expError;

      let totalRevenues = 0;
      let totalExpenses = 0;

      const monthlyBuckets: Record<string, { Revenue: number; Expense: number }> = {};

      (revenues || []).forEach((rev: any) => {
        const amt = Number(rev.amount) || 0;
        totalRevenues += amt;
        const month = rev.date ? rev.date.substring(0, 7) : 'Unknown';
        if (!monthlyBuckets[month]) {
          monthlyBuckets[month] = { Revenue: 0, Expense: 0 };
        }
        monthlyBuckets[month].Revenue += amt;
      });

      (expenses || []).forEach((exp: any) => {
        const amt = Number(exp.amount) || 0;
        totalExpenses += amt;
        const month = exp.date ? exp.date.substring(0, 7) : 'Unknown';
        if (!monthlyBuckets[month]) {
          monthlyBuckets[month] = { Revenue: 0, Expense: 0 };
        }
        monthlyBuckets[month].Expense += amt;
      });

      // Prepare chart data
      const chartData = Object.keys(monthlyBuckets)
        .sort()
        .map(month => ({
          month,
          Revenue: monthlyBuckets[month].Revenue,
          Expense: monthlyBuckets[month].Expense
        }));

      const netProfit = totalRevenues - totalExpenses;
      const profitMargin = totalRevenues > 0 ? (netProfit / totalRevenues) * 100 : 0;

      setMetrics({
        totalRevenues,
        totalExpenses,
        netProfit,
        profitMargin
      });
      setMonthlyComparison(chartData);

    } catch (err) {
      console.error('Failed to aggregate accounting data:', err);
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
        {lang === 'ar' ? 'جاري تحميل التقارير المحاسبية والميزانيات...' : 'Compiling ledger balances and P&L charts...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center text-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'التقارير المالية والأرباح والخسائر' : 'Financial Statement & Profit & Loss'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'متابعة صافي الأرباح، نسب الهوامش الربحية، ومقارنة المقبوضات الشهرية بالمصروفات التشغيلية.' : 'Monitor company operating income, expense distributions, net profits, and profit margins.'}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي الإيرادات / المقبوضات' : 'Total Revenue'}</span>
            <span className="text-xl font-bold font-mono text-emerald-500 mt-1">{metrics.totalRevenues.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
            <ArrowDownRight className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي المصروفات' : 'Total Operating Expenses'}</span>
            <span className="text-xl font-bold font-mono text-rose-500 mt-1">{metrics.totalExpenses.toFixed(2)} SAR</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'صافي الربح الدفتري' : 'Net Operating Profit'}</span>
            <span className={`text-xl font-bold font-mono mt-1 ${metrics.netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {metrics.netProfit.toFixed(2)} SAR
            </span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
            <Percent className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'هامش صافي الأرباح' : 'Profit Margin (%)'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{metrics.profitMargin.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Monthly chart comparison */}
      <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4 text-start">
        <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'مقارنة المقبوضات بالمصروفات شهرياً' : 'Monthly Revenues vs. Expenses'}</h3>
        <div className="w-full h-[350px]">
          {monthlyComparison.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-xs text-sidebar-foreground">
              {lang === 'ar' ? 'لا توجد بيانات كافية للرسم البياني' : 'No revenues or expenses recorded.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparison}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '4px' }} />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="Revenue" fill="#10b981" name={lang === 'ar' ? 'الإيرادات' : 'Revenue'} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#f43f5e" name={lang === 'ar' ? 'المصروفات' : 'Expense'} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
