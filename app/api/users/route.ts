import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service-role';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Role check (Super Admin or Manager)
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!callerProfile || !['Super Admin', 'Manager'].includes(callerProfile.role)) {
      return NextResponse.json({ success: false, error: 'Forbidden. Access denied.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const role = searchParams.get('role');
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';

    let query = supabase
      .from('profiles')
      .select('id, name, username, email, phone, role, permissions, is_active, created_at', { count: 'exact' });

    if (search) {
      const safeSearch = search.replace(/[,()%*]/g, '');
      query = query.or(`name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%,username.ilike.%${safeSearch}%`);
    }

    if (role && role !== 'All') {
      query = query.eq('role', role);
    }

    const from = (Number(page) - 1) * Number(limit);
    const to = from + Number(limit) - 1;

    const { data: users, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    // Adapt schema casing to match expected legacy React UI keys
    const adaptedUsers = (users || []).map(u => ({
      id: u.id,
      email: u.email,
      username: u.username,
      name: u.name,
      phone: u.phone,
      role: u.role,
      permissions: u.permissions,
      isActive: u.is_active,
      createdAt: u.created_at
    }));

    const total = count || 0;

    return NextResponse.json({
      success: true,
      users: adaptedUsers,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });

  } catch (err: any) {
    console.error('Get Users Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Role check (Super Admin only to create users)
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!callerProfile || callerProfile.role !== 'Super Admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Super Admin access required.' }, { status: 403 });
    }

    const { name, username, email, password, role, permissions } = await request.json();

    if (!name || !username || !email || !password) {
      return NextResponse.json({ success: false, error: 'Name, username, email, and password are required' }, { status: 400 });
    }

    // Check duplicate in profiles table
    const [{ data: existingByEmail }, { data: existingByUsername }] = await Promise.all([
      supabase.from('profiles').select('id').eq('email', email).maybeSingle(),
      supabase.from('profiles').select('id').eq('username', username).maybeSingle()
    ]);

    if (existingByEmail || existingByUsername) {
      return NextResponse.json({ success: false, error: 'Email or Username already exists' }, { status: 400 });
    }

    // Create user in Supabase Auth via Admin service role
    const serviceClient = createServiceRoleClient();
    const { data: newAuthUser, error: authErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, username }
    });

    if (authErr || !newAuthUser.user) {
      return NextResponse.json({ success: false, error: authErr?.message || 'Failed to create auth user' }, { status: 400 });
    }

    // Update profile role and permissions
    const { data: finalProfile, error: profileErr } = await serviceClient
      .from('profiles')
      .update({
        role: role || 'User',
        permissions: permissions || {},
        is_active: true
      })
      .eq('id', newAuthUser.user.id)
      .select()
      .maybeSingle();

    if (profileErr) {
      console.error('Error updating new profile fields:', profileErr);
    }

    return NextResponse.json({
      success: true,
      user: {
        id: newAuthUser.user.id,
        email: newAuthUser.user.email,
        username,
        name,
        role: role || 'User'
      }
    });

  } catch (err: any) {
    console.error('Create User Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
