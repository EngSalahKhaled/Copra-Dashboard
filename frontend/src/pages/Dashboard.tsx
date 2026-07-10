import { useState, useEffect } from 'react';
import { useLangStore } from '../store/langStore';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import Swal from 'sweetalert2';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  DollarSign, Users, ShoppingCart, TrendingUp, AlertTriangle, Play 
} from 'lucide-react';

interface Order {
  id: string;
  customer: string;
  email: string;
  total: number;
  status: string;
  date: string;
}

export default function Dashboard() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0.0,
    netProfit: 0.0,
    aov: 0.0
  });

  const [revenueData, setRevenueData] = useState([
    { name: 'Jan', value: 4000 },
    { name: 'Feb', value: 3000 },
    { name: 'Mar', value: 5000 },
    { name: 'Apr', value: 4500 },
    { name: 'May', value: 6000 },
    { name: 'Jun', value: 7500 }
  ]);

  const [salesCategoryData, setSalesCategoryData] = useState([
    { name: '3M Tinting', value: 400 },
    { name: 'Ceramic Coating', value: 300 },
    { name: 'Body PPF', value: 200 }
  ]);

  const COLORS = ['#2563eb', '#9333ea', '#0d9488'];

  useEffect(() => {
    async function loadDashboardData() {
      try {
        // Try fetching orders from backend
        // For early phase, if API not ready, keep defaults
        const response = await api.get('/sales/orders').catch(() => null);
        if (response && response.data.success) {
          setOrders(response.data.orders);
        } else {
          // Defaults if backend not running yet
          setOrders([
            { id: '90210', customer: 'Ahmed Hassan', email: 'ahmed@example.com', total: 1250, status: 'Completed', date: '2026-06-11' },
            { id: '90209', customer: 'Sarah Mostafa', email: 'sarah@example.com', total: 450, status: 'Pending', date: '2026-06-10' },
            { id: '90208', customer: 'Omar Khaled', email: 'omar@example.com', total: 8500, status: 'Shipped', date: '2026-06-09' }
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadDashboardData();
  }, []);

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up">
      {/* Welcome header */}
      <div className="flex flex-col gap-1 text-start">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {t('menu_dashboard')}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          Welcome back, <strong className="text-primary">{user?.name}</strong>! Here is your business overview.
        </p>
      </div>

      {/* Grid Cards Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Revenue */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              Total Revenue
            </span>
            <span className="text-2xl font-extrabold text-foreground">
              SAR {(48259.5).toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              +12.5% <span className="text-sidebar-foreground font-medium">vs last month</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-blue-500/10 text-primary flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              Net Profit
            </span>
            <span className="text-2xl font-extrabold text-foreground">
              SAR {(32150.0).toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              +8.4% <span className="text-sidebar-foreground font-medium">vs last month</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider">
              Total Orders
            </span>
            <span className="text-2xl font-extrabold text-foreground">
              {(1482).toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              +2.1% <span className="text-sidebar-foreground font-medium">vs last week</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-teal-500/10 text-teal-400 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        {/* Live Visitors */}
        <div className="bg-card border border-border p-5 rounded-lg flex justify-between items-center shadow-sm hover:border-primary transition-all">
          <div className="flex flex-col gap-1.5 text-start">
            <span className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-wider flex items-center gap-1.5">
              Live Visitors
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            </span>
            <span className="text-2xl font-extrabold text-foreground">142</span>
            <span className="text-[10px] text-sidebar-foreground">Right now on site</span>
          </div>
          <div className="w-10 h-10 rounded bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-card border border-border p-5 rounded-lg shadow-sm flex flex-col gap-4">
          <div className="flex flex-col text-start">
            <h3 className="font-bold text-base text-foreground">{t('chart_revenue')}</h3>
            <span className="text-xs text-sidebar-foreground">{t('chart_revenue_sub')}</span>
          </div>
          <div className="h-[250px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                <Line type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-card border border-border p-5 rounded-lg shadow-sm flex flex-col gap-4">
          <div className="flex flex-col text-start">
            <h3 className="font-bold text-base text-foreground">{t('chart_sales')}</h3>
            <span className="text-xs text-sidebar-foreground">{t('chart_sales_sub')}</span>
          </div>
          <div className="h-[250px] w-full flex items-center justify-center text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {salesCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Target and Alert Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Goal */}
        <div className="bg-card border border-border p-5 rounded-lg flex flex-col gap-4">
          <div className="flex justify-between items-center text-start">
            <div>
              <h3 className="font-bold text-sm text-foreground">Monthly Revenue Target</h3>
              <span className="text-xs text-sidebar-foreground">SAR 82,000 / SAR 100,000</span>
            </div>
            <span className="text-sm font-bold text-primary">82%</span>
          </div>
          <div className="w-full h-2.5 bg-background rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: '82%' }}></div>
          </div>
        </div>

        {/* Stock Alerts */}
        <div className="bg-card border border-border p-5 rounded-lg flex flex-col justify-center gap-4 text-start">
          <div className="flex gap-3 items-start p-3.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-sm">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <h4 className="text-xs font-bold">Low Stock Warning</h4>
              <p className="text-[10px] opacity-90 mt-0.5">"Full Body PPF" roll stock has reached zero. Please review warehouse inventory vouchers.</p>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Orders table */}
      <div className="bg-card border border-border rounded-lg shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h3 className="font-bold text-base text-foreground">{t('recent_orders')}</h3>
        </div>
        <div className="overflow-x-auto w-full">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-background/50 border-b border-border font-bold text-sidebar-foreground">
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border/50 hover:bg-background/20">
                  <td className="p-4 font-mono font-bold text-primary">#ORD-{o.id}</td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-foreground">{o.customer}</span>
                      <span className="text-[10px] text-sidebar-foreground mt-0.5">{o.email}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sidebar-foreground">{o.date}</td>
                  <td className="p-4 font-bold text-foreground">SAR {o.total.toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      o.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' :
                      o.status === 'Pending' ? 'bg-amber-500/10 text-amber-500' :
                      'bg-blue-500/10 text-blue-500'
                    }`}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
