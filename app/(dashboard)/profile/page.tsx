'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useLangStore } from '@/store/langStore';
import { hrRepository } from '@/repositories/hrRepository';
import Swal from 'sweetalert2';

export default function Profile() {
  const { t, lang } = useLangStore();
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [loading, setLoading] = useState(false);

  // File Upload base64 helper
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    setLoading(true);
    try {
      const updated = await hrRepository.updateEmployee(user.id, {
        name,
        phone,
        bio,
        avatar
      });

      if (updated) {
        updateUser(updated);
        Swal.fire({
          title: 'Success!',
          text: 'Profile updated successfully',
          icon: 'success',
          confirmButtonColor: '#2563eb'
        });
      }
    } catch (error: any) {
      Swal.fire({
        title: 'Error!',
        text: error.message || 'Failed to update profile',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'SK';
  };

  return (
    <div className="max-w-4xl mx-auto w-full animate-slide-up">
      <div className="flex flex-col gap-2 mb-6">
        <h1 className="font-display font-extrabold text-3xl text-foreground">{t('menu_profile')}</h1>
        <p className="text-sm text-sidebar-foreground">Manage your personal account credentials and details.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Avatar Column */}
        <div className="bg-card border border-border p-6 rounded-lg shadow-sm flex flex-col items-center gap-4 h-fit">
          <div className="relative group cursor-pointer w-28 h-28 rounded-full bg-gradient-to-br from-blue-500 to-primary p-[2px]">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center font-bold text-2xl overflow-hidden">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                getInitials(name)
              )}
            </div>
            <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-xs font-bold">
              Change
              <input type="file" onChange={handleAvatarChange} className="hidden" accept="image/*" />
            </label>
          </div>
          <div className="text-center">
            <h3 className="font-bold text-lg text-foreground">{name}</h3>
            <span className="text-xs bg-primary-soft text-primary px-3 py-1 rounded-full font-bold border border-primary/10">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Right Info Form */}
        <div className="md:col-span-2 bg-card border border-border p-6 rounded-lg shadow-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">Email Address</label>
                <input 
                  type="text" 
                  value={user?.email || ''} 
                  disabled 
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-sidebar-foreground cursor-not-allowed text-left" 
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">Username</label>
                <input 
                  type="text" 
                  value={user?.username || ''} 
                  disabled 
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-sm text-sm text-sidebar-foreground cursor-not-allowed text-left" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">Full Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className={`w-full px-4 py-2.5 bg-card border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none ${lang === 'ar' ? 'text-right' : 'text-left'}`} 
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-foreground">Phone Number</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  className={`w-full px-4 py-2.5 bg-card border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none ${lang === 'ar' ? 'text-right' : 'text-left'}`} 
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground">Bio / About Me</label>
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)} 
                rows={4}
                className={`w-full px-4 py-2.5 bg-card border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none resize-none ${lang === 'ar' ? 'text-right' : 'text-left'}`} 
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`px-6 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all w-fit disabled:opacity-50 ${lang === 'ar' ? 'mr-auto' : 'ml-auto'}`}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
