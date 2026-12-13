
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ success: false, error: 'Method not allowed.' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const authHeader = req.headers.get('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse(
        { success: false, error: 'Authentication required.' },
        401,
      )
    }

    const token = authHeader.replace('Bearer ', '')

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token)

    if (authError || !user) {
      return jsonResponse(
        { success: false, error: 'Invalid or expired session.' },
        401,
      )
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { data: admin, error: adminError } = await adminClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !admin) {
      return jsonResponse(
        { success: false, error: 'Admin access required.' },
        403,
      )
    }

    const { data: bookings, error: bookingsError } = await adminClient
      .from('interview_bookings')
      .select(`
        id,
        application_id,
        schedule_id,
        applicant_name,
        applicant_email,
        starts_at,
        ends_at,
        interview_mode,
        status,
        google_meet_url,
        created_at,
        updated_at
      `)
      .order('starts_at', { ascending: false })
      .limit(1000)

    if (bookingsError) {
      console.error('Bookings query error:', bookingsError)

      return jsonResponse(
        { success: false, error: 'Unable to retrieve interview bookings.' },
        500,
      )
    }

    return jsonResponse({
      success: true,
      bookings: bookings || [],
    })
  } catch (error) {
    console.error('Unexpected error:', error)

    return jsonResponse(
      { success: false, error: 'An unexpected server error occurred.' },
      500,
    )
  }
})
