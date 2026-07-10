'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { hrRepository } from '@/repositories/hrRepository';
import { 
  Search, 
  Database, 
  UserCheck, 
  AlertOctagon, 
  LogIn, 
  FileText, 
  CreditCard, 
  Wallet, 
  Package, 
  Settings, 
  Lock,
  Filter
} from 'lucide-react';

interface ActivityLog {
  id: string;
  userId: string | null;
  action: string;
  ipAddress: string | null;
  createdAt: string;
  category: string;
  user?: {
    name: string;
    role: string;
  } | null;
}

export default function AuditTrailPage() {
  const { lang, t } = useLangStore();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      try {
        const data = await hrRepository.getActivityLogs();
        setLogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(search.toLowerCase()) || 
                          (log.user?.name && log.user.name.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || log.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Login':
        return <LogIn className="w-4 h-4 text-blue-500" />;
      case 'Invoice':
        return <FileText className="w-4 h-4 text-emerald-500" />;
      case 'Payment':
        return <CreditCard className="w-4 h-4 text-teal-500" />;
      case 'Treasury':
        return <Wallet className="w-4 h-4 text-indigo-500" />;
      case 'Inventory':
        return <Package className="w-4 h-4 text-amber-500" />;
      case 'Permissions':
        return <UserCheck className="w-4 h-4 text-purple-500" />;
      case 'Settings':
        return <Settings className="w-4 h-4 text-slate-500" />;
      default:
        return <Database className="w-4 h-4 text-sidebar-foreground" />;
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-border pb-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'سجل العمليات والرقابة الأمنية (System Audit Trail)' : 'System Audit Trail'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' 
              ? 'متابعة سجل العمليات الحية، حركات تسجيل الدخول، إنشاء الفواتير وسندات السداد، وتعديل إعدادات وصلاحيات الخزائن.'
              : 'Trace and audit real-time ERP transaction events, authentications, settings shifts, and inventory balance reconciliations.'}
          </p>
        </div>
      </div>

      {/* Searching & Filters */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="flex items-center relative flex-1 min-w-[280px]">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث بنص العملية، اسم المنفذ...' : 'Search system logs or operators...'} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>

        {/* Filter Category */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sidebar-foreground" />
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2.5 bg-background border border-border rounded-sm text-sm text-sidebar-foreground outline-none focus:border-primary font-semibold"
          >
            <option value="All">{lang === 'ar' ? 'جميع التصنيفات' : 'All Event Categories'}</option>
            <option value="Login">{lang === 'ar' ? 'عمليات الدخول' : 'Login Events'}</option>
            <option value="Invoice">{lang === 'ar' ? 'حركات الفواتير' : 'Invoice Events'}</option>
            <option value="Payment">{lang === 'ar' ? 'سندات السداد' : 'Payment Events'}</option>
            <option value="Treasury">{lang === 'ar' ? 'حركات الخزائن' : 'Treasury Events'}</option>
            <option value="Inventory">{lang === 'ar' ? 'الأذون المخزنية' : 'Inventory Events'}</option>
            <option value="Permissions">{lang === 'ar' ? 'صلاحيات المستخدمين' : 'Permissions Changes'}</option>
            <option value="Settings">{lang === 'ar' ? 'تعديل الإعدادات' : 'Settings Changes'}</option>
          </select>
        </div>
      </div>

      {/* Audit Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-background/50 border-b border-border font-bold text-sidebar-foreground">
                <th className="p-4 w-12 text-center">{lang === 'ar' ? 'الرمز' : 'Type'}</th>
                <th className="p-4">{lang === 'ar' ? 'الوقت والتاريخ' : 'Timestamp'}</th>
                <th className="p-4">{lang === 'ar' ? 'منفذ العملية' : 'Operator'}</th>
                <th className="p-4">{lang === 'ar' ? 'الحدث والبيان' : 'Event Action Details'}</th>
                <th className="p-4">{lang === 'ar' ? 'عنوان IP' : 'IP Address'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'النتيجة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground">
                    {lang === 'ar' ? 'جاري تحميل سجل الرقابة...' : 'Retrieving audit database logs...'}
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground">
                    {lang === 'ar' ? 'لا توجد حركات مطابقة للبحث' : 'No trace logs matched.'}
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="border-b border-border/50 hover:bg-background/20 text-start">
                    <td className="p-4 text-center">
                      <div className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center mx-auto">
                        {getCategoryIcon(log.category)}
                      </div>
                    </td>
                    <td className="p-4 text-sidebar-foreground font-mono">
                      {log.createdAt ? log.createdAt.substring(0, 16).replace('T', ' ') : ''}
                    </td>
                    <td className="p-4">
                      {log.user ? (
                        <div className="flex flex-col text-start">
                          <span className="font-bold text-foreground">{log.user.name}</span>
                          <span className="text-[10px] text-sidebar-foreground mt-0.5">
                            {log.user.role === 'Super Admin' ? (lang === 'ar' ? 'مدير النظام' : 'Super Admin') : (lang === 'ar' ? 'مدير المبيعات' : 'Sales')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-rose-500 font-bold flex items-center gap-1.5">
                          <AlertOctagon className="w-3.5 h-3.5" /> 
                          <span>{lang === 'ar' ? 'النظام تلقائي' : 'System Auto'}</span>
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-foreground text-start">{log.action}</td>
                    <td className="p-4 text-sidebar-foreground font-mono">{log.ipAddress || '-'}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.action.includes('Failed') || log.action.includes('error')
                          ? 'bg-rose-500/10 text-rose-500' 
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {log.action.includes('Failed') || log.action.includes('error') 
                          ? (lang === 'ar' ? 'فشل' : 'Failure') 
                          : (lang === 'ar' ? 'نجاح' : 'Success')}
                      </span>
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
