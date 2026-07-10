import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLangStore } from '../../store/langStore';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { t, lang, switchLanguage } = useLangStore();
  const { setAuth } = useAuthStore();

  // Active form state: 'login' | 'register' | 'forgot' | 'success'
  const [activeForm, setActiveForm] = useState<'login' | 'register' | 'forgot' | 'success'>('login');
  
  // Login Form States
  const [loginId, setLoginId] = useState('admin@example.com');
  const [loginPass, setLoginPass] = useState('password');
  const [loginShowPass, setLoginShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Register Form States
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regShowPass, setRegShowPass] = useState(false);
  
  // Forgot Form States
  const [forgotEmail, setForgotEmail] = useState('');

  // Success screen details
  const [successUser, setSuccessUser] = useState('');
  
  // Errors and Loading
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // 3D card tilt effect ref
  const visualCardRef = useRef<HTMLDivElement>(null);

  // Handle Tilt Event
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = visualCardRef.current;
    if (!card) return;
    
    const rect = card.getBoundingClientRect();
    const cardX = rect.left + rect.width / 2;
    const cardY = rect.top + rect.height / 2;
    const mouseX = e.clientX - cardX;
    const mouseY = e.clientY - cardY;
    
    const angleX = -(mouseY / (window.innerHeight / 2)) * 12;
    const angleY = (mouseX / (window.innerWidth / 2)) * 12;
    
    card.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.transition = 'transform 0.1s ease';
  };

  const handleMouseLeave = () => {
    const card = visualCardRef.current;
    if (!card) return;
    card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  // Language toggle helper
  const handleLangToggle = () => {
    switchLanguage(lang === 'ar' ? 'en' : 'ar');
  };

  // Login Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axios.post('/api/auth/login', {
        identifier: loginId,
        password: loginPass
      });
      if (response.data.success) {
        const { user, accessToken, refreshToken } = response.data;
        setAuth(user, accessToken, refreshToken);
        setSuccessUser(user.name);
        setActiveForm('success');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Register Handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await axios.post('/api/auth/register', {
        name: regName,
        username: regUsername,
        email: regEmail,
        password: regPass
      });
      if (response.data.success) {
        const { user, accessToken, refreshToken } = response.data;
        setAuth(user, accessToken, refreshToken);
        setSuccessUser(user.name);
        setActiveForm('success');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Recover Password Handler
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      // Mock / direct request
      await axios.post('/api/auth/logout', { email: forgotEmail });
      alert('If email matches, a reset link was sent.');
      setActiveForm('login');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Recovery failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-height-100vh flex bg-background font-sans select-none w-full min-h-screen text-start">
      {/* Language Switch Button */}
      <button 
        onClick={handleLangToggle}
        className="absolute top-6 right-6 z-[100] bg-card border border-border text-foreground hover:bg-primary hover:text-white hover:border-primary px-[1.2rem] py-[0.6rem] rounded-sm font-bold cursor-pointer transition-all shadow-[0_4px_15px_rgba(0,0,0,0.15)]"
      >
        {lang === 'ar' ? 'English' : 'العربية'}
      </button>

      <div className="flex w-full min-h-screen">
        
        {/* Visual Side (Hidden on mobile) */}
        <div 
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="hidden md:flex flex-[1.2] bg-[url('/dashboard_bg.png')] bg-cover bg-center relative overflow-hidden items-center justify-center text-white"
        >
          {/* Neon Radial Circles */}
          <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-emerald-500/40 to-transparent top-[-10%] left-[-10%] blur-[50px] animate-pulse"></div>
          <div className="absolute w-[500px] h-[500px] rounded-full bg-radial from-blue-500/50 to-transparent bottom-[-15%] right-[-10%] blur-[60px] animate-pulse"></div>
          
          <div className="absolute top-[50%] left-[50%] w-[75%] h-[75%] bg-[url('/cobra_logo.png')] bg-contain bg-no-repeat bg-center opacity-15 mix-blend-screen -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

          <div className="z-10 perspective-1000">
            <div 
              ref={visualCardRef}
              className="relative bg-slate-950/55 border border-white/10 backdrop-blur-[30px] px-12 py-16 rounded-[24px] max-w-[500px] text-center shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] transition-all duration-300"
            >
              <h2 
                className="text-[2.8rem] font-extrabold mb-6 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-sky-300"
                dangerouslySetInnerHTML={{
                  __html: activeForm === 'login' ? t('auth_title_join') : 
                          activeForm === 'register' ? t('auth_title_register') : 
                          t('auth_title_forgot')
                }}
              />
              <p className="text-lg text-slate-100 font-medium leading-relaxed drop-shadow-md">
                {activeForm === 'login' ? t('auth_desc_join') : 
                 activeForm === 'register' ? t('auth_desc_register') : 
                 t('auth_desc_forgot')}
              </p>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="flex-1 flex flex-col items-center justify-center bg-background px-8 py-12 relative">
          <div className="w-full max-w-[400px] animate-slide-up">
            
            {/* Logo and Subtitle */}
            {activeForm !== 'success' && (
              <div className="mb-10">
                <div className="flex items-center gap-3 font-display font-extrabold text-3xl text-foreground mb-3">
                  <img 
                    src="/cobra_logo.png" 
                    alt="Logo" 
                    className="w-[38px] h-[38px] rounded-lg object-cover border border-primary"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/38';
                    }}
                  />
                  Copra Dashboard
                </div>
                <p className="text-sm text-sidebar-foreground">
                  {activeForm === 'login' ? t('auth_subtitle_login') : 
                   activeForm === 'register' ? t('auth_subtitle_register') : 
                   t('auth_subtitle_forgot')}
                </p>
              </div>
            )}

            {/* Error Message Alert */}
            {errorMsg && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-sm text-red-500 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            {/* 1. Login Form */}
            {activeForm === 'login' && (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_login_identifier')}</label>
                  <input 
                    type="text"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder={t('auth_placeholder_login_identifier')}
                    className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground placeholder:text-sidebar-foreground focus:border-primary outline-none transition-all"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_password')}</label>
                  <div className="relative">
                    <input 
                      type={loginShowPass ? 'text' : 'password'}
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder={t('auth_placeholder_password')}
                      className={`w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground placeholder:text-sidebar-foreground focus:border-primary outline-none transition-all ${lang === 'ar' ? 'pl-12 pr-4' : 'pr-12 pl-4'}`}
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setLoginShowPass(!loginShowPass)}
                      className={`absolute top-1/2 -translate-y-1/2 text-sidebar-foreground hover:text-primary transition-all cursor-pointer ${lang === 'ar' ? 'left-4' : 'right-4'}`}
                    >
                      {loginShowPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs font-bold">
                  <label className="flex items-center gap-2 text-sidebar-foreground cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={rememberMe} 
                      onChange={(e) => setRememberMe(e.target.checked)} 
                      className="accent-primary w-4 h-4 rounded cursor-pointer"
                    />
                    <span>{t('auth_remember_me')}</span>
                  </label>
                  <button 
                    type="button"
                    onClick={() => setActiveForm('forgot')}
                    className="text-primary hover:text-primary-hover hover:underline cursor-pointer"
                  >
                    {t('auth_forgot_password')}
                  </button>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : t('auth_btn_login')}
                </button>

                <div className="text-center text-sm text-sidebar-foreground mt-4">
                  {t('auth_no_account')}{' '}
                  <button 
                    type="button" 
                    onClick={() => setActiveForm('register')} 
                    className="text-primary font-bold hover:underline cursor-pointer"
                  >
                    {t('auth_btn_register_now')}
                  </button>
                </div>
              </form>
            )}

            {/* 2. Register Form */}
            {activeForm === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_fullname')}</label>
                  <input 
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={t('auth_placeholder_fullname')}
                    className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_username')}</label>
                  <input 
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder={t('auth_placeholder_username')}
                    className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_email')}</label>
                  <input 
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t('auth_placeholder_email')}
                    className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_password')}</label>
                  <div className="relative">
                    <input 
                      type={regShowPass ? 'text' : 'password'}
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      placeholder={t('auth_placeholder_password')}
                      className={`w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary ${lang === 'ar' ? 'pl-12 pr-4' : 'pr-12 pl-4'}`}
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setRegShowPass(!regShowPass)}
                      className={`absolute top-1/2 -translate-y-1/2 text-sidebar-foreground hover:text-primary transition-all cursor-pointer ${lang === 'ar' ? 'left-4' : 'right-4'}`}
                    >
                      {regShowPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all shadow-md active:scale-98"
                >
                  {loading ? 'Creating...' : t('auth_btn_register')}
                </button>

                <div className="text-center text-sm text-sidebar-foreground mt-4">
                  {t('auth_has_account')}{' '}
                  <button 
                    type="button" 
                    onClick={() => setActiveForm('login')} 
                    className="text-primary font-bold hover:underline cursor-pointer"
                  >
                    {t('auth_btn_login_now')}
                  </button>
                </div>
              </form>
            )}

            {/* 3. Recovery Form */}
            {activeForm === 'forgot' && (
              <form onSubmit={handleForgotSubmit} className="flex flex-col gap-5">
                <p className="text-xs text-sidebar-foreground leading-relaxed">
                  {t('auth_forgot_desc')}
                </p>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">{t('auth_label_email')}</label>
                  <input 
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder={t('auth_placeholder_email')}
                    className="w-full px-4 py-3 bg-card border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all"
                >
                  {t('auth_btn_send_link')}
                </button>

                <div className="text-center text-sm text-sidebar-foreground mt-4">
                  <button 
                    type="button" 
                    onClick={() => setActiveForm('login')} 
                    className="text-primary font-bold hover:underline cursor-pointer"
                  >
                    {t('auth_btn_back_login')}
                  </button>
                </div>
              </form>
            )}

            {/* 4. Success Login Screen */}
            {activeForm === 'success' && (
              <div className="flex flex-col items-center justify-center text-center gap-6 animate-fade-in py-8">
                <div className="bg-emerald-500/10 border-2 border-emerald-500 w-[70px] h-[70px] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                  <CheckCircle className="w-9 h-9 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-extrabold text-foreground">{t('auth_success_title')}</h2>
                <p className="text-sm text-sidebar-foreground leading-relaxed px-4">
                  {t('auth_success_msg_prefix')}{successUser}{t('auth_success_msg_suffix')}
                </p>
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3.5 bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-sm rounded-full transition-all shadow-[0_4px_15px_rgba(16,185,129,0.3)] cursor-pointer"
                >
                  {t('auth_btn_enter')}
                </button>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
