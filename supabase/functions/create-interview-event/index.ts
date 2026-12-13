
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

function getMeetUrl(event: any): string | null {
  return (
    event?.hangoutLink ??
    event?.conferenceData?.entryPoints?.find(
      (entry: { entryPointType?: string }) =>
        entry.entryPointType === 'video',
    )?.uri ??
    null
  )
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
    const clientId = Deno.env.get('GOOGLE_CLIENT_ID')
    const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')

    if (
      !supabaseUrl ||
      !anonKey ||
      !serviceRoleKey ||
      !clientId ||
      !clientSecret
    ) {
      return jsonResponse({
        error: 'Required environment configuration is missing.',
      }, 500)
    }

    // Authenticate the requesting user.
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
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      },
    })

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()

    if (userError || !user) {
      return jsonResponse({ error: 'Invalid login session.' }, 401)
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    // Check whether the requester is an administrator.
    const { data: admin, error: adminError } = await adminClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError) {
      console.error('Administrator check failed:', adminError)
      return jsonResponse({ error: 'Could not verify access.' }, 500)
    }

    const isAdmin = Boolean(admin)

    // Read and validate the booking ID.
    let body: { booking_id?: unknown }

    try {
      body = await req.json()
    } catch {
      return jsonResponse({ error: 'Invalid request body.' }, 400)
    }

    const bookingId = body.booking_id

    if (
      typeof bookingId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        bookingId,
      )
    ) {
      return jsonResponse({ error: 'A valid booking ID is required.' }, 400)
    }

    // Retrieve the booking using the server-side service role.
    const { data: booking, error: bookingError } = await adminClient
      .from('interview_bookings')
      .select('*')
      .eq('id', bookingId)
      .maybeSingle()

    if (bookingError || !booking) {
      return jsonResponse({ error: 'Interview booking not found.' }, 404)
    }

    if (booking.status === 'cancelled' || booking.status === 'failed') {
      return jsonResponse({
        error: 'This booking cannot be processed.',
      }, 400)
    }

    // Non-admin users may process only their own verified booking.
    if (!isAdmin) {
      if (!user.email || !user.email_confirmed_at) {
        return jsonResponse({
          error: 'A verified email address is required.',
        }, 403)
      }

      const authenticatedEmail = user.email.trim().toLowerCase()
      const bookingEmail = booking.applicant_email?.trim().toLowerCase()

      if (!bookingEmail || authenticatedEmail !== bookingEmail) {
        return jsonResponse({
          error: 'You are not authorised to process this booking.',
        }, 403)
      }

      // Confirm that this booking belongs to the matching application.
      const { data: application, error: applicationError } =
        await adminClient
          .from('membership_applications')
          .select('id, email')
          .eq('id', booking.application_id)
          .maybeSingle()

      if (
        applicationError ||
        !application ||
        application.email?.trim().toLowerCase() !== authenticatedEmail
      ) {
        return jsonResponse({
          error: 'The booking could not be verified against your application.',
        }, 403)
      }
    }

    // Validate interview details.
    const startDate = new Date(booking.starts_at)
    const endDate = new Date(booking.ends_at)

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      return jsonResponse({
        error: 'Invalid interview date or time.',
      }, 400)
    }

    // Retrieve the official IYC Google Calendar connection.
    const { data: connection, error: connectionError } = await adminClient
      .from('google_calendar_connections')
      .select('*')
      .eq('google_email', 'igniteyouthcommunitysf@gmail.com')
      .maybeSingle()

    if (connectionError || !connection?.refresh_token) {
      return jsonResponse({
        error: 'The official IYC Google Calendar is not connected.',
      }, 400)
    }

    let accessToken = connection.access_token

    const expiry = connection.token_expires_at
      ? new Date(connection.token_expires_at).getTime()
      : 0

    // Refresh the Google access token when needed.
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
        console.error('Google token refresh failed:', refreshData)

        return jsonResponse({
          error: 'Could not refresh Google Calendar authorisation.',
        }, 502)
      }

      accessToken = refreshData.access_token

      const { error: tokenSaveError } = await adminClient
        .from('google_calendar_connections')
        .update({
          access_token: accessToken,
          token_expires_at: new Date(
            Date.now() + refreshData.expires_in * 1000,
          ).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', connection.id)

      if (tokenSaveError) {
        console.error('Could not save refreshed token:', tokenSaveError)

        return jsonResponse({
          error: 'Could not save refreshed Google authorisation.',
        }, 500)
      }
    }

    const isOnline = booking.interview_mode === 'online'

    // Google Calendar event IDs support lowercase base32hex characters.
    // This ID remains identical whenever this booking is retried.
    const deterministicEventId =
      `ic${booking.id.replaceAll('-', '').toLowerCase()}`

    const eventId =
      booking.google_calendar_event_id || deterministicEventId

    const calendarBaseUrl =
      'https://www.googleapis.com/calendar/v3/calendars/primary/events'

    let eventData: any

    if (booking.google_calendar_event_id) {
      // An event ID is already saved. Retrieve that event instead of
      // creating another one.
      const existingResponse = await fetch(
        `${calendarBaseUrl}/${encodeURIComponent(eventId)}?conferenceDataVersion=1`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      )

      if (!existingResponse.ok) {
        const errorData = await existingResponse.text()
        console.error('Could not retrieve saved Calendar event:', errorData)

        return jsonResponse({
          error: 'The existing Calendar event could not be retrieved. Please retry later.',
        }, 502)
      }

      eventData = await existingResponse.json()
    } else {
      const eventPayload: Record<string, unknown> = {
        id: deterministicEventId,
        summary: `IYC Membership Interview - ${booking.applicant_name}`,
        description: [
          'Ignite Youth Community - Membership Interview',
          '',
          `Applicant: ${booking.applicant_name}`,
          `Email: ${booking.applicant_email}`,
          `Booking reference: ${booking.id}`,
        ].join('\n'),
        start: {
          dateTime: startDate.toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        end: {
          dateTime: endDate.toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        attendees: [
          {
            email: booking.applicant_email,
          },
        ],
      }

      if (isOnline) {
        eventPayload.conferenceData = {
          createRequest: {
            requestId: deterministicEventId,
            conferenceSolutionKey: {
              type: 'hangoutsMeet',
            },
          },
        }
      }

      const calendarResponse = await fetch(
        `${calendarBaseUrl}?sendUpdates=all&conferenceDataVersion=1`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(eventPayload),
        },
      )

      if (calendarResponse.ok) {
        eventData = await calendarResponse.json()
      } else if (calendarResponse.status === 409) {
        // A previous attempt may have created the event but failed
        // before saving its ID in Supabase. Recover that same event.
        const recoveryResponse = await fetch(
          `${calendarBaseUrl}/${encodeURIComponent(deterministicEventId)}?conferenceDataVersion=1`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        )

        if (!recoveryResponse.ok) {
          console.error(
            'Calendar event recovery failed:',
            await recoveryResponse.text(),
          )

          return jsonResponse({
            error: 'The existing Calendar event could not be recovered. Please retry later.',
          }, 502)
        }

        eventData = await recoveryResponse.json()
      } else {
        console.error(
          'Google Calendar event creation failed:',
          await calendarResponse.text(),
        )

        return jsonResponse({
          error: 'Google Calendar could not create the interview event.',
        }, 502)
      }
    }

    if (!eventData?.id) {
      return jsonResponse({
        error: 'Google Calendar returned an invalid event.',
      }, 502)
    }

    // Save the event ID immediately. This allows future attempts to
    // recover the same event even if Meet generation is delayed.
    const initialMeetUrl = getMeetUrl(eventData)

    const { error: initialSaveError } = await adminClient
      .from('interview_bookings')
      .update({
        google_calendar_event_id: eventData.id,
        google_meet_url: initialMeetUrl,
        status: isOnline && !initialMeetUrl ? 'pending' : 'confirmed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', booking.id)

    if (initialSaveError) {
      console.error(
        'Could not save Calendar event ID:',
        initialSaveError,
      )

      return jsonResponse({
        error: 'The Calendar event exists, but its details could not be saved. Please retry.',
        event_created: true,
        event_id: eventData.id,
      }, 500)
    }

    let meetUrl = initialMeetUrl

    // Google may need additional time to generate the Meet conference.
    // On retries, the saved event is retrieved and checked again.
    if (isOnline && !meetUrl) {
      for (let attempt = 0; attempt < 5; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1500))

        const checkResponse = await fetch(
          `${calendarBaseUrl}/${encodeURIComponent(eventData.id)}?conferenceDataVersion=1`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        )

        if (checkResponse.ok) {
          const checkData = await checkResponse.json()
          meetUrl = getMeetUrl(checkData)

          if (meetUrl) break
        }
      }
    }

    const finalStatus =
      isOnline && !meetUrl ? 'pending' : 'confirmed'

    const { error: finalUpdateError } = await adminClient
      .from('interview_bookings')
      .update({
        google_calendar_event_id: eventData.id,
        google_meet_url: meetUrl,
        status: finalStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', booking.id)

    if (finalUpdateError) {
      console.error(
        'Could not save final interview details:',
        finalUpdateError,
      )

      return jsonResponse({
        error: 'The Calendar event exists, but the final booking details could not be saved. Please retry.',
        event_created: true,
        event_id: eventData.id,
      }, 500)
    }

    return jsonResponse({
      success: true,
      event_id: eventData.id,
      google_meet_url: meetUrl,
      status: finalStatus,
      message: meetUrl
        ? 'Interview Calendar event and Google Meet link are ready.'
        : isOnline
          ? 'Calendar event created. Google Meet is still being generated. Please retry shortly.'
          : 'Interview Calendar event created successfully.',
    })
  } catch (error) {
    console.error('Interview event function error:', error)

    return jsonResponse({
      error: 'An unexpected error occurred while creating the interview event.',
    }, 500)
  }
})
