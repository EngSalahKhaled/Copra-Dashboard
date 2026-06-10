// Unified Database and Auth Service (Local Storage with Supabase Integration)
// This service abstracts all data operations, facilitating a seamless transition to Supabase.

const DbService = {
  // ==========================================
  // Authentication & User Profile Operations
  // ==========================================
  
  async login(identifier, password) {
    if (supabaseClient) {
      try {
        // Option A: Real Supabase Auth (for standard setups)
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: identifier, // assuming identifier is email
          password: password
        });
        
        if (!error && data.user) {
          const profile = {
            name: data.user.user_metadata?.name || data.user.email.split('@')[0],
            username: data.user.user_metadata?.username || data.user.email.split('@')[0],
            email: data.user.email,
            isSupabase: true
          };
          localStorage.setItem('currentUser', JSON.stringify(profile));
          return { success: true, user: profile };
        }
        
        // Option B: Fallback to querying custom 'users' table if Auth is configured differently
        const { data: userData, error: userError } = await supabaseClient
          .from('users')
          .select('*')
          .or(`email.eq.${identifier},username.eq.${identifier}`)
          .eq('password', password)
          .single();
          
        if (!userError && userData) {
          const profile = {
            name: userData.name,
            username: userData.username,
            email: userData.email,
            isSupabase: true
          };
          localStorage.setItem('currentUser', JSON.stringify(profile));
          return { success: true, user: profile };
        }
      } catch (err) {
        console.error('Supabase auth failed, trying fallback...', err);
      }
    }
    
    // Fallback: Local Storage login
    const usersDB = JSON.parse(localStorage.getItem('usersDB')) || [];
    const localUser = usersDB.find(u => (u.email === identifier || u.username === identifier) && u.password === password);
    if (localUser) {
      const profile = { name: localUser.name, username: localUser.username, email: localUser.email };
      localStorage.setItem('currentUser', JSON.stringify(profile));
      return { success: true, user: profile };
    }
    return { success: false, error: 'Invalid credentials' };
  },

  async register(name, username, email, password) {
    if (supabaseClient) {
      try {
        // Option A: Real Supabase Auth Sign Up
        const { data, error } = await supabaseClient.auth.signUp({
          email: email,
          password: password,
          options: {
            data: { name: name, username: username }
          }
        });

        if (!error && data.user) {
          // Sync profile details to a custom profiles table if it exists
          await supabaseClient.from('profiles').upsert({
            id: data.user.id,
            name: name,
            username: username,
            email: email
          });
          
          const profile = { name, username, email, isSupabase: true };
          localStorage.setItem('currentUser', JSON.stringify(profile));
          return { success: true, user: profile };
        }

        // Option B: Fallback to custom 'users' table
        const { error: insertError } = await supabaseClient
          .from('users')
          .insert([{ name, username, email, password }]);
          
        if (!insertError) {
          const profile = { name, username, email, isSupabase: true };
          localStorage.setItem('currentUser', JSON.stringify(profile));
          return { success: true, user: profile };
        }
      } catch (err) {
        console.error('Supabase registration failed, trying fallback...', err);
      }
    }

    // Fallback: Local Storage registration
    const usersDB = JSON.parse(localStorage.getItem('usersDB')) || [];
    if (usersDB.some(u => u.email === email || u.username === username)) {
      return { success: false, error: 'User already exists' };
    }
    const newUser = { name, username, email, password };
    usersDB.push(newUser);
    localStorage.setItem('usersDB', JSON.stringify(usersDB));
    
    const profile = { name, username, email };
    localStorage.setItem('currentUser', JSON.stringify(profile));
    return { success: true, user: profile };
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
        console.error('Failed to fetch profile from Supabase:', err);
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
            console.error('Supabase profile save error:', error);
          }
        }
      } catch (err) {
        console.error('Supabase profile save failed, trying local storage fallback...', err);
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
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data;
    }
    return JSON.parse(localStorage.getItem('my_invoices')) || [];
  },

  async saveInvoice(invoice) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('invoices')
        .upsert([invoice]);
      if (!error) return { success: true };
    }
    const invoices = JSON.parse(localStorage.getItem('my_invoices')) || [];
    const index = invoices.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      invoices[index] = invoice;
    } else {
      invoices.push(invoice);
    }
    localStorage.setItem('my_invoices', JSON.stringify(invoices));
    return { success: true };
  },

  // ==========================================
  // Orders & Reservations Operations
  // ==========================================
  
  async getOrders() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('orders')
        .select('*')
        .order('date', { ascending: false });
      if (!error) return data;
    }
    return JSON.parse(localStorage.getItem('my_orders')) || [];
  },

  async saveOrder(order) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('orders')
        .upsert([order]);
      if (!error) return { success: true };
    }
    const orders = JSON.parse(localStorage.getItem('my_orders')) || [];
    const index = orders.findIndex(o => o.id === order.id);
    if (index >= 0) {
      orders[index] = order;
    } else {
      orders.push(order);
    }
    localStorage.setItem('my_orders', JSON.stringify(orders));
    return { success: true };
  },

  // ==========================================
  // Products & Services Operations
  // ==========================================
  
  async getProducts() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('products')
        .select('*');
      if (!error) return data;
    }
    return JSON.parse(localStorage.getItem('my_products')) || [];
  },

  async saveProduct(product) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('products')
        .upsert([product]);
      if (!error) return { success: true };
    }
    const products = JSON.parse(localStorage.getItem('my_products')) || [];
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      products[index] = product;
    } else {
      products.push(product);
    }
    localStorage.setItem('my_products', JSON.stringify(products));
    return { success: true };
  },

  // ==========================================
  // Coupons Operations
  // ==========================================
  
  async getCoupons() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) return data;
    }
    return JSON.parse(localStorage.getItem('my_coupons')) || [];
  },

  async saveCoupon(coupon) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('coupons')
        .upsert([coupon]);
      if (!error) return { success: true };
    }
    const coupons = JSON.parse(localStorage.getItem('my_coupons')) || [];
    const index = coupons.findIndex(c => c.id === coupon.id || c.code === coupon.code);
    if (index >= 0) {
      coupons[index] = coupon;
    } else {
      coupons.push(coupon);
    }
    localStorage.setItem('my_coupons', JSON.stringify(coupons));
    return { success: true };
  }
};
