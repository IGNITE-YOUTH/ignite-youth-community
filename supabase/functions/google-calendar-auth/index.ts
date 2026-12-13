
import { createClient } from 'npm:@supabase/supabase-js@2'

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
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const clientId = Deno.env.get('GOOGLE_CLIENT_ID')!
    const redirectUri = Deno.env.get('GOOGLE_REDIRECT_URI')!

    if (!supabaseUrl || !anonKey || !serviceRoleKey || !clientId || !redirectUri) {
      throw new Error('Required environment configuration is missing.')
    }

    // Verify the signed-in administrator.
    const authHeader = req.headers.get('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Authentication required.' }, 401)
    }

    const jwt = authHeader.slice(7)

    const userClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: { Authorization: `Bearer ${jwt}` },
      },
    })

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()

    if (userError || !user) {
      return jsonResponse({ error: 'Invalid login session.' }, 401)
    }

    // Check that this user is an IYC administrator.
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const { data: admin, error: adminError } = await adminClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !admin) {
      return jsonResponse({ error: 'Administrator access required.' }, 403)
    }

    // Generate a one-time OAuth state value.
    const state = crypto.randomUUID()

    const { error: stateError } = await adminClient
      .from('google_oauth_states')
      .insert({
        state,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      })

    if (stateError) {
      console.error('Could not save OAuth state:', stateError.message)
      return jsonResponse({ error: 'Could not start Google connection.' }, 500)
    }

    // Build Google's authorisation URL.
    const googleUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')

    googleUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: [
        'openid',
        'email',
        'https://www.googleapis.com/auth/calendar.events',
      ].join(' '),
      access_type: 'offline',
      prompt: 'consent',
      login_hint: 'igniteyouthcommunitysf@gmail.com',
      state,
    }).toString()

    return jsonResponse({
      authorization_url: googleUrl.toString(),
    })
  } catch (error) {
    console.error('Google Calendar auth error:', error)
    return jsonResponse({ error: 'Unable to start Google authorisation.' }, 500)
  }
})
