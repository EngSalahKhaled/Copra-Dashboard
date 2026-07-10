'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/repositories/dbRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Plus, 
  FileText, 
  Eye, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface JournalEntry {
  id: string;
  entry_number: string;
  date: string;
  description: string;
  total_debit: number;
  total_credit: number;
}

export default function JournalEntriesPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const supabase = db;

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Loaded lines for inspecting details in a modal
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null);
  const [activeLines, setActiveLines] = useState<any[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);

  async function fetchEntries() {
    setLoading(true);
    try {
      if (!user?.companyId) return;

      // Fetch entries
      const { data: entriesData, error: entriesError } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('company_id', user.companyId)
        .order('created_at', { ascending: false });

      if (entriesError) throw entriesError;

      // Fetch sum of debits/credits for all entries
      const adaptedEntries = await Promise.all(
        (entriesData || []).map(async (entry: any) => {
          const { data: lines, error: linesError } = await supabase
            .from('journal_lines')
            .select('debit, credit')
            .eq('entry_id', entry.id);

          let totalDebit = 0;
          let totalCredit = 0;

          if (!linesError && lines) {
            lines.forEach((l: any) => {
              totalDebit += Number(l.debit) || 0;
              totalCredit += Number(l.credit) || 0;
            });
          }

          return {
            id: entry.id,
            entry_number: entry.entry_number,
            date: entry.date,
            description: entry.description || '',
            total_debit: totalDebit,
            total_credit: totalCredit
          };
        })
      );

      setEntries(adaptedEntries);
    } catch (err: any) {
      console.error('Failed to load journal entries:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.companyId) {
      fetchEntries();
    }
  }, [user?.companyId]);

  const viewEntryDetails = async (entry: JournalEntry) => {
    setActiveEntry(entry);
    setShowDetailModal(true);
    try {
      const { data, error } = await supabase
        .from('journal_lines')
        .select(`
          debit,
          credit,
          accounts (
            code,
            name
          )
        `)
        .eq('entry_id', entry.id);

      if (error) throw error;
      setActiveLines(data || []);
    } catch (err: any) {
      console.error(err);
      Swal.fire('Error', 'Failed to retrieve entry lines', 'error');
    }
  };

  const filtered = entries.filter(e =>
    e.entry_number.toLowerCase().includes(search.toLowerCase()) ||
    e.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up select-none">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">
            {lang === 'ar' ? 'قيود اليومية العامة' : 'Journal Entries'}
          </h1>
          <p className="text-sm text-sidebar-foreground">
            {lang === 'ar' ? 'إدخال ومراجعة قيود اليومية المزدوجة المتوازنة وتعديل أرصدة الدائن والمدين يدوياً.' : 'Input and audit balanced double-entry general ledgers and manual accounting journals.'}
          </p>
        </div>
        <Link 
          href="/accounting/journal-entries/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء قيد جديد' : 'New Journal Entry'}</span>
        </Link>
      </div>

      {/* Searching */}
      <div className="bg-card border border-border p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center relative flex-1">
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder={lang === 'ar' ? 'ابحث برقم القيد، البيان والوصف...' : 'Search by entry number, description...'} 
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
                <th className="p-4">{lang === 'ar' ? 'رقم القيد' : 'Entry Number'}</th>
                <th className="p-4">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="p-4">{lang === 'ar' ? 'البيان / الوصف' : 'Description'}</th>
                <th className="p-4">{lang === 'ar' ? 'إجمالي المدين' : 'Total Debit'}</th>
                <th className="p-4">{lang === 'ar' ? 'إجمالي الدائن' : 'Total Credit'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'حالة التوازن' : 'Balance'}</th>
                <th className="p-4 text-center">{lang === 'ar' ? 'عرض القيود' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'جاري تحميل قيود اليومية...' : 'Loading accounting journals...'}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sidebar-foreground font-semibold">
                    {lang === 'ar' ? 'لا توجد قيود يومية مسجلة' : 'No journal entries cataloged.'}
                  </td>
                </tr>
              ) : (
                filtered.map((entry, idx) => {
                  const isBalanced = entry.total_debit === entry.total_credit;
                  return (
                    <tr key={entry.id} className="border-b border-border/50 hover:bg-background/30 transition-colors text-start">
                      <td className="p-4 font-mono font-bold text-foreground">{entry.entry_number}</td>
                      <td className="p-4 text-sidebar-foreground font-semibold">{entry.date}</td>
                      <td className="p-4 text-foreground font-semibold truncate max-w-[200px]">{entry.description || '-'}</td>
                      <td className="p-4 font-mono font-bold text-foreground">{entry.total_debit.toFixed(2)} SAR</td>
                      <td className="p-4 font-mono font-bold text-foreground">{entry.total_credit.toFixed(2)} SAR</td>
                      <td className="p-4 text-center">
                        {isBalanced ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                            <CheckCircle className="w-3 h-3" />
                            <span>{lang === 'ar' ? 'متوازن' : 'Balanced'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-500 animate-pulse">
                            <AlertCircle className="w-3 h-3" />
                            <span>{lang === 'ar' ? 'غير متوازن' : 'Out of Balance'}</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => viewEntryDetails(entry)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border rounded hover:bg-background text-xs font-semibold text-sidebar-foreground hover:text-foreground cursor-pointer transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'عرض' : 'View'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Entry Details Modal Overlay */}
      {showDetailModal && activeEntry && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg max-w-2xl w-full flex flex-col p-6 shadow-lg animate-scale-in max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-border pb-4 mb-4">
              <div className="flex flex-col text-start">
                <h3 className="font-display font-extrabold text-lg text-foreground">
                  {lang === 'ar' ? `تفاصيل القيد: ${activeEntry.entry_number}` : `Journal Details: ${activeEntry.entry_number}`}
                </h3>
                <span className="text-xs text-sidebar-foreground">{activeEntry.date}</span>
              </div>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="px-3 py-1.5 bg-background border border-border rounded text-xs hover:bg-card/50 transition-all font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>

            <div className="text-start mb-4 text-sm text-foreground">
              <strong>{lang === 'ar' ? 'البيان / الوصف:' : 'Description:'}</strong> {activeEntry.description || '-'}
            </div>

            <div className="overflow-y-auto flex-1 border border-border/80 rounded mb-4">
              <table className="w-full text-start text-xs border-collapse">
                <thead>
                  <tr className="bg-background/80 font-bold border-b border-border text-sidebar-foreground">
                    <th className="p-3">{lang === 'ar' ? 'رقم الحساب' : 'Account Code'}</th>
                    <th className="p-3">{lang === 'ar' ? 'اسم الحساب' : 'Account Name'}</th>
                    <th className="p-3 text-right">{lang === 'ar' ? 'مدين (Debit)' : 'Debit'}</th>
                    <th className="p-3 text-right">{lang === 'ar' ? 'دائن (Credit)' : 'Credit'}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeLines.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-sidebar-foreground font-semibold">
                        {lang === 'ar' ? 'جاري تحميل سطور القيود...' : 'Loading entry lines...'}
                      </td>
                    </tr>
                  ) : (
                    activeLines.map((line, lIdx) => (
                      <tr key={lIdx} className="border-b border-border/40 hover:bg-background/20">
                        <td className="p-3 font-mono font-bold text-foreground">#{line.accounts?.code}</td>
                        <td className="p-3 font-bold text-foreground">{line.accounts?.name}</td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-500">
                          {Number(line.debit) > 0 ? Number(line.debit).toFixed(2) : '-'}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-rose-500">
                          {Number(line.credit) > 0 ? Number(line.credit).toFixed(2) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-border">
              <span>{lang === 'ar' ? 'إجمالي الأرصدة المتوازنة:' : 'Balanced Totals:'}</span>
              <div className="flex gap-6">
                <span className="text-emerald-500">Dr: {activeEntry.total_debit.toFixed(2)} SAR</span>
                <span className="text-rose-500">Cr: {activeEntry.total_credit.toFixed(2)} SAR</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
