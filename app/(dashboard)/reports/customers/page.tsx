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
  Users, 
  DollarSign, 
  Award, 
  FileText 
} from 'lucide-react';

interface CustomerSpending {
  name: string;
  totalSpent: number;
  invoicesCount: number;
}

export default function CustomerReportsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [activeCustomersCount, setActiveCustomersCount] = useState(0);
  const [avgCustomerSpent, setAvgCustomerSpent] = useState(0);

  const [topCustomers, setTopCustomers] = useState<CustomerSpending[]>([]);

  async function loadReports() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      // 1. Fetch all customers
      const { data: customers, error: custError } = await supabase
        .from('customers')
        .select('*')
        .eq('company_id', user.companyId);

      if (custError) throw custError;

      // 2. Fetch all invoices to compute customer spendings
      const { data: invoices, error: invError } = await supabase
        .from('invoices')
        .select('*')
        .eq('company_id', user.companyId);

      if (invError) throw invError;

      const custList = customers || [];
      const invList = invoices || [];

      setTotalCustomers(custList.length);
      
      // Compute spendings grouped by client
      const spendingMap: Record<string, { totalSpent: number; count: number }> = {};

      invList.forEach((inv: any) => {
        const clientName = inv.client;
        const total = Number(inv.total) || 0;
        if (!spendingMap[clientName]) {
          spendingMap[clientName] = { totalSpent: 0, count: 0 };
        }
        spendingMap[clientName].totalSpent += total;
        spendingMap[clientName].count += 1;
      });

      // Map to list
      const spendingList: CustomerSpending[] = Object.keys(spendingMap).map(clientName => ({
        name: clientName,
        totalSpent: spendingMap[clientName].totalSpent,
        invoicesCount: spendingMap[clientName].count
      }));

      // Sort by spending descending
      spendingList.sort((a, b) => b.totalSpent - a.totalSpent);

      // Top 7 for rendering
      setTopCustomers(spendingList.slice(0, 7));

      // Calculate stats
      const activeCount = custList.filter((c: any) => c.status === 'Client' || c.status === 'Active' || !c.status).length;
      setActiveCustomersCount(activeCount);

      const totalInvoiceSales = invList.reduce((acc: number, curr: any) => acc + (Number(curr.total) || 0), 0);
      const uniqueBuyersCount = Object.keys(spendingMap).length;
      const avgSpent = uniqueBuyersCount > 0 ? totalInvoiceSales / uniqueBuyersCount : 0;
      setAvgCustomerSpent(avgSpent);

    } catch (err) {
      console.error('Failed to aggregate customer reporting analytics:', err);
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
        {lang === 'ar' ? 'جاري تحميل تحليلات العملاء والمبيعات...' : 'Compiling client retention graphs and spending maps...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center text-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'تقارير وتحليلات العملاء' : 'Customer Value Analytics'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'رصد حجم مبيعات العملاء وتحديد الشركاء الأكثر قيمة ومعدل إنفاق العميل المتوسط.' : 'Analyze client purchasing trends, highlight top accounts, and audit client lifetime values.'}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'إجمالي عدد العملاء' : 'Total Client Registry'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{totalCustomers}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <Award className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'العملاء النشطين' : 'Active Clients'}</span>
            <span className="text-xl font-bold font-mono text-emerald-500 mt-1">{activeCustomersCount}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 text-start shadow-sm">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-sidebar-foreground font-semibold">{lang === 'ar' ? 'متوسط قيمة مشتريات العميل' : 'Average Client Value'}</span>
            <span className="text-xl font-bold font-mono text-foreground mt-1">{avgCustomerSpent.toFixed(2)} SAR</span>
          </div>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-start">
        <div className="bg-card border border-border rounded-lg p-5 lg:col-span-2 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'أعلى العملاء قيمة وإنفاقاً' : 'Top Customers by Value'}</h3>
          <div className="w-full h-[320px]">
            {topCustomers.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-sidebar-foreground">
                {lang === 'ar' ? 'لا توجد فواتير نشطة لحساب إنفاق العملاء' : 'No purchase records found.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCustomers} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--sidebar-foreground))" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--sidebar-foreground))" fontSize={11} width={80} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '4px' }} />
                  <Bar dataKey="totalSpent" fill="#3b82f6" name={lang === 'ar' ? 'مجموع المشتريات' : 'Total Spent'} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground">{lang === 'ar' ? 'قائمة شرف العملاء الأكثر طلباً' : 'Top Customer Transactions'}</h3>
          <div className="flex-1 overflow-y-auto">
            {topCustomers.length === 0 ? (
              <div className="text-xs text-sidebar-foreground text-center py-8">{lang === 'ar' ? 'لا توجد حركات سداد' : 'No payments tracked.'}</div>
            ) : (
              <ul className="flex flex-col gap-4">
                {topCustomers.map((cust, idx) => (
                  <li key={idx} className="flex justify-between items-center border-b border-border/40 pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-col text-start">
                      <span className="font-bold text-foreground text-sm">{cust.name}</span>
                      <span className="text-[10px] text-sidebar-foreground mt-0.5">{cust.invoicesCount} {lang === 'ar' ? 'فاتورة' : 'invoices issued'}</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-primary">{cust.totalSpent.toFixed(2)} SAR</span>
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
