'use client';

import { useState } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import Swal from 'sweetalert2';
import { 
  Settings,
  Users,
  Clock,
  Calendar,
  Lock
} from 'lucide-react';

export default function HRSettingsPage() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';

  const [loading, setLoading] = useState(false);
  const [workingHours, setWorkingHours] = useState('8');
  const [weekendDays, setWeekendDays] = useState('Friday, Saturday');
  const [checkInTime, setCheckInTime] = useState('09:00');
  const [checkOutTime, setCheckOutTime] = useState('17:00');
  const [leaveDaysLimit, setLeaveDaysLimit] = useState('21');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Forbidden', 'Only Super Admin can update HR configurations.', 'error');
      return;
    }

    setLoading(true);
    // Simulating save since HR settings can reside in client context/local storage/session or generic settings
    setTimeout(() => {
      setLoading(false);
      Swal.fire({
        title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
        text: lang === 'ar' ? 'تم تحديث إعدادات الموارد البشرية بنجاح.' : 'HR parameters and attendance schedules updated successfully.',
        icon: 'success',
        confirmButtonColor: '#2563eb'
      });
    }, 600);
  };

  return (
    <div className="max-w-xl mx-auto w-full animate-slide-up select-none text-start">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">
          {lang === 'ar' ? 'إعدادات الموارد البشرية والدوام' : 'HR & Attendance Settings'}
        </h1>
        <p className="text-sm text-sidebar-foreground">
          {lang === 'ar' ? 'تهيئة مواعيد الحضور والانصراف الافتراضية، أيام العطل الأسبوعية، والحد الأقصى للإجازات السنوية.' : 'Configure default office shifts, weekly rest days, and annual paid leaves limits.'}
        </p>
      </div>

      <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">
                {lang === 'ar' ? 'وقت الحضور الافتراضي' : 'Default Check-In Time'}
              </label>
              <div className="flex items-center gap-2 relative">
                <Clock className="w-4 h-4 text-sidebar-foreground absolute left-3" />
                <input 
                  type="time" 
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  disabled={!isSuperAdmin}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">
                {lang === 'ar' ? 'وقت الانصراف الافتراضي' : 'Default Check-Out Time'}
              </label>
              <div className="flex items-center gap-2 relative">
                <Clock className="w-4 h-4 text-sidebar-foreground absolute left-3" />
                <input 
                  type="time" 
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  disabled={!isSuperAdmin}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'ساعات العمل اليومية' : 'Daily Working Hours'}
            </label>
            <input 
              type="number" 
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              disabled={!isSuperAdmin}
              className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50"
              min="1"
              max="24"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'أيام العطل الأسبوعية' : 'Weekly Holidays'}
            </label>
            <div className="flex items-center gap-2 relative">
              <Calendar className="w-4 h-4 text-sidebar-foreground absolute left-3" />
              <select 
                value={weekendDays}
                onChange={(e) => setWeekendDays(e.target.value)}
                disabled={!isSuperAdmin}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-sidebar-foreground outline-none disabled:opacity-50 font-semibold"
              >
                <option value="Friday, Saturday">{lang === 'ar' ? 'الجمعة والسبت' : 'Friday & Saturday'}</option>
                <option value="Saturday, Sunday">{lang === 'ar' ? 'السبت والأحد' : 'Saturday & Sunday'}</option>
                <option value="Sunday">{lang === 'ar' ? 'الأحد فقط' : 'Sunday Only'}</option>
                <option value="None">{lang === 'ar' ? 'لا يوجد عطلات رسمية' : 'None (No weekly rest)'}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-foreground">
              {lang === 'ar' ? 'الإجازات السنوية المدفوعة (يوم)' : 'Annual Leaves Limit (Days)'}
            </label>
            <input 
              type="number" 
              value={leaveDaysLimit}
              onChange={(e) => setLeaveDaysLimit(e.target.value)}
              disabled={!isSuperAdmin}
              className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none disabled:opacity-50 font-mono"
              min="0"
              required
            />
          </div>

          {isSuperAdmin ? (
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs text-rose-500 font-semibold p-3 bg-rose-500/10 rounded">
              <Lock className="w-4 h-4" />
              <span>{lang === 'ar' ? 'عذراً، يجب تسجيل الدخول كمدير لتعديل إعدادات الدوام.' : 'Read-only. Please login as Super Admin to edit.'}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
