// Supabase Integration Configuration Client
// This file initializes Supabase dynamically using credentials configured in settings.

const SupabaseConfig = {
  getCredentials() {
    let url = localStorage.getItem('supabase_url');
    let anonKey = localStorage.getItem('supabase_anon_key');
    
    // Auto-correct typo from previous setup if present in localStorage
    if (url === 'https://tizkltrfmjtoemkvdwjr.supabase.co') {
      url = 'https://tizkltrmfjtoemkvdwjr.supabase.co';
      localStorage.setItem('supabase_url', url);
    }
    
    // Auto pre-populate defaults provided by the user
    if (!url || !anonKey) {
      url = 'https://tizkltrmfjtoemkvdwjr.supabase.co';
      anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpemtsdHJtZmp0b2Vta3Zkd2pyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwOTY4MzMsImV4cCI6MjA5NjY3MjgzM30.WFyJ6T_c3jdUfzmwhLLMmRGf4I0YbHjp5JVVpP6ievw';
      localStorage.setItem('supabase_url', url);
      localStorage.setItem('supabase_anon_key', anonKey);
    }
    
    return { url, anonKey };
  },
  
  saveCredentials(url, anonKey) {
    localStorage.setItem('supabase_url', url);
    localStorage.setItem('supabase_anon_key', anonKey);
    // Reload to re-initialize client
    window.location.reload();
  },

  isConfigured() {
    const creds = this.getCredentials();
    return creds.url && creds.anonKey;
  }
};

// Initialize Supabase client if configured
let supabaseClient = null;

if (typeof supabase !== 'undefined' && SupabaseConfig.isConfigured()) {
  const creds = SupabaseConfig.getCredentials();
  try {
    supabaseClient = supabase.createClient(creds.url, creds.anonKey);
    console.log('Supabase initialized successfully!');
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
  }
}
