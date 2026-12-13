
import { createClient } from 'npm:@supabase/supabase-js@2'

const EXPECTED_GOOGLE_EMAIL = 'igniteyouthcommunitysf@gmail.com'

function htmlResponse(title: string, message: string, success: boolean) {
  const color = success ? '#008F8C' : '#B45309'

  return new Response(
    `<!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} - Ignite Youth Community</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background: #F7F8F5;
            color: #263735;
            display: grid;
            place-items: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
            box-sizing: border-box;
          }
          .card {
            background: white;
            max-width: 460px;
            width: 100%;
            padding: 36px;
            border-radius: 18px;
            text-align: center;
            box-shadow: 0 8px 35px rgba(0,0,0,.07);
            box-sizing: border-box;
          }
          h1 { color: ${color}; font-size: 25px; }
          p { line-height: 1.7; color: #596563; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>${title}</h1>
          <p>${message}</p>
          <p>You may close this window and return to the IYC admin dashboard.</p>
        </div>
      </body>
    </html>`,
    {
      status: success ? 200 : 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    },
  )
}

Deno.serve(async (req) => {
  if (req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const url = new URL(req.url)

    const code = url.searchParams.get('code')
    const state = url.searchParams.get('state')
    const googleError = url.searchParams.get('error')

    if (googleError) {
      return htmlResponse(
        'Google connection cancelled',
        'Google authorisation was not completed. You can return to the IYC admin dashboard and try again.',
        false,
      )
    }

    if (!code || !state) {
      return htmlResponse(
        'Invalid request',
        'The Google authorisation response was incomplete. Please try again.',
        false,
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID')!
    const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')!
    const redirectUri = Deno.env.get('GOOGLE_REDIRECT_URI')!

    if (
      !supabaseUrl ||
      !serviceRoleKey ||
      !clientId ||
      !clientSecret ||
      !redirectUri
    ) {
      throw new Error('Required environment configuration is missing.')
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    // Validate the one-time OAuth state.
    const { data: savedState, error: stateError } = await supabase
      .from('google_oauth_states')
      .select('state, expires_at')
      .eq('state', state)
      .maybeSingle()

    if (stateError || !savedState) {
      return htmlResponse(
        'Security verification failed',
        'This authorisation request is invalid or has already been used. Please start again from the IYC admin dashboard.',
        false,
      )
    }

    if (new Date(savedState.expires_at).getTime() < Date.now()) {
      await supabase.from('google_oauth_states').delete().eq('state', state)

      return htmlResponse(
        'Request expired',
        'The authorisation request expired. Please start again from the IYC admin dashboard.',
        false,
      )
    }

    // Consume the state so it cannot be reused.
    const { error: deleteStateError } = await supabase
      .from('google_oauth_states')
      .delete()
      .eq('state', state)

    if (deleteStateError) {
      throw new Error('Could not validate the authorisation request.')
    }

    // Exchange the authorisation code for Google tokens.
    const tokenResponse = await fetch(
      'https://oauth2.googleapis.com/token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      },
    )

    const tokens = await tokenResponse.json()

    if (!tokenResponse.ok || !tokens.access_token) {
      console.error('Google token exchange failed:', tokens.error)
      throw new Error('Google token exchange failed.')
    }

    // Verify the actual Google account.
    const userInfoResponse = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      },
    )

    const googleUser = await userInfoResponse.json()

    if (!userInfoResponse.ok || !googleUser.email) {
      throw new Error('Could not verify the Google account.')
    }

    if (
      googleUser.email.toLowerCase() !== EXPECTED_GOOGLE_EMAIL ||
      googleUser.email_verified !== true
    ) {
      return htmlResponse(
        'Incorrect Google account',
        `Please authorise using ${EXPECTED_GOOGLE_EMAIL}. No connection was saved.`,
        false,
      )
    }

    // Preserve an existing refresh token if Google does not issue a new one.
    const { data: existingConnection, error: existingError } = await supabase
      .from('google_calendar_connections')
      .select('refresh_token')
      .eq('google_email', EXPECTED_GOOGLE_EMAIL)
      .maybeSingle()

    if (existingError) {
      throw new Error('Could not check the existing Google connection.')
    }

    const refreshToken =
      tokens.refresh_token || existingConnection?.refresh_token

    if (!refreshToken) {
      throw new Error(
        'Google did not provide a refresh token. Please revoke the existing IYC Google connection in your Google Account permissions and try again.',
      )
    }

    const connectionData = {
      google_email: EXPECTED_GOOGLE_EMAIL,
      access_token: tokens.access_token,
      refresh_token: refreshToken,
      token_expires_at: new Date(
        Date.now() + Number(tokens.expires_in || 3600) * 1000,
      ).toISOString(),
      scopes: tokens.scope || '',
      updated_at: new Date().toISOString(),
    }

    if (existingConnection) {
      const { error: updateError } = await supabase
        .from('google_calendar_connections')
        .update(connectionData)
        .eq('google_email', EXPECTED_GOOGLE_EMAIL)

      if (updateError) {
        throw new Error('Could not update the Google connection.')
      }
    } else {
      const { error: insertError } = await supabase
        .from('google_calendar_connections')
        .insert(connectionData)

      if (insertError) {
        throw new Error('Could not save the Google connection.')
      }
    }

    return htmlResponse(
      'Google Calendar connected!',
      `The IYC Google Calendar account ${EXPECTED_GOOGLE_EMAIL} has been successfully connected. The integration is ready for testing.`,
      true,
    )
  } catch (error) {
    console.error('Google Calendar callback error:', error)

    return htmlResponse(
      'Connection unsuccessful',
      'We could not complete the Google Calendar connection. Please check the Supabase function logs and try again.',
      false,
    )
  }
})
