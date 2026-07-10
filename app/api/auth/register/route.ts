import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { name, username, email, password } = await request.json();
    const supabase = await createClient();

    // Check duplicate username in profiles table
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ success: false, error: 'Username already registered' }, { status: 400 });
    }

    // Call Supabase signUp
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          username,
        }
      }
    });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    if (!data.user) {
      return NextResponse.json({ success: false, error: 'Registration failed' }, { status: 400 });
    }

    // Determine if this is the first user registered in profiles
    const { count, error: countErr } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const totalProfiles = count || 0;
    const role = totalProfiles <= 1 ? 'Super Admin' : 'User';
    const permissions = role === 'Super Admin' ? { all: true } : {};

    // Update profile role and permissions
    const { data: updatedProfile, error: updateErr } = await supabase
      .from('profiles')
      .update({ role, permissions })
      .eq('id', data.user.id)
      .select()
      .maybeSingle();

    if (updateErr) {
      console.error('Error updating new profile role:', updateErr);
    }

    const finalProfile = updatedProfile || {
      id: data.user.id,
      email,
      username,
      name,
      role,
      permissions
    };

    return NextResponse.json({
      success: true,
      accessToken: data.session?.access_token || null,
      refreshToken: data.session?.refresh_token || null,
      user: {
        id: finalProfile.id,
        email: finalProfile.email,
        username: finalProfile.username,
        name: finalProfile.name,
        role: finalProfile.role,
        permissions: finalProfile.permissions,
        companyId: finalProfile.company_id
      }
    });

  } catch (err: any) {
    console.error('Register Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
