import { useState, useEffect } from 'react';
import { useLangStore } from '../../store/langStore';
import api from '../../services/api';
import { Search, Database, UserCheck, AlertOctagon } from 'lucide-react';

interface ActivityLog {
  id: string;
  userId: string | null;
  action: string;
  ipAddress: string | null;
  createdAt: string;
  user?: {
    name: string;
    role: string;
  } | null;
}

export default function Logs() {
  const { t } = useLangStore();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      try {
        // Fetch logs
        // For early phase, if not ready, fallback to mock logs
        const response = await api.get('/users/logs').catch(() => null);
        if (response && response.data.success) {
          setLogs(response.data.logs);
        } else {
          setLogs([
            { id: '1', userId: '1', action: 'Updated system tax rate settings', ipAddress: '192.168.1.50', createdAt: '2026-06-11T12:00:00Z', user: { name: 'Salah Khaled', role: 'Super Admin' } },
            { id: '2', userId: '2', action: 'Added product: 3M Crystalline 70', ipAddress: '192.168.1.12', createdAt: '2026-06-11T11:45:00Z', user: { name: 'Ahmed Hassan', role: 'Manager' } },
            { id: '3', userId: null, action: 'Failed login attempt', ipAddress: '197.34.12.201', createdAt: '2026-06-11T10:10:00Z', user: null }
          ]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(search.toLowerCase()) || 
    (log.user?.name && log.user.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">Activity Logs</h1>
          <p className="text-sm text-sidebar-foreground">Trace all structural configurations, database migrations, updates, and login details inside the system.</p>
        </div>
      </div>

      <div className="bg-card border border-border p-4 rounded-lg flex items-center relative">
        <Search className="w-4 h-4 text-sidebar-foreground absolute left-7" />
        <input 
          type="text" 
          placeholder="Search activity feed..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all"
        />
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-background/50 border-b border-border font-bold text-sidebar-foreground">
                <th className="p-4">Time</th>
                <th className="p-4">Operator</th>
                <th className="p-4">Action Event</th>
                <th className="p-4">IP Address</th>
                <th className="p-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground">Loading logs...</td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sidebar-foreground">No logs matching search criteria.</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="border-b border-border/50 hover:bg-background/20">
                    <td className="p-4 text-sidebar-foreground font-mono">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="p-4 font-bold text-foreground">
                      {log.user ? (
                        <div className="flex flex-col">
                          <span>{log.user.name}</span>
                          <span className="text-[10px] text-sidebar-foreground mt-0.5">{log.user.role}</span>
                        </div>
                      ) : (
                        <span className="text-rose-500 font-semibold flex items-center gap-1">
                          <AlertOctagon className="w-3.5 h-3.5" /> Anonymous / System
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-medium text-foreground">{log.action}</td>
                    <td className="p-4 text-sidebar-foreground font-mono">{log.ipAddress || '-'}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        log.action.includes('Failed') ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {log.action.includes('Failed') ? 'Failure' : 'Success'}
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
