// Unified Database and Auth Service (Local Storage with Supabase Integration)
// This service abstracts all data operations, facilitating a seamless transition to Supabase.

const DbService = {
  // ==========================================
  // Authentication & User Profile Operations
  // ==========================================
  
  async login(identifier, password) {
    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: identifier,
          password: password
        });
        
        if (error) {
          return { success: false, error: error.message };
        }

        if (data && data.user) {
          // Fetch user's profile and check status/role
          const { data: profile, error: profileError } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileError || !profile) {
            return { success: false, error: 'فشل في تحميل بيانات الصلاحيات والمستخدم.' };
          }

          if (profile.is_active === false) {
            await supabaseClient.auth.signOut();
            return { success: false, error: 'تم تعطيل هذا الحساب بواسطة مدير النظام.' };
          }

          localStorage.setItem('currentUser', JSON.stringify(profile));
          return { success: true, user: profile };
        }
      } catch (err) {
        return { success: false, error: err.message || 'حدث خطأ في الاتصال بقاعدة البيانات.' };
      }
    }
    return { success: false, error: 'الاتصال بقاعدة بيانات Supabase غير مهيأ.' };
  },

  async register(name, username, email, password) {
    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email: email,
          password: password,
          options: {
            data: { name: name, username: username }
          }
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data && data.user) {
          // Sync profile fields if trigger didn't catch everything or needs update
          const { error: upsertError } = await supabaseClient.from('profiles').upsert({
            id: data.user.id,
            name: name,
            username: username,
            email: email
          });

          if (upsertError) {
            console.error("Profile sync error on registration:", upsertError);
          }

          // Fetch the final profile created
          const { data: profile } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const finalProfile = profile || { name, username, email, role: 'User', is_active: true };
          
          localStorage.setItem('currentUser', JSON.stringify(finalProfile));
          return { success: true, user: finalProfile };
        }
      } catch (err) {
        return { success: false, error: err.message || 'حدث خطأ أثناء التسجيل.' };
      }
    }
    return { success: false, error: 'الاتصال بقاعدة بيانات Supabase غير مهيأ.' };
  },

  async getProfile(email) {
    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('profiles')
          .select('*')
          .eq('email', email)
          .maybeSingle();
        if (!error && data) {
          return { success: true, profile: data };
        }
      } catch (err) {
        // Silent fallback to local storage
      }
    }
    
    // Fallback: Local Storage
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};
    if (currentUser.email === email) {
      return { success: true, profile: currentUser };
    }
    const usersDB = JSON.parse(localStorage.getItem('usersDB')) || [];
    const localUser = usersDB.find(u => u.email === email);
    if (localUser) {
      return { success: true, profile: localUser };
    }
    return { success: false, error: 'Profile not found' };
  },

  async saveProfile(email, profileData) {
    if (supabaseClient) {
      try {
        let userId = null;
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (user) {
          userId = user.id;
        } else {
          const { data } = await supabaseClient
            .from('profiles')
            .select('id')
            .eq('email', email)
            .maybeSingle();
          if (data) userId = data.id;
        }

        if (userId) {
          const { error } = await supabaseClient
            .from('profiles')
            .upsert({
              id: userId,
              name: profileData.name,
              username: profileData.username || email.split('@')[0],
              email: email,
              phone: profileData.phone,
              bio: profileData.bio,
              avatar: profileData.avatar
            });
          if (!error) {
            const localProfile = { ...profileData, email, isSupabase: true };
            localStorage.setItem('currentUser', JSON.stringify(localProfile));
            return { success: true, profile: localProfile };
          } else {
            // Silent — will fallback to local storage
          }
        }
      } catch (err) {
        // Silent fallback to local storage
      }
    }

    // Fallback: Local Storage
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};
    const localProfile = { 
      ...currentUser, 
      name: profileData.name,
      phone: profileData.phone,
      bio: profileData.bio,
      avatar: profileData.avatar,
      title: profileData.title
    };
    
    localStorage.setItem('currentUser', JSON.stringify(localProfile));
    
    const usersDB = JSON.parse(localStorage.getItem('usersDB')) || [];
    const userIndex = usersDB.findIndex(u => u.email === email);
    if (userIndex >= 0) {
      usersDB[userIndex] = { ...usersDB[userIndex], ...localProfile };
      localStorage.setItem('usersDB', JSON.stringify(usersDB));
    }
    return { success: true, profile: localProfile };
  },

  // ==========================================
  // Invoices & Billing Operations
  // ==========================================
  
  async getInvoices() {
    if (!supabaseClient) return [];
    try {
      const { data, error } = await supabaseClient
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data;
      console.error("Error fetching invoices:", error);
    } catch (err) {
      console.error("Invoices fetch exception:", err);
    }
    return [];
  },

  async saveInvoice(invoice) {
    if (!supabaseClient) return { success: false, error: 'Supabase client not initialized' };
    try {
      const { error } = await supabaseClient
        .from('invoices')
        .upsert([invoice]);
      if (!error) return { success: true };
      return { success: false, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  // ==========================================
  // Orders & Reservations Operations
  // ==========================================
  
  async getOrders() {
    if (!supabaseClient) return [];
    try {
      const { data, error } = await supabaseClient
        .from('orders')
        .select('*')
        .order('date', { ascending: false });
      if (!error) return data;
      console.error("Error fetching orders:", error);
    } catch (err) {
      console.error("Orders fetch exception:", err);
    }
    return [];
  },

  async saveOrder(order) {
    if (!supabaseClient) return { success: false, error: 'Supabase client not initialized' };
    try {
      const { error } = await supabaseClient
        .from('orders')
        .upsert([order]);
      if (!error) return { success: true };
      return { success: false, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  // ==========================================
  // Products & Services Operations
  // ==========================================
  
  async getProducts() {
    if (!supabaseClient) return [];
    try {
      const { data, error } = await supabaseClient
        .from('products')
        .select('*');
      if (!error) return data;
      console.error("Error fetching products:", error);
    } catch (err) {
      console.error("Products fetch exception:", err);
    }
    return [];
  },

  async saveProduct(product) {
    if (!supabaseClient) return { success: false, error: 'Supabase client not initialized' };
    try {
      const { error } = await supabaseClient
        .from('products')
        .upsert([product]);
      if (!error) return { success: true };
      return { success: false, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  // ==========================================
  // Coupons Operations
  // ==========================================
  
  async getCoupons() {
    if (!supabaseClient) return [];
    try {
      const { data, error } = await supabaseClient
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data;
      console.error("Error fetching coupons:", error);
    } catch (err) {
      console.error("Coupons fetch exception:", err);
    }
    return [];
  },

  async saveCoupon(coupon) {
    if (!supabaseClient) return { success: false, error: 'Supabase client not initialized' };
    try {
      const { error } = await supabaseClient
        .from('coupons')
        .upsert([coupon]);
      if (!error) return { success: true };
      return { success: false, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  // ==========================================
  // Customers Operations
  // ==========================================
  
  async getCustomers() {
    if (!supabaseClient) return [];
    try {
      const { data, error } = await supabaseClient
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data;
      console.error("Error fetching customers:", error);
    } catch (err) {
      console.error("Customers fetch exception:", err);
    }
    return [];
  },

  async saveCustomer(customer) {
    if (!supabaseClient) return { success: false, error: 'Supabase client not initialized' };
    try {
      const { data, error } = await supabaseClient
        .from('customers')
        .upsert([customer])
        .select();
      if (!error) return { success: true, data: data[0] };
      return { success: false, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  // ==========================================
  // Realtime Subscriptions
  // ==========================================

  setupRealtimeSubscriptions(callback) {
    if (!supabaseClient) return null;
    
    // Subscribe to orders and invoices changes
    const channel = supabaseClient.channel('dashboard-metrics')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
        if (callback) callback('orders', payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, payload => {
        if (callback) callback('invoices', payload);
      })
      .subscribe();
      
    return channel;
  },

  // ==========================================
  // Super Admin - User Management operations
  // ==========================================
  async getAllProfiles() {
    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('profiles')
          .select('*')
          .order('name', { ascending: true });
        if (!error) return data;
        console.error("Error fetching profiles:", error);
      } catch (err) {
        console.error("Profiles fetch exception:", err);
      }
    }
    return [];
  },

  async updateUserRole(id, role) {
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('profiles')
          .update({ role })
          .eq('id', id);
        return { success: !error, error };
      } catch (err) {
        return { success: false, error: err };
      }
    }
    return { success: false, error: 'Supabase client not initialized' };
  },

  async updateUserStatus(id, isActive) {
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('profiles')
          .update({ is_active: isActive })
          .eq('id', id);
        return { success: !error, error };
      } catch (err) {
        return { success: false, error: err };
      }
    }
    return { success: false, error: 'Supabase client not initialized' };
  },

  async adminCreateUser(name, username, email, password, role) {
    if (supabaseClient) {
      try {
        const creds = SupabaseConfig.getCredentials();
        // Create temporary client without persisting session to avoid signing out the current admin
        const tempClient = supabase.createClient(creds.url, creds.anonKey, {
          auth: { persistSession: false }
        });

        const { data, error } = await tempClient.auth.signUp({
          email: email,
          password: password,
          options: {
            data: { name: name, username: username }
          }
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data && data.user) {
          // Update the role in profiles table (since trigger handle_new_user creates it as default 'User')
          const { error: updateError } = await supabaseClient
            .from('profiles')
            .update({ role: role })
            .eq('id', data.user.id);

          if (updateError) {
            console.error("Error setting custom role on admin creation:", updateError);
          }

          return { success: true, user: data.user };
        }
      } catch (err) {
        return { success: false, error: err.message || 'حدث خطأ أثناء إنشاء الحساب.' };
      }
    }
    return { success: false, error: 'الاتصال بقاعدة بيانات Supabase غير مهيأ.' };
  }
};
