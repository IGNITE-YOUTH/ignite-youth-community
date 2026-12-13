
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
}

type Booking = {
  starts_at: string
  ends_at: string
  status: string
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
    const serviceRoleKey = Deno.env.get(
      'SUPABASE_SERVICE_ROLE_KEY',
    )

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Server configuration is incomplete.')
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    )

    const today = getISTDate()
    const now = new Date()

    const { data: schedules, error: scheduleError } =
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
          timezone
        `)
        .eq('is_active', true)
        .gte('available_date', today)
        .order('available_date', { ascending: true })
        .order('start_time', { ascending: true })

    if (scheduleError) {
      console.error('Schedule query failed:', scheduleError)
      return jsonResponse(
        { error: 'Unable to load availability.' },
        500,
      )
    }

    const activeSchedules = (schedules ?? []) as Schedule[]

    if (activeSchedules.length === 0) {
      return jsonResponse({
        success: true,
        timezone: 'Asia/Kolkata',
        slots: [],
      })
    }

    const firstSchedule = activeSchedules[0]
    const lastSchedule =
      activeSchedules[activeSchedules.length - 1]

    const earliest = istDateTimeToISO(
      firstSchedule.available_date,
      firstSchedule.start_time,
    )

    const latest = istDateTimeToISO(
      lastSchedule.available_date,
      lastSchedule.end_time,
    )

    // Retrieve only the times of active bookings.
    // Applicant information is never returned publicly.
    const { data: bookings, error: bookingError } =
      await supabase
        .from('interview_bookings')
        .select('starts_at, ends_at, status')
        .in('status', ['pending', 'confirmed'])
        .lt('starts_at', latest)
        .gt('ends_at', earliest)

    if (bookingError) {
      console.error('Booking query failed:', bookingError)
      return jsonResponse(
        { error: 'Unable to check slot availability.' },
        500,
      )
    }

    const existingBookings = (bookings ?? []) as Booking[]

    const slots: {
      schedule_id: string
      date: string
      start_time: string
      end_time: string
      starts_at: string
      ends_at: string
      interview_mode: 'online' | 'in_person'
      timezone: string
    }[] = []

    for (const schedule of activeSchedules) {
      const intervalStart = timeToMinutes(schedule.start_time)
      const intervalEnd = timeToMinutes(schedule.end_time)

      const duration = schedule.slot_duration_minutes
      const buffer = schedule.buffer_minutes

      if (
        !Number.isInteger(duration) ||
        !Number.isInteger(buffer) ||
        duration <= 0 ||
        buffer < 0 ||
        intervalEnd <= intervalStart
      ) {
        console.error('Invalid schedule configuration:', schedule.id)
        continue
      }

      let currentStart = intervalStart

      while (currentStart + duration <= intervalEnd) {
        const currentEnd = currentStart + duration

        const startTime = formatTime(currentStart)
        const endTime = formatTime(currentEnd)

        const startsAt = istDateTimeToISO(
          schedule.available_date,
          startTime,
        )

        const endsAt = istDateTimeToISO(
          schedule.available_date,
          endTime,
        )

        const startDate = new Date(startsAt)
        const endDate = new Date(endsAt)

        const isPast = startDate <= now

        const isBooked = existingBookings.some(booking => {
          const bookingStart = new Date(booking.starts_at)
          const bookingEnd = new Date(booking.ends_at)

          return (
            startDate < bookingEnd &&
            endDate > bookingStart
          )
        })

        // Avoid showing overlapping options from different
        // availability intervals.
        const overlapsAnotherSlot = slots.some(slot => {
          const otherStart = new Date(slot.starts_at)
          const otherEnd = new Date(slot.ends_at)

          return (
            startDate < otherEnd &&
            endDate > otherStart
          )
        })

        if (
          !isPast &&
          !isBooked &&
          !overlapsAnotherSlot
        ) {
          slots.push({
            schedule_id: schedule.id,
            date: schedule.available_date,
            start_time: startTime,
            end_time: endTime,
            starts_at: startsAt,
            ends_at: endsAt,
            interview_mode: schedule.interview_mode,
            timezone: 'Asia/Kolkata',
          })
        }

        // Advance by interview duration plus configured buffer.
        currentStart += duration + buffer
      }
    }

    slots.sort((a, b) =>
      a.starts_at.localeCompare(b.starts_at),
    )

    return jsonResponse({
      success: true,
      timezone: 'Asia/Kolkata',
      total_slots: slots.length,
      slots,
    })
  } catch (error) {
    console.error('Availability function error:', error)

    return jsonResponse(
      { error: 'An unexpected error occurred.' },
      500,
    )
  }
})
