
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
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse({
        error: 'Required Supabase configuration is missing.',
      }, 500)
    }

    // Authenticate the applicant.
    const authHeader = req.headers.get('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse({
        error: 'Authentication required.',
      }, 401)
    }

    const jwt = authHeader.slice(7)

    const userClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      },
    })

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()

    if (
      userError ||
      !user ||
      !user.email ||
      !user.email_confirmed_at
    ) {
      return jsonResponse({
        error: 'A valid verified email session is required.',
      }, 401)
    }

    const authenticatedEmail = user.email.trim().toLowerCase()

    const adminClient = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    )

    // Find the applicant's membership application.
    const { data: applications, error: applicationError } =
      await adminClient
        .from('membership_applications')
        .select('id, email')
        .ilike('email', authenticatedEmail)
        .limit(2)

    if (applicationError) {
      console.error('Application lookup failed:', applicationError)

      return jsonResponse({
        error: 'Could not retrieve your membership application.',
      }, 500)
    }

    if (!applications || applications.length !== 1) {
      return jsonResponse({
        error: 'A unique membership application could not be found.',
      }, 404)
    }

    const application = applications[0]

    if (
      application.email?.trim().toLowerCase() !== authenticatedEmail
    ) {
      return jsonResponse({
        error: 'Your application email could not be verified.',
      }, 403)
    }

    // Find the applicant's active interview booking.
    const { data: booking, error: bookingError } = await adminClient
      .from('interview_bookings')
      .select(`
        id,
        application_id,
        applicant_email,
        status,
        google_calendar_event_id
      `)
      .eq('application_id', application.id)
      .in('status', ['pending', 'confirmed'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (bookingError) {
      console.error('Booking lookup failed:', bookingError)

      return jsonResponse({
        error: 'Could not retrieve your interview booking.',
      }, 500)
    }

    if (!booking) {
      return jsonResponse({
        error: 'You do not have an active interview booking to cancel.',
      }, 404)
    }

    if (
      booking.applicant_email?.trim().toLowerCase() !==
      authenticatedEmail
    ) {
      return jsonResponse({
        error: 'You are not authorised to cancel this booking.',
      }, 403)
    }

    // Cancel the corresponding Google Calendar event, if one exists.
    if (booking.google_calendar_event_id) {
      const clientId = Deno.env.get('GOOGLE_CLIENT_ID')
      const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')

      if (!clientId || !clientSecret) {
        return jsonResponse({
          error: 'Google Calendar configuration is missing.',
        }, 500)
      }

      const { data: connection, error: connectionError } =
        await adminClient
          .from('google_calendar_connections')
          .select('*')
          .eq('google_email', 'igniteyouthcommunitysf@gmail.com')
          .maybeSingle()

      if (connectionError || !connection?.refresh_token) {
        return jsonResponse({
          error: 'The official IYC Google Calendar is not connected.',
        }, 502)
      }

      let accessToken = connection.access_token

      const expiry = connection.token_expires_at
        ? new Date(connection.token_expires_at).getTime()
        : 0

      // Refresh the Google token when necessary.
      if (!accessToken || expiry <= Date.now() + 60_000) {
        const refreshResponse = await fetch(
          'https://oauth2.googleapis.com/token',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              client_id: clientId,
              client_secret: clientSecret,
              refresh_token: connection.refresh_token,
              grant_type: 'refresh_token',
            }),
          },
        )

        const refreshData = await refreshResponse.json()

        if (!refreshResponse.ok || !refreshData.access_token) {
          console.error(
            'Google token refresh failed:',
            refreshResponse.status,
          )

          return jsonResponse({
            error: 'Could not refresh Google Calendar authorisation.',
          }, 502)
        }

        accessToken = refreshData.access_token

        const { error: saveTokenError } = await adminClient
          .from('google_calendar_connections')
          .update({
            access_token: accessToken,
            token_expires_at: new Date(
              Date.now() + refreshData.expires_in * 1000,
            ).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', connection.id)

        if (saveTokenError) {
          console.error('Could not save refreshed Google token.')

          return jsonResponse({
            error: 'Could not save refreshed Google authorisation.',
          }, 500)
        }
      }

      const calendarUrl =
        'https://www.googleapis.com/calendar/v3/calendars/primary/events/' +
        encodeURIComponent(booking.google_calendar_event_id)

      const deleteResponse = await fetch(
        `${calendarUrl}?sendUpdates=all`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      )

      // 404 and 410 mean the event is already gone.
      // This also makes retries safe if a previous attempt deleted
      // the event but could not update the database.
      if (
        !deleteResponse.ok &&
        deleteResponse.status !== 404 &&
        deleteResponse.status !== 410
      ) {
        console.error(
          'Google Calendar cancellation failed:',
          deleteResponse.status,
        )

        return jsonResponse({
          error: 'Google Calendar could not cancel the event. Your booking has not been marked as cancelled. Please try again.',
        }, 502)
      }
    }

    // Preserve the booking record and change only its status.
    const { data: cancelledBooking, error: updateError } =
      await adminClient
        .from('interview_bookings')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', booking.id)
        .in('status', ['pending', 'confirmed'])
        .select('id, status')
        .maybeSingle()

    if (updateError) {
      console.error('Could not update booking status:', updateError)

      return jsonResponse({
        error: 'The Calendar event was cancelled, but the booking status could not be updated. Please retry.',
      }, 500)
    }

    // Handle a simultaneous cancellation request safely.
    if (!cancelledBooking) {
      const { data: latestBooking } = await adminClient
        .from('interview_bookings')
        .select('id, status')
        .eq('id', booking.id)
        .maybeSingle()

      if (latestBooking?.status !== 'cancelled') {
        return jsonResponse({
          error: 'The booking status could not be confirmed. Please retry.',
        }, 409)
      }
    }

    return jsonResponse({
      success: true,
      booking_id: booking.id,
      status: 'cancelled',
      message: 'Your interview booking has been cancelled successfully.',
    })
  } catch (error) {
    console.error('Cancellation function error:', error)

    return jsonResponse({
      error: 'An unexpected error occurred while cancelling your interview.',
    }, 500)
  }
})
