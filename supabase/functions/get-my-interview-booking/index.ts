
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      throw new Error('Server configuration is incomplete.')
    }

    const authHeader = req.headers.get('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Authentication required.' }, 401)
    }

    const token = authHeader.slice(7)

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token)

    if (
      authError ||
      !user ||
      !user.email ||
      !user.email_confirmed_at
    ) {
      return jsonResponse(
        { error: 'Please verify your email first.' },
        401,
      )
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const normalizedEmail = user.email.trim().toLowerCase()

    const { data: applications, error: applicationError } =
      await supabase
        .from('membership_applications')
        .select('id')
        .ilike('email', normalizedEmail)
        .limit(2)

    if (applicationError) {
      console.error('Application lookup failed:', applicationError)
      return jsonResponse(
        { error: 'Unable to retrieve your application.' },
        500,
      )
    }

    if (!applications || applications.length === 0) {
      return jsonResponse(
        { error: 'No JOIN IYC application was found for this email.' },
        404,
      )
    }

    if (applications.length > 1) {
      return jsonResponse(
        { error: 'Multiple applications were found. Please contact IYC.' },
        409,
      )
    }

    const applicationId = applications[0].id

    const { data: bookings, error: bookingError } =
      await supabase
        .from('interview_bookings')
        .select(`
          id,
          application_id,
          applicant_name,
          applicant_email,
          starts_at,
          ends_at,
          interview_mode,
          status,
          google_meet_url,
          google_calendar_event_id,
          created_at,
          updated_at
        `)
        .eq('application_id', applicationId)
        .in('status', ['pending', 'confirmed'])
        .order('created_at', { ascending: false })
        .limit(1)

    if (bookingError) {
      console.error('Booking lookup failed:', bookingError)
      return jsonResponse(
        { error: 'Unable to retrieve your interview booking.' },
        500,
      )
    }

    return jsonResponse({
      success: true,
      has_active_booking: Boolean(bookings?.length),
      booking: bookings?.[0] || null,
    })
  } catch (error) {
    console.error('Interview booking lookup error:', error)

    return jsonResponse(
      { error: 'An unexpected error occurred. Please try again.' },
      500,
    )
  }
})
