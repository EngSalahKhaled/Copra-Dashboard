'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import { 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  Wallet, 
  FileText, 
  Users, 
  History,
  ArrowDownRight,
  ArrowUpRight
} from 'lucide-react';

interface Account {
  id: string;
  name: string;
  balance: number;
}

interface Invoice {
  id: string;
  client: string;
  total: number;
  date: string;
  status: string;
}

interface Payment {
  id: string;
  amount: number;
  date: string;
  method: string;
  customer_name?: string;
  invoice_id?: string;
}

interface Product {
  id: string;
  name: string;
  stock: number;
  price: number;
}

interface AuditLog {
  id: string;
  action: string;
  createdAt: string;
  user?: { name: string; role: string } | null;
}

export default function Dashboard() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [loading, setLoading] = useState(true);
  const [treasuryBalance, setTreasuryBalance] = useState(0);
  const [todaySales, setTodaySales] = useState(0);
  const [monthlySales, setMonthlySales] = useState(0);
  const [outstandingSales, setOutstandingSales] = useState(0);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [recentActivities, setRecentActivities] = useState<AuditLog[]>([]);

  useEffect(() => {
    async function loadDashboardMetrics() {
      if (!user?.companyId) return;
      setLoading(true);
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const currentMonth = todayStr.substring(0, 7); // YYYY-MM

        // 1. Fetch Accounts (Treasury)
        const { data: accounts } = await supabase
          .from('accounts')
          .select('id, name, balance')
          .eq('company_id', user.companyId);
        
        const totalTreasury = (accounts || []).reduce((sum: number, a: any) => sum + (Number(a.balance) || 0), 0);
        setTreasuryBalance(totalTreasury);

        // 2. Fetch Invoices
        const { data: invoices } = await supabase
          .from('invoices')
          .select('id, client, total, date, status')
          .eq('company_id', user.companyId);

        let tSales = 0;
        let mSales = 0;
        let oSales = 0;

        (invoices || []).forEach((inv: any) => {
          const amt = Number(inv.total) || 0;
          if (inv.date === todayStr) {
            tSales += amt;
          }
          if (inv.date && inv.date.startsWith(currentMonth)) {
            mSales += amt;
          }
          if (inv.status !== 'Paid') {
            oSales += amt;
          }
        });

        setTodaySales(tSales);
        setMonthlySales(mSales);
        setOutstandingSales(oSales);

        // 3. Fetch Payments (Reconciliation)
        const { data: payments } = await supabase
          .from('payments')
          .select(`
            id,
            amount,
            date,
            method,
            invoice_id,
            customers (
              name
            )
          `)
          .eq('company_id', user.companyId)
          .order('created_at', { ascending: false })
          .limit(5);

        const adaptedPayments = (payments || []).map((pay: any) => ({
          id: pay.id,
          amount: Number(pay.amount) || 0,
          date: pay.date,
          method: pay.method,
          customer_name: pay.customers?.name || (lang === 'ar' ? 'عميل عام' : 'General customer'),
          invoice_id: pay.invoice_id
        }));
        setRecentPayments(adaptedPayments);

        // 4. Fetch Low Stock Products (stock <= 5)
        const { data: products } = await supabase
          .from('products')
          .select('id, name, stock, price')
          .eq('company_id', user.companyId);

        const lowStock = (products || [])
          .map((p: any) => ({
            id: p.id,
            name: p.name,
            stock: Number(p.stock) || 0,
            price: Number(p.price) || 0
          }))
          .filter((p: Product) => p.stock <= 5);
        setLowStockProducts(lowStock);

        // 5. Fetch Recent Activities (Audit Log)
        const { data: logs } = await supabase
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);

        setRecentActivities(logs || []);

      } catch (err) {
        console.error('Failed to load dashboard parameters:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardMetrics();
  }, [user?.companyId, lang]);

  if (loading) {
    return (
      <div className="w-full text-center p-12 text-sidebar-foreground font-semibold">
        {lang === 'ar' ? 'جاري تحميل لوحة العمليات المالية والمخزنية...' : 'Compiling operational enterprise datasets...'}
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      
      {/* Welcome header */}
      <div className="flex flex-col gap-1 text-start">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'لوحة العمليات والرقابة المباشرة' : 'ERP Operations Dashboard'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' 
            ? `مرحباً بك مجدداً، ${user?.name || 'Salah Khaled'}! إليك تقرير الرقابة المباشرة لنظام نماء ERP.`
            : `Welcome back, ${user?.name || 'Salah Khaled'}! Here is your realtime ERP monitor.`}
        </p>
      </div>

      {/* Grid Cards Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Treasury Balance */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              {lang === 'ar' ? 'السيولة المتاحة بالخزائن' : 'Liquid Treasury'}
            </span>
            <span className="text-2xl font-extrabold text-foreground font-mono">
              {treasuryBalance.toFixed(2)} SAR
            </span>
            <span className="text-[10px] text-sidebar-foreground">
              {lang === 'ar' ? 'الأرصدة الجارية المجمعة' : 'Consolidated cash safes'}
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-teal-500/10 text-teal-600 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        {/* Today's Sales */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              {lang === 'ar' ? 'مبيعات اليوم' : "Today's Sales"}
            </span>
            <span className="text-2xl font-extrabold text-foreground font-mono">
              {todaySales.toFixed(2)} SAR
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'حركات الفواتير المعتمدة' : 'Approved invoice total'}</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-blue-500/10 text-primary flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Monthly Sales */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              {lang === 'ar' ? 'مبيعات الشهر الحالي' : 'Monthly Sales'}
            </span>
            <span className="text-2xl font-extrabold text-foreground font-mono">
              {monthlySales.toFixed(2)} SAR
            </span>
            <span className="text-[10px] text-sidebar-foreground">
              {lang === 'ar' ? 'تراكمي مبيعات الشهر' : 'Cumulative month-to-date'}
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Outstanding Invoices */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              {lang === 'ar' ? 'الفواتير غير المحصلة' : 'Outstanding Invoices'}
            </span>
            <span className="text-2xl font-extrabold text-rose-500 font-mono">
              {outstandingSales.toFixed(2)} SAR
            </span>
            <span className="text-[10px] text-sidebar-foreground">
              {lang === 'ar' ? 'ذمم مدينة مستحقة' : 'Outstanding trade receivables'}
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Reconciliations & Inventory Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-start">
        
        {/* Low Stock Alerts */}
        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <span>{lang === 'ar' ? 'تنبيهات نواقص المخزون' : 'Low Stock Inventory Alerts'}</span>
          </h3>
          
          <div className="flex flex-col gap-2">
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-sidebar-foreground py-4 text-center">
                {lang === 'ar' ? 'لا توجد منتجات منخفضة المخزون حالياً.' : 'All stock levels conform to safety margins.'}
              </p>
            ) : (
              lowStockProducts.map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 bg-amber-500/5 border border-amber-500/15 rounded text-xs">
                  <div>
                    <span className="font-bold text-foreground">{p.name}</span>
                    <p className="text-[10px] text-sidebar-foreground mt-0.5">Price: {p.price.toFixed(2)} SAR</p>
                  </div>
                  <span className="font-mono font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">
                    {p.stock === 0 ? (lang === 'ar' ? 'نفذت الكمية' : 'Out of Stock') : `${p.stock} units`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Treasury Transactions */}
        <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-base text-foreground flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-500" />
            <span>{lang === 'ar' ? 'أحدث حركات المقبوضات' : 'Recent Treasury Deposits'}</span>
          </h3>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs border-collapse text-start">
              <thead>
                <tr className="border-b border-border bg-background/50 text-sidebar-foreground font-bold">
                  <th className="p-2.5">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="p-2.5">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                  <th className="p-2.5">{lang === 'ar' ? 'طريقة السداد' : 'Method'}</th>
                  <th className="p-2.5">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-sidebar-foreground">
                      {lang === 'ar' ? 'لا توجد حركات سداد مؤخراً.' : 'No deposits recorded.'}
                    </td>
                  </tr>
                ) : (
                  recentPayments.map(p => (
                    <tr key={p.id} className="border-b border-border/30 hover:bg-background/20">
                      <td className="p-2.5 text-sidebar-foreground font-mono">{p.date}</td>
                      <td className="p-2.5 font-bold text-foreground">{p.customer_name}</td>
                      <td className="p-2.5 font-semibold text-sidebar-foreground">{p.method}</td>
                      <td className="p-2.5 font-mono font-bold text-emerald-500">+{p.amount.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Recent Activity audit trail */}
      <div className="bg-card border border-border rounded-lg shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-border text-start">
          <h3 className="font-display font-extrabold text-base text-foreground flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <span>{lang === 'ar' ? 'سجل العمليات والرقابة الحية للعمليات (نماء ERP)' : 'Audit Trail & Operations Ledger'}</span>
          </h3>
        </div>
        
        <div className="divide-y divide-border/50 text-start text-xs">
          {recentActivities.length === 0 ? (
            <div className="p-4 text-center text-sidebar-foreground">
              {lang === 'ar' ? 'لا توجد سجلات عمليات بالنظام حالياً.' : 'No audit trail logs cataloged.'}
            </div>
          ) : (
            recentActivities.map(log => (
              <div key={log.id} className="p-4 hover:bg-background/20 flex justify-between items-center gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-foreground">{log.action}</span>
                  <span className="text-[10px] text-sidebar-foreground">
                    {lang === 'ar' ? 'منفذ العملية:' : 'Operator:'} <strong>{log.user?.name || 'Salah Khaled'}</strong> ({log.user?.role || 'Super Admin'})
                  </span>
                </div>
                <span className="text-[10px] text-sidebar-foreground font-mono flex-shrink-0">
                  {log.createdAt ? log.createdAt.substring(0, 16).replace('T', ' ') : ''}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
