import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { name, phone, bio, avatar } = await request.json();

    // Update public.profiles table
    const { data: updatedProfile, error: updateErr } = await supabase
      .from('profiles')
      .update({
        name,
        phone,
        bio,
        avatar
      })
      .eq('id', user.id)
      .select()
      .maybeSingle();

    if (updateErr || !updatedProfile) {
      return NextResponse.json({ success: false, error: updateErr?.message || 'Failed to update profile' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updatedProfile.id,
        email: updatedProfile.email,
        username: updatedProfile.username,
        name: updatedProfile.name,
        phone: updatedProfile.phone,
        bio: updatedProfile.bio,
        avatar: updatedProfile.avatar,
        role: updatedProfile.role,
        permissions: updatedProfile.permissions,
        companyId: updatedProfile.company_id
      }
    });

  } catch (err: any) {
    console.error('Update Profile Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
