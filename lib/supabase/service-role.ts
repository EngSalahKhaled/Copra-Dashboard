import { createClient } from '@supabase/supabase-js';

export function createServiceRoleClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey || serviceKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY') || serviceKey === '') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured in .env.local. Please copy the service_role key from your Supabase Dashboard.');
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );
}
