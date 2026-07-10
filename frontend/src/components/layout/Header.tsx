import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLangStore } from '../../store/langStore';
import { useAuthStore } from '../../store/authStore';
import { 
  Search, 
  Sun, 
  Moon, 
  Bell, 
  ChevronDown, 
  User, 
  Settings as SettingsIcon, 
  LogOut,
  ShoppingBag,
  UserPlus,
  TrendingUp
} from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { t, lang, switchLanguage } = useLangStore();
  const { user, clearAuth } = useAuthStore();
  
  const [theme, setTheme] = useState(localStorage.getItem('apex-theme') || 'dark');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Sync theme class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('apex-theme', theme);
  }, [theme]);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLangToggle = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    switchLanguage(nextLang);
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'SK';
  };

  return (
    <header className="h-[75px] bg-card/75 dark:bg-card/75 backdrop-blur-md border-b border-border px-8 flex items-center justify-between sticky top-0 z-40 transition-colors duration-200 select-none">
      
      {/* Search Input Container */}
      <div className="flex items-center relative w-[320px]">
        <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
        <input 
          type="text" 
          placeholder={t('search_placeholder')}
          className={`w-full py-2 bg-background border border-transparent rounded-sm text-sm text-foreground placeholder:text-sidebar-foreground focus:border-primary focus:bg-card/50 transition-all outline-none ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4'}`}
        />
      </div>

      {/* Actions Toolbar */}
      <div className="flex items-center gap-3">
        
        {/* Language Switch */}
        <button 
          onClick={handleLangToggle}
          className="px-3 py-1 bg-background hover:bg-card/80 border border-border text-foreground font-semibold text-xs rounded-full cursor-pointer flex items-center justify-center transition-all"
        >
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="w-9 h-9 border border-border text-sidebar-foreground rounded-sm flex items-center justify-center hover:bg-background/80 hover:text-foreground cursor-pointer transition-all"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-[18px] h-[18px] text-amber-400" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-9 h-9 border border-border text-sidebar-foreground rounded-sm flex items-center justify-center hover:bg-background/80 hover:text-foreground cursor-pointer relative transition-all"
          >
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-[7px] right-[7px] w-[7px] h-[7px] bg-red-500 rounded-full border border-card"></span>
          </button>

          {notifOpen && (
            <div className={`absolute top-11 bg-card border border-border w-[320px] rounded-md shadow-lg overflow-hidden z-50 animate-fade-in ${lang === 'ar' ? 'left-0' : 'right-0'}`}>
              <div className="px-4 py-3 border-b border-border flex justify-between items-center">
                <span className="font-bold text-sm text-foreground">Notifications</span>
                <span className="text-[10px] bg-blue-500/10 text-primary px-2 py-0.5 rounded-full font-bold">2 New</span>
              </div>
              <div className="max-h-[280px] overflow-y-auto divide-y divide-border">
                
                <div className="p-4 hover:bg-background/50 flex gap-3 cursor-pointer text-start">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-primary flex-shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground font-semibold leading-normal">
                      New order received <strong>#ORD-90210</strong>
                    </p>
                    <span className="text-[10px] text-sidebar-foreground">2 mins ago</span>
                  </div>
                </div>

                <div className="p-4 hover:bg-background/50 flex gap-3 cursor-pointer text-start">
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 flex-shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground font-semibold leading-normal">
                      New user registered: <strong>Omar Khaled</strong>
                    </p>
                    <span className="text-[10px] text-sidebar-foreground">1 hour ago</span>
                  </div>
                </div>

                <div className="p-4 hover:bg-background/50 flex gap-3 cursor-pointer text-start">
                  <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-400 flex-shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground font-semibold leading-normal">
                      Monthly revenue report generated
                    </p>
                    <span className="text-[10px] text-sidebar-foreground">5 hours ago</span>
                  </div>
                </div>

              </div>
              <div className="px-4 py-2 border-t border-border text-center">
                <a href="#" className="text-xs text-primary font-bold hover:underline">View All Notifications</a>
              </div>
            </div>
          )}
        </div>

        <div className="w-[1px] h-5 bg-border mx-1"></div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <div 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-sm hover:bg-background/80 cursor-pointer select-none transition-all"
          >
            <div className="w-[30px] h-[30px] rounded-full bg-gradient-to-br from-blue-500 to-primary p-[1px] flex-shrink-0">
              <div className="w-full h-full rounded-full bg-card text-foreground flex items-center justify-center font-bold text-[10px]">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                ) : (
                  getInitials(user?.name || 'Salah Khaled')
                )}
              </div>
            </div>
            <div className="hidden md:flex flex-col text-start leading-none">
              <span className="text-xs font-bold text-foreground truncate max-w-[100px]">{user?.name || 'Salah Khaled'}</span>
              <span className="text-[10px] text-sidebar-foreground">{user?.role || 'Super Admin'}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sidebar-foreground" />
          </div>

          {profileOpen && (
            <div className={`absolute top-11 bg-card border border-border w-[240px] rounded-md shadow-lg overflow-hidden z-50 animate-fade-in ${lang === 'ar' ? 'left-0' : 'right-0'}`}>
              <div className="p-4 border-b border-border flex gap-3 text-start items-center">
                <div className="w-[36px] h-[36px] rounded-full bg-gradient-to-br from-blue-500 to-primary p-[1px] flex-shrink-0">
                  <div className="w-full h-full rounded-full bg-card text-foreground flex items-center justify-center font-bold text-xs">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      getInitials(user?.name || 'Salah Khaled')
                    )}
                  </div>
                </div>
                <div className="flex flex-col overflow-hidden">
                  <h4 className="text-xs font-bold text-foreground truncate">{user?.name || 'Salah Khaled'}</h4>
                  <p className="text-[10px] text-sidebar-foreground truncate">{user?.email || 'info@salahkhaled.com'}</p>
                </div>
              </div>
              <div className="p-1 divide-y divide-border/20 text-start">
                
                <div className="py-1">
                  <Link 
                    to="/profile" 
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-sidebar-foreground hover:text-foreground hover:bg-background/80 rounded-sm"
                  >
                    <User className="w-4 h-4 text-sidebar-foreground" />
                    <span>{t('menu_profile')}</span>
                  </Link>
                  <Link 
                    to="/settings" 
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-xs font-semibold text-sidebar-foreground hover:text-foreground hover:bg-background/80 rounded-sm"
                  >
                    <SettingsIcon className="w-4 h-4 text-sidebar-foreground" />
                    <span>{t('menu_settings')}</span>
                  </Link>
                </div>

                <div className="py-1">
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-sm text-start"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Logout</span>
                  </button>
                </div>

              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}
