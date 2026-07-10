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
  Calendar,
  CheckCircle,
  FileCheck
} from 'lucide-react';

interface AuditRecord {
  id: string;
  date: string;
  warehouse_name: string;
  status: 'Pending' | 'Adjusted';
  differences: string;
}

export default function InventoryCountingPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [audits, setAudits] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function fetchAudits() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      const { data, error } = await supabase
        .from('inventory_countings')
        .select(`
          id,
          date,
          status,
          items,
          warehouses (
            name
          )
        `)
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching inventory audits:', error);
      } else {
        const adapted = (data || []).map((audit: any) => {
          let itemsList = [];
          try {
            itemsList = typeof audit.items === 'string' ? JSON.parse(audit.items) : (audit.items || []);
          } catch(e) {}
          
          return {
            id: audit.id,
            date: audit.date,
            warehouse_name: audit.warehouses?.name || (lang === 'ar' ? 'مستودع غير معروف' : 'Unknown Warehouse'),
            status: audit.status,
            differences: itemsList.length > 0 
              ? `${itemsList.length} items checked`
              : (lang === 'ar' ? 'لا يوجد اختلافات' : 'No differences found')
          };
        });
        setAudits(adapted);
      }
    } catch (err) {
      console.error('Audits fetch exception:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchAudits();
    }
  }, [user?.companyId]);

  const handleStartAudit = async () => {
    if (!user?.companyId) return;

    // Get list of warehouses
    const { data: warehouses } = await supabase
      .from('warehouses')
      .select('id, name')
      .eq('company_id', user.companyId);

    if (!warehouses || warehouses.length === 0) {
      Swal.fire(
        lang === 'ar' ? 'تنبيه!' : 'Warning',
        lang === 'ar' ? 'يرجى تسجيل مستودع واحد على الأقل أولاً.' : 'Please register at least one warehouse first.',
        'warning'
      );
      return;
    }

    const whOptions = warehouses.map((w: any) => `<option value="${w.id}">${w.name}</option>`).join('');

    const { value: formValues } = await Swal.fire({
      title: lang === 'ar' ? 'بدء جرد مخزني جديد' : 'New Stock Inventory Audit',
      html: `
        <div style="text-align: start; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; font-weight: bold;">${lang === 'ar' ? 'اختر المستودع للمطابقة' : 'Select Warehouse to Audit'}</label>
          <select id="swal-audit-wh" class="swal2-input" style="margin: 0; width: 100%; font-size: 14px;">
            ${whOptions}
          </select>
          <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4; margin: 5px 0 0 0;">
            ${lang === 'ar' ? 'سيتم توليد قائمة الجرد لمطابقة الكميات الفعلية بالكميات الدفترية المسجلة.' : 'Generates sheet for auditing physical material stock counts vs ledger stock values.'}
          </p>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: lang === 'ar' ? 'بدء الجرد' : 'Begin Audit',
      cancelButtonText: lang === 'ar' ? 'إلغاء' : 'Cancel',
      preConfirm: () => {
        return (document.getElementById('swal-audit-wh') as HTMLSelectElement).value;
      }
    });

    if (formValues) {
      const warehouseId = formValues;

      try {
        // Fetch all products to register in audit sheet
        const { data: products } = await supabase
          .from('products')
          .select('name, stock')
          .eq('company_id', user.companyId);

        const itemsList = (products || []).map((p: any) => ({
          name: p.name,
          ledgerStock: p.stock || 0,
          actualStock: p.stock || 0 // initially match
        }));

        const { error } = await supabase
          .from('inventory_countings')
          .insert({
            company_id: user.companyId,
            warehouse_id: warehouseId,
            date: new Date().toISOString().split('T')[0],
            status: 'Pending',
            items: itemsList,
            created_by: user.id
          });

        if (error) throw error;

        Swal.fire(
          lang === 'ar' ? 'بدأ الجرد!' : 'Audit Sheet Created!',
          lang === 'ar' ? 'تم إنشاء كشف جرد وجاري مطابقة المواد.' : 'A new audit sheet has been opened for reconciliation.',
          'success'
        );
        fetchAudits();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Operation failed', 'error');
      }
    }
  };

  const handleAdjustAudit = async (id: string) => {
    try {
      const { error } = await supabase
        .from('inventory_countings')
        .update({ status: 'Adjusted' })
        .eq('id', id);

      if (error) throw error;

      Swal.fire(
        lang === 'ar' ? 'تمت التسوية!' : 'Adjusted!',
        lang === 'ar' ? 'تمت تسوية الفروقات وتعديل قيم المستودع دفترية.' : 'Stock ledger reconciled successfully.',
        'success'
      );
      fetchAudits();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Failed to reconcile', 'error');
    }
  };

  const filtered = audits.filter(a =>
    a.warehouse_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'تسوية وجرد المخزون' : 'Inventory Counting & Audit'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'مطابقة كميات المواد والخدمات الفعلية بالأرقام الدفترية لتسوية العجز أو الفائض.' : 'Reconcile ledger counts with actual warehouse floor counts to balance deficit/surplus.'}
          </p>
        </div>
        <button 
          onClick={handleStartAudit}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'بدء جرد مخزني' : 'Start Audit'}</span>
        </button>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث باسم المستودع الجاري جرده...' : 'Search by warehouse being audited...'} 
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
                <th className="p-4">{lang === 'ar' ? 'تاريخ الكشف' : 'Audit Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'المستودع' : 'Warehouse'}</th>
                <th className="p-4">{lang === 'ar' ? 'الفروقات / الملاحظات' : 'Differences / Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'الحالة الدفترية' : 'Ledger Status'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'العمليات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل سجلات الجرد...' : 'Loading audit logs...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد كشوف جرد مخزني مسجلة' : 'No stock audits logged.'}
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                    <td className="p-4 font-mono font-bold text-foreground">{a.date}</td>
                    <td className="p-4 font-bold text-foreground">{a.warehouse_name}</td>
                    <td className="p-4 font-semibold text-sidebar-foreground">{a.differences}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${a.status === 'Adjusted' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4 text-center font-semibold">
                      {a.status === 'Pending' ? (
                        <button 
                          onClick={() => handleAdjustAudit(a.id)}
                          className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-bold transition-all cursor-pointer"
                        >
                          {lang === 'ar' ? 'تسوية الدفاتر' : 'Reconcile'}
                        </button>
                      ) : (
                        <span className="text-xs text-sidebar-foreground font-bold">{lang === 'ar' ? 'تمت المطابقة' : 'Reconciled'}</span>
                      )}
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
