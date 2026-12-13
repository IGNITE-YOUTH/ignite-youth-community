
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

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

    // Verify the JWT with Supabase Auth.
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

    if (authError || !user || !user.email || !user.email_confirmed_at) {
      return jsonResponse({ error: 'Please verify your email first.' }, 401)
    }

    // Use the authenticated user's email, never a client-supplied email.
    const normalizedEmail = user.email.trim().toLowerCase()

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const { data: applications, error: queryError } = await adminClient
      .from('membership_applications')
      .select(
        'id, full_name, email, date_of_birth, phone, study_year, state, institution_name, preferred_wing, how_introduced, referred_by_name, referred_by_phone, status, created_at'
      )
      .ilike('email', normalizedEmail)
      .order('created_at', { ascending: false })
      .limit(2)

    if (queryError) {
      console.error('Application lookup failed:', queryError)
      return jsonResponse(
        { error: 'We could not retrieve your application. Please try again.' },
        500
      )
    }

    if (!applications || applications.length === 0) {
      return jsonResponse(
        {
          error:
            "We couldn't find a JOIN IYC application associated with this email address. Please enter the same email address you used when submitting your JOIN IYC membership application. If you haven't applied yet, please complete the JOIN IYC form first.",
        },
        404
      )
    }

    if (applications.length > 1) {
      return jsonResponse(
        {
          error:
            'More than one application is associated with this email address. Please contact the IYC team for assistance.',
        },
        409
      )
    }

    return jsonResponse({
      success: true,
      application: applications[0],
    })
  } catch (error) {
    console.error('Unexpected application lookup error:', error)
    return jsonResponse(
      { error: 'An unexpected error occurred. Please try again.' },
      500
    )
  }
})
