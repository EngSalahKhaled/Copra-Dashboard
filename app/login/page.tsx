'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { Eye, EyeOff, CheckCircle, Loader2 } from 'lucide-react';

// ─── Mock Users ───────────────────────────────────────────────────────────────
const MOCK_USERS = [
  {
    email:     'admin@copra.com',
    password:  'admin123',
    id:        'mock-user-001',
    name:      'مدير النظام',
    username:  'admin',
    role:      'Super Admin',
    companyId: 'mock-company-001',
    permissions: { all: true },
    avatar:    null,
    phone:     '+966500000000',
    bio:       null,
    assignedTreasuries: ['acc-1', 'acc-2', 'acc-3']
  },
  {
    email:     'user@copra.com',
    password:  'user123',
    id:        'mock-user-002',
    name:      'موظف المبيعات',
    username:  'sales_user',
    role:      'Sales',
    companyId: 'mock-company-001',
    permissions: { sales: true },
    avatar:    null,
    phone:     null,
    bio:       null,
    assignedTreasuries: ['acc-1'] // Main Treasury only
  },
];

export default function Login() {
  const router = useRouter();
  const { lang, switchLanguage } = useLangStore();
  const { setAuth } = useAuthStore();

  const [activeForm, setActiveForm] = useState<'login' | 'success'>('login');
  const [loginEmail, setLoginEmail] = useState('admin@copra.com');
  const [loginPass,  setLoginPass]  = useState('admin123');
  const [showPass,   setShowPass]   = useState(false);
  const [successUser, setSuccessUser] = useState('');
  const [errorMsg,    setErrorMsg]    = useState('');
  const [loading,     setLoading]     = useState(false);

  // 3D tilt
  const cardRef = useRef<HTMLDivElement>(null);
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current; if (!card) return;
    const rect = card.getBoundingClientRect();
    const ax = -((e.clientY - rect.top  - rect.height / 2) / (rect.height / 2)) * 10;
    const ay =  ((e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2)) * 10;
    card.style.transform  = `rotateX(${ax}deg) rotateY(${ay}deg) scale3d(1.02,1.02,1.02)`;
    card.style.transition = 'transform 0.1s ease';
  };
  const handleMouseLeave = () => {
    const card = cardRef.current; if (!card) return;
    card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
    card.style.transform  = 'rotateX(0) rotateY(0) scale3d(1,1,1)';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Simulate network delay
    await new Promise(r => setTimeout(r, 600));

    const matched = MOCK_USERS.find(
      u => u.email === loginEmail.trim() && u.password === loginPass
    );

    if (!matched) {
      setErrorMsg(
        lang === 'ar'
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
          : 'Invalid email or password.'
      );
      setLoading(false);
      return;
    }

    // Set cookie so middleware allows access
    document.cookie = `mock_auth=1; path=/; max-age=${60 * 60 * 24 * 7}`;

    const { password: _pw, ...userPayload } = matched;
    setAuth(userPayload, 'mock-access-token', 'mock-refresh-token');
    setSuccessUser(matched.name);
    setActiveForm('success');
    setLoading(false);
  };

  return (
    <div className="w-full min-h-screen flex bg-background font-sans select-none text-start">

      {/* Language toggle */}
      <button
        onClick={() => switchLanguage(lang === 'ar' ? 'en' : 'ar')}
        className="absolute top-6 right-6 z-[100] bg-card border border-border text-foreground hover:bg-primary hover:text-white hover:border-primary px-5 py-2 rounded-sm font-bold text-sm cursor-pointer transition-all shadow-lg"
      >
        {lang === 'ar' ? 'English' : 'العربية'}
      </button>

      {/* ── Visual Side ── */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="hidden md:flex flex-[1.2] bg-[url('/dashboard_bg.png')] bg-cover bg-center relative overflow-hidden items-center justify-center text-white"
      >
        <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-emerald-500/40 to-transparent top-[-10%] left-[-10%] blur-[50px] animate-pulse" />
        <div className="absolute w-[500px] h-[500px] rounded-full bg-radial from-blue-500/50 to-transparent bottom-[-15%] right-[-10%] blur-[60px] animate-pulse" />
        <div className="absolute inset-0 bg-[url('/cobra_logo.png')] bg-contain bg-no-repeat bg-center opacity-10 mix-blend-screen pointer-events-none" />

        <div className="z-10 perspective-1000 px-8">
          <div
            ref={cardRef}
            className="bg-slate-950/55 border border-white/10 backdrop-blur-[30px] px-12 py-14 rounded-3xl max-w-[460px] text-center shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] transition-all duration-300"
          >
            <h2 className="text-4xl font-extrabold mb-5 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-sky-300">
              {lang === 'ar' ? 'مرحباً في\nنماء ERP' : 'Welcome to\nNamaa ERP'}
            </h2>
            <p className="text-base text-slate-200 font-medium leading-relaxed">
              {lang === 'ar'
                ? 'منصة إدارة الأعمال الشاملة — المبيعات، المشتريات، المخزون، المحاسبة والموارد البشرية.'
                : 'All-in-one business management — Sales, Purchases, Inventory, Accounting & HR.'}
            </p>

            {/* Mock Credentials hint */}
            <div className="mt-8 bg-white/5 border border-white/10 rounded-xl p-4 text-start text-xs space-y-2">
              <p className="font-bold text-white/70 mb-2">
                {lang === 'ar' ? '🔑 بيانات الدخول:' : '🔑 Test Credentials:'}
              </p>
              {MOCK_USERS.map(u => (
                <button
                  key={u.email}
                  onClick={() => { setLoginEmail(u.email); setLoginPass(u.password); }}
                  className="w-full text-start bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 transition-all cursor-pointer"
                >
                  <span className="text-emerald-300 font-mono">{u.email}</span>
                  <span className="text-white/40 mx-2">/</span>
                  <span className="text-sky-300 font-mono">{u.password}</span>
                  <span className="text-white/40 text-[10px] ml-2">({u.role})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Form Side ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-background px-8 py-12 relative">
        <div className="w-full max-w-[400px] animate-slide-up">

          {/* Logo */}
          {activeForm !== 'success' && (
            <div className="mb-10">
              <div className="flex items-center gap-3 font-display font-extrabold text-3xl text-foreground mb-2">
                <img
                  src="/cobra_logo.png"
                  alt="Logo"
                  className="w-[38px] h-[38px] rounded-lg object-cover border border-primary"
                  onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }}
                />
                {lang === 'ar' ? 'نماء ERP' : 'Namaa Dashboard'}
              </div>
              <p className="text-sm text-sidebar-foreground">
                {lang === 'ar' ? 'سجّل دخولك للوصول إلى لوحة التحكم' : 'Sign in to access your ERP dashboard'}
              </p>

              {/* Mobile credentials hint */}
              <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg text-xs md:hidden">
                <p className="font-bold text-foreground mb-1">بيانات الدخول:</p>
                <p className="font-mono text-primary">admin@copra.com / admin123</p>
              </div>
            </div>
          )}

          {/* Error */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-sm text-red-500 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {/* ── Login Form ── */}
          {activeForm === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-5">

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">
                  {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  placeholder="admin@copra.com"
                  className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground placeholder:text-sidebar-foreground focus:border-primary outline-none transition-all"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">
                  {lang === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground placeholder:text-sidebar-foreground focus:border-primary outline-none transition-all ${lang === 'ar' ? 'pl-12 pr-4 text-right' : 'pr-12 pl-4 text-left'}`}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className={`absolute top-1/2 -translate-y-1/2 text-sidebar-foreground hover:text-primary transition-all cursor-pointer ${lang === 'ar' ? 'left-4' : 'right-4'}`}
                  >
                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading
                  ? (lang === 'ar' ? 'جاري تسجيل الدخول...' : 'Signing in...')
                  : (lang === 'ar' ? 'تسجيل الدخول' : 'Sign In')}
              </button>

              {/* Quick-fill buttons */}
              <div className="flex flex-col gap-2 mt-1">
                <p className="text-xs text-sidebar-foreground font-bold">
                  {lang === 'ar' ? 'دخول سريع:' : 'Quick fill:'}
                </p>
                <div className="flex gap-2">
                  {MOCK_USERS.map(u => (
                    <button
                      key={u.email}
                      type="button"
                      onClick={() => { setLoginEmail(u.email); setLoginPass(u.password); setErrorMsg(''); }}
                      className="flex-1 text-xs px-3 py-2 bg-card border border-border hover:border-primary hover:bg-primary/5 rounded-sm font-bold text-foreground transition-all cursor-pointer"
                    >
                      {lang === 'ar' ? (u.role === 'Super Admin' ? 'مدير النظام' : 'موظف مبيعات') : u.role}
                    </button>
                  ))}
                </div>
              </div>

            </form>
          )}

          {/* ── Success Screen ── */}
          {activeForm === 'success' && (
            <div className="flex flex-col items-center justify-center text-center gap-6 animate-fade-in py-8">
              <div className="bg-emerald-500/10 border-2 border-emerald-500 w-[70px] h-[70px] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <CheckCircle className="w-9 h-9 text-emerald-500" />
              </div>
              <h2 className="text-2xl font-extrabold text-foreground">
                {lang === 'ar' ? 'أهلاً وسهلاً! 🎉' : 'Welcome back! 🎉'}
              </h2>
              <p className="text-sm text-sidebar-foreground leading-relaxed px-4">
                {lang === 'ar'
                  ? `مرحباً ${successUser}، يتم الآن الانتقال إلى لوحة التحكم...`
                  : `Hello ${successUser}, redirecting to your dashboard...`}
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full py-3.5 bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-sm rounded-full transition-all shadow-[0_4px_15px_rgba(16,185,129,0.3)] cursor-pointer"
              >
                {lang === 'ar' ? 'دخول للوحة التحكم ←' : 'Enter Dashboard →'}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
