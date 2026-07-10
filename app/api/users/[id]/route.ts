import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service-role';
import { NextResponse } from 'next/server';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Role check (Super Admin only to edit users)
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!callerProfile || callerProfile.role !== 'Super Admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Super Admin access required.' }, { status: 403 });
    }

    // Check if target user exists
    const { data: targetProfile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (profileErr || !targetProfile) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const { name, role, permissions, isActive, phone, bio } = await request.json();

    // Protect Super Admin deactivation
    if (targetProfile.role === 'Super Admin' && isActive === false) {
      return NextResponse.json({ success: false, error: 'Cannot deactivate Super Admin account' }, { status: 430 });
    }

    // Update target profile
    const { data: updatedProfile, error: updateErr } = await supabase
      .from('profiles')
      .update({
        name,
        role,
        permissions,
        is_active: isActive !== undefined ? isActive : targetProfile.is_active,
        phone,
        bio
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (updateErr || !updatedProfile) {
      return NextResponse.json({ success: false, error: updateErr?.message || 'Failed to update user' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updatedProfile.id,
        email: updatedProfile.email,
        name: updatedProfile.name,
        role: updatedProfile.role,
        permissions: updatedProfile.permissions,
        isActive: updatedProfile.is_active
      }
    });

  } catch (err: any) {
    console.error('Update User Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Role check (Super Admin only to delete users)
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!callerProfile || callerProfile.role !== 'Super Admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Super Admin access required.' }, { status: 403 });
    }

    // Check if target user exists
    const { data: targetProfile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (profileErr || !targetProfile) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (targetProfile.role === 'Super Admin') {
      return NextResponse.json({ success: false, error: 'Cannot delete Super Admin' }, { status: 430 });
    }

    // Delete user in Supabase Auth via Admin service role, which cascades to Profiles
    const serviceClient = createServiceRoleClient();
    const { error: deleteAuthErr } = await serviceClient.auth.admin.deleteUser(id);

    if (deleteAuthErr) {
      return NextResponse.json({ success: false, error: deleteAuthErr.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'User deleted successfully' });

  } catch (err: any) {
    console.error('Delete User Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
