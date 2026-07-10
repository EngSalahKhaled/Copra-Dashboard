import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { identifier, password } = await request.json();
    
    // We bypass cookies creation for service clients or use server client context
    const supabase = await createClient();

    let email = identifier;
    // Resolve email if username was provided instead
    if (identifier && !identifier.includes('@')) {
      const { data: profileData, error: lookupErr } = await supabase
        .from('profiles')
        .select('email')
        .eq('username', identifier)
        .maybeSingle();
      
      if (profileData?.email) {
        email = profileData.email;
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }

    // Retrieve profile info from profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ success: false, error: 'User profile not found' }, { status: 404 });
    }

    if (!profile.is_active) {
      return NextResponse.json({ success: false, error: 'Account has been deactivated. Contact system admin.' }, { status: 430 });
    }

    return NextResponse.json({
      success: true,
      accessToken: data.session?.access_token || null,
      refreshToken: data.session?.refresh_token || null,
      user: {
        id: profile.id,
        email: profile.email,
        username: profile.username,
        name: profile.name,
        role: profile.role,
        permissions: profile.permissions,
        avatar: profile.avatar,
        companyId: profile.company_id
      }
    });

  } catch (err: any) {
    console.error('Login Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
