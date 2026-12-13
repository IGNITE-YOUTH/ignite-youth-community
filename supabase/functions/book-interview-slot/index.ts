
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

function getISTDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const year = parts.find(p => p.type === 'year')?.value
  const month = parts.find(p => p.type === 'month')?.value
  const day = parts.find(p => p.type === 'day')?.value

  return `${year}-${month}-${day}`
}

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return `${String(hours).padStart(2, '0')}:${String(
    remainingMinutes,
  ).padStart(2, '0')}:00`
}

function istDateTimeToISO(date: string, time: string) {
  const normalizedTime =
    time.length === 5 ? `${time}:00` : time

  return new Date(
    `${date}T${normalizedTime}+05:30`,
  ).toISOString()
}

type Schedule = {
  id: string
  available_date: string
  start_time: string
  end_time: string
  slot_duration_minutes: number
  buffer_minutes: number
  interview_mode: 'online' | 'in_person'
  timezone: string
  is_active: boolean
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
    const serviceRoleKey = Deno.env.get(
      'SUPABASE_SERVICE_ROLE_KEY',
    )

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      throw new Error('Server configuration is incomplete.')
    }

    const authHeader = req.headers.get('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return jsonResponse(
        { error: 'Authentication required.' },
        401,
      )
    }

    const token = authHeader.slice(7)

    const authClient = createClient(
      supabaseUrl,
      anonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    )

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

    const body = await req.json()

    const scheduleId = body.schedule_id
    const requestedStartsAt = body.starts_at

    if (
      typeof scheduleId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(scheduleId) ||
      typeof requestedStartsAt !== 'string' ||
      !Number.isFinite(Date.parse(requestedStartsAt))
    ) {
      return jsonResponse(
        { error: 'Invalid interview slot.' },
        400,
      )
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    )

    // Identify the applicant using their verified email.
    const normalizedEmail = user.email.trim().toLowerCase()

    const { data: applications, error: applicationError } =
      await supabase
        .from('membership_applications')
        .select('id, full_name, email')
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

    const application = applications[0]

    // Retrieve the schedule from the database.
    const { data: schedule, error: scheduleError } =
      await supabase
        .from('interview_schedules')
        .select(`
          id,
          available_date,
          start_time,
          end_time,
          slot_duration_minutes,
          buffer_minutes,
          interview_mode,
          timezone,
          is_active
        `)
        .eq('id', scheduleId)
        .eq('is_active', true)
        .maybeSingle()

    if (scheduleError) {
      console.error('Schedule lookup failed:', scheduleError)
      return jsonResponse(
        { error: 'Unable to verify this interview slot.' },
        500,
      )
    }

    if (!schedule) {
      return jsonResponse(
        { error: 'This interview slot is no longer available.' },
        409,
      )
    }

    const typedSchedule = schedule as Schedule

    if (
      typedSchedule.timezone !== 'Asia/Kolkata' ||
      typedSchedule.available_date < getISTDate()
    ) {
      return jsonResponse(
        { error: 'This interview slot is no longer available.' },
        409,
      )
    }

    // Recalculate the slot using the actual schedule.
    const intervalStart = timeToMinutes(
      typedSchedule.start_time,
    )

    const intervalEnd = timeToMinutes(
      typedSchedule.end_time,
    )

    const duration = typedSchedule.slot_duration_minutes
    const buffer = typedSchedule.buffer_minutes

    if (
      !Number.isInteger(duration) ||
      !Number.isInteger(buffer) ||
      duration <= 0 ||
      buffer < 0 ||
      intervalEnd <= intervalStart
    ) {
      return jsonResponse(
        { error: 'Invalid interview schedule configuration.' },
        500,
      )
    }

    const requestedISO = new Date(
      requestedStartsAt,
    ).toISOString()

    let validSlot = false
    let verifiedEndsAt = ''

    let currentStart = intervalStart

    while (currentStart + duration <= intervalEnd) {
      const currentEnd = currentStart + duration

      const startsAt = istDateTimeToISO(
        typedSchedule.available_date,
        formatTime(currentStart),
      )

      const endsAt = istDateTimeToISO(
        typedSchedule.available_date,
        formatTime(currentEnd),
      )

      if (startsAt === requestedISO) {
        validSlot = true
        verifiedEndsAt = endsAt
        break
      }

      currentStart += duration + buffer
    }

    if (!validSlot) {
      return jsonResponse(
        { error: 'The selected slot is not valid anymore.' },
        409,
      )
    }

    if (new Date(requestedISO) <= new Date()) {
      return jsonResponse(
        { error: 'This interview slot has already passed.' },
        409,
      )
    }

    // Insert the booking. PostgreSQL constraints protect
    // against simultaneous or duplicate reservations.
    const { data: booking, error: bookingError } =
      await supabase
        .from('interview_bookings')
        .insert({
          application_id: application.id,
          schedule_id: typedSchedule.id,
          applicant_name: application.full_name,
          applicant_email: application.email,
          starts_at: requestedISO,
          ends_at: verifiedEndsAt,
          interview_mode: typedSchedule.interview_mode,
          status: 'pending',
        })
        .select(`
          id,
          starts_at,
          ends_at,
          interview_mode,
          status
        `)
        .single()

    if (bookingError) {
      console.error('Booking insertion failed:', bookingError)

      if (
        bookingError.code === '23P01' ||
        bookingError.code === '23505'
      ) {
        return jsonResponse(
          {
            error:
              'This slot is no longer available, or an interview is already booked for your application. Please refresh availability.',
          },
          409,
        )
      }

      return jsonResponse(
        { error: 'Unable to reserve your interview slot.' },
        500,
      )
    }

    return jsonResponse(
      {
        success: true,
        message: 'Your interview slot has been reserved.',
        booking,
      },
      201,
    )
  } catch (error) {
    console.error('Booking function error:', error)

    return jsonResponse(
      { error: 'An unexpected error occurred. Please try again.' },
      500,
    )
  }
})
