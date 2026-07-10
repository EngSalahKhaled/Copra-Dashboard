import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Retrieve user's profile to get company_id
    let { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('company_id, name')
      .eq('id', user.id)
      .maybeSingle();

    if (profileErr || !profile) {
      return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 });
    }

    let companyId = profile.company_id;

    // Self-healing: if company_id is null, assign a new company_id
    if (!companyId) {
      companyId = crypto.randomUUID();
      // Update profile
      await supabase
        .from('profiles')
        .update({ company_id: companyId })
        .eq('id', user.id);
    }

    // Query company_settings table isolated by company_id
    let { data: settings, error } = await supabase
      .from('company_settings')
      .select('*')
      .eq('company_id', companyId)
      .maybeSingle();

    if (!settings) {
      // Create default settings for this company if not exists
      const { data: defaultSettings, error: insertError } = await supabase
        .from('company_settings')
        .insert({
          company_id: companyId,
          name: profile.name ? `${profile.name}'s Company` : 'Copra Enterprise ERP',
          currency: 'SAR',
          tax_rate: 15.00,
          invoice_prefix: 'INV-',
          created_by: user.id
        })
        .select()
        .single();

      if (insertError) {
        return NextResponse.json({ success: false, error: insertError.message }, { status: 500 });
      }
      settings = defaultSettings;
    }

    // Adapt database snake_case keys to camelCase keys for frontend compatibility
    const adaptedSettings = {
      id: settings.id,
      companyId: settings.company_id,
      name: settings.name,
      logo: settings.logo,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      taxNumber: settings.tax_number,
      taxRate: Number(settings.tax_rate),
      currency: settings.currency,
      invoicePrefix: settings.invoice_prefix,
      emailHost: settings.email_host,
      emailPort: settings.email_port,
      emailUser: settings.email_user,
      emailPass: settings.email_pass,
      smsApiUrl: settings.sms_api_url,
      smsApiKey: settings.sms_api_key
    };

    return NextResponse.json({ success: true, settings: adaptedSettings });

  } catch (err: any) {
    console.error('Settings GET Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Verify role (Must be Super Admin to modify company settings)
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id, role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || profile.role !== 'Super Admin') {
      return NextResponse.json({ success: false, error: 'Forbidden. Super Admin access required.' }, { status: 403 });
    }

    const companyId = profile.company_id;
    if (!companyId) {
      return NextResponse.json({ success: false, error: 'Company ID not associated with user' }, { status: 400 });
    }

    const body = await request.json();
    const {
      name, logo, address, phone, email, taxNumber, taxRate, currency, invoicePrefix,
      emailHost, emailPort, emailUser, emailPass, smsApiUrl, smsApiKey
    } = body;

    const { data: settings, error } = await supabase
      .from('company_settings')
      .upsert({
        company_id: companyId,
        name,
        logo,
        address,
        phone,
        email,
        tax_number: taxNumber,
        tax_rate: taxRate,
        currency,
        invoice_prefix: invoicePrefix || 'INV-',
        email_host: emailHost,
        email_port: emailPort,
        email_user: emailUser,
        email_pass: emailPass,
        sms_api_url: smsApiUrl,
        sms_api_key: smsApiKey,
        created_by: user.id,
        updated_at: new Date().toISOString()
      }, { onConflict: 'company_id' })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    // Adapt database snake_case keys to camelCase keys for frontend compatibility
    const adaptedSettings = {
      id: settings.id,
      companyId: settings.company_id,
      name: settings.name,
      logo: settings.logo,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
      taxNumber: settings.tax_number,
      taxRate: Number(settings.tax_rate),
      currency: settings.currency,
      invoicePrefix: settings.invoice_prefix,
      emailHost: settings.email_host,
      emailPort: settings.email_port,
      emailUser: settings.email_user,
      emailPass: settings.email_pass,
      smsApiUrl: settings.sms_api_url,
      smsApiKey: settings.sms_api_key
    };

    return NextResponse.json({ success: true, settings: adaptedSettings });

  } catch (err: any) {
    console.error('Settings PUT Route Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

