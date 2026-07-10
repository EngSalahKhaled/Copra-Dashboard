'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useLangStore } from '@/store/langStore';
import { settingsRepository } from '@/repositories/settingsRepository';
import Swal from 'sweetalert2';
import { Building2, Percent, Mail, Database } from 'lucide-react';

export default function Settings() {
  const { t } = useLangStore();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'Super Admin';

  const [activeTab, setActiveTab] = useState<'company' | 'taxes' | 'comms' | 'system'>('company');
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [taxRate, setTaxRate] = useState(15.00);
  const [currency, setCurrency] = useState('SAR');
  
  // E-mail SMTP settings
  const [emailHost, setEmailHost] = useState('');
  const [emailPort, setEmailPort] = useState(587);
  const [emailUser, setEmailUser] = useState('');
  const [emailPass, setEmailPass] = useState('');

  // SMS API settings
  const [smsApiUrl, setSmsApiUrl] = useState('');
  const [smsApiKey, setSmsApiKey] = useState('');

  // Fetch Settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await settingsRepository.getSettings(user?.companyId);
        if (s) {
          setName(s.name || '');
          setAddress(s.address || '');
          setPhone(s.phone || '');
          setEmail(s.email || '');
          setTaxNumber(s.taxNumber || '');
          setTaxRate(Number(s.taxRate) || 15.00);
          setCurrency(s.currency || 'SAR');
          setEmailHost(s.emailHost || '');
          setEmailPort(Number(s.emailPort) || 587);
          setEmailUser(s.emailUser || '');
          setEmailPass(s.emailPass || '');
          setSmsApiUrl(s.smsApiUrl || '');
          setSmsApiKey(s.smsApiKey || '');
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
    loadSettings();
  }, [user?.companyId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Forbidden', 'Only Super Admin can edit settings', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await settingsRepository.updateSettings(user?.companyId, {
        name,
        address,
        phone,
        email,
        taxNumber,
        taxRate,
        currency,
        emailHost,
        emailPort,
        emailUser,
        emailPass,
        smsApiUrl,
        smsApiKey
      });

      if (response) {
        Swal.fire({
          title: 'Success!',
          text: 'Company settings updated successfully',
          icon: 'success',
          confirmButtonColor: '#2563eb'
        });
      }
    } catch (error: any) {
      Swal.fire({
        title: 'Error!',
        text: error.message || 'Failed to update settings',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full animate-slide-up">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">{t('menu_settings')}</h1>
        <p className="text-sm text-sidebar-foreground">Configure your corporate profile, currencies, taxes, and integrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-col gap-1.5 bg-card border border-border p-3 rounded-lg h-fit shadow-sm">
          <button 
            type="button"
            onClick={() => setActiveTab('company')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-sm font-semibold text-xs transition-all text-start cursor-pointer ${activeTab === 'company' ? 'bg-primary text-white' : 'text-sidebar-foreground hover:bg-background'}`}
          >
            <Building2 className="w-4 h-4" />
            <span>Company Profile</span>
          </button>
          
          <button 
            type="button"
            onClick={() => setActiveTab('taxes')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-sm font-semibold text-xs transition-all text-start cursor-pointer ${activeTab === 'taxes' ? 'bg-primary text-white' : 'text-sidebar-foreground hover:bg-background'}`}
          >
            <Percent className="w-4 h-4" />
            <span>Taxes & Currency</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('comms')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-sm font-semibold text-xs transition-all text-start cursor-pointer ${activeTab === 'comms' ? 'bg-primary text-white' : 'text-sidebar-foreground hover:bg-background'}`}
          >
            <Mail className="w-4 h-4" />
            <span>Email & SMS API</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('system')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-sm font-semibold text-xs transition-all text-start cursor-pointer ${activeTab === 'system' ? 'bg-primary text-white' : 'text-sidebar-foreground hover:bg-background'}`}
          >
            <Database className="w-4 h-4" />
            <span>Backup & Branch</span>
          </button>
        </div>

        {/* Configurations Forms Container */}
        <div className="md:col-span-3 bg-card border border-border p-6 rounded-lg shadow-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-start">
            
            {activeTab === 'company' && (
              <div className="flex flex-col gap-4 animate-fade-in">
                <h3 className="font-bold text-base border-b border-border pb-2 mb-2 text-foreground">Company Profile Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">Company Name</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                      required 
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">Company Phone</label>
                    <input 
                      type="text" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">Company Email</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">Corporate Tax Registration</label>
                    <input 
                      type="text" 
                      value={taxNumber} 
                      onChange={(e) => setTaxNumber(e.target.value)}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">Company Physical Address</label>
                  <input 
                    type="text" 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={!isSuperAdmin}
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {activeTab === 'taxes' && (
              <div className="flex flex-col gap-4 animate-fade-in">
                <h3 className="font-bold text-base border-b border-border pb-2 mb-2 text-foreground">Taxes & Currency Parameters</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">Default Corporate Currency</label>
                    <select 
                      value={currency} 
                      onChange={(e) => setCurrency(e.target.value)}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    >
                      <option value="SAR">Saudi Riyal (SAR)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="AED">UAE Dirham (AED)</option>
                      <option value="EGP">Egyptian Pound (EGP)</option>
                    </select>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">VAT Percentage (%)</label>
                    <input 
                      type="number" 
                      value={taxRate} 
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      disabled={!isSuperAdmin}
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50 animate-none"
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'comms' && (
              <div className="flex flex-col gap-4 animate-fade-in">
                <h3 className="font-bold text-base border-b border-border pb-2 mb-2 text-foreground">Email SMTP & SMS Gateway Integrations</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">SMTP Outgoing Server Host</label>
                    <input 
                      type="text" 
                      value={emailHost} 
                      onChange={(e) => setEmailHost(e.target.value)}
                      disabled={!isSuperAdmin}
                      placeholder="smtp.mailgun.org"
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">SMTP Port</label>
                    <input 
                      type="number" 
                      value={emailPort} 
                      onChange={(e) => setEmailPort(Number(e.target.value))}
                      disabled={!isSuperAdmin}
                      placeholder="587"
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">SMTP User (Login)</label>
                    <input 
                      type="text" 
                      value={emailUser} 
                      onChange={(e) => setEmailUser(e.target.value)}
                      disabled={!isSuperAdmin}
                      placeholder="postmaster@yourdomain.com"
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-foreground">SMTP Password</label>
                    <input 
                      type="password" 
                      value={emailPass} 
                      onChange={(e) => setEmailPass(e.target.value)}
                      disabled={!isSuperAdmin}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <hr className="border-border my-2" />

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">SMS Gateway HTTP API URL</label>
                  <input 
                    type="text" 
                    value={smsApiUrl} 
                    onChange={(e) => setSmsApiUrl(e.target.value)}
                    disabled={!isSuperAdmin}
                    placeholder="https://api.unifonic.com/rest/sms/send"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">SMS Gateway Auth API Key</label>
                  <input 
                    type="password" 
                    value={smsApiKey} 
                    onChange={(e) => setSmsApiKey(e.target.value)}
                    disabled={!isSuperAdmin}
                    placeholder="••••••••••••••••••••••••••••"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="flex flex-col gap-4 animate-fade-in">
                <h3 className="font-bold text-base border-b border-border pb-2 mb-2 text-foreground">Branches & Backups Configuration</h3>
                
                <div className="p-4 bg-primary-soft border border-primary/20 rounded-sm text-xs font-semibold leading-relaxed">
                  System backups are performed automatically on a nightly schedule (03:00 UTC). Backup snapshots are stored securely inside cloud archives.
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-foreground">Branch Assignment</label>
                  <select 
                    disabled={!isSuperAdmin}
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none disabled:opacity-50"
                  >
                    <option value="main">Main Corporate Office (Riyadh)</option>
                    <option value="branch-1">Jeddah Sales Branch</option>
                    <option value="branch-2">Khobar Distribution Warehouse</option>
                  </select>
                </div>
              </div>
            )}

            {isSuperAdmin && (
              <button 
                type="submit" 
                disabled={loading}
                className="px-6 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all ml-auto w-fit disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </button>
            )}

          </form>
        </div>

      </div>
    </div>
  );
}
