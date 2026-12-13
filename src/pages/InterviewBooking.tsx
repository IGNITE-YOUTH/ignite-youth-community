
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  ShieldCheck,
  Flame,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Video,
  MapPin,
  RefreshCw,
  Copy,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type BookingStep = 'email' | 'verification' | 'slots' | 'review' | 'confirmed'

type MembershipApplication = {
  id: string
  full_name: string
  email: string
  date_of_birth: string
  phone: string
  study_year: string
  state: string
  institution_name: string
  preferred_wing: string
  how_introduced: string
  referred_by_name: string | null
  referred_by_phone: string | null
  status: string
  created_at: string
}

type InterviewSlot = {
  schedule_id: string
  date: string
  start_time: string
  end_time: string
  starts_at: string
  ends_at: string
  interview_mode: 'online' | 'in_person'
  timezone: string
}


function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })
}

export default function InterviewBooking() {
  const [step, setStep] = useState<BookingStep>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isBooking, setIsBooking] = useState(false)
  const [isRetryingCalendar, setIsRetryingCalendar] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [application, setApplication] =
    useState<MembershipApplication | null>(null)

  const [availableSlots, setAvailableSlots] = useState<InterviewSlot[]>([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<InterviewSlot | null>(null)
  const [selectedDate, setSelectedDate] = useState('')

  const [bookingId, setBookingId] = useState('')
  const [bookingStatus, setBookingStatus] = useState('')
  const [meetUrl, setMeetUrl] = useState('')
  const [meetLinkCopied, setMeetLinkCopied] = useState(false)
  const [calendarMessage, setCalendarMessage] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false)

  const loadAvailableSlots = async () => {
    setIsLoadingSlots(true)
    setError('')
    setSelectedSlot(null)

    try {
      const { data, error: availabilityError } =
        await supabase.functions.invoke('get-interview-availability', {
          body: {},
        })

      if (availabilityError) throw availabilityError

      if (!data?.success) {
        throw new Error(
          data?.error || 'Unable to load available interview slots.',
        )
      }

      const slots: InterviewSlot[] = data.slots || []

      setAvailableSlots(slots)
      setSelectedDate((currentDate) =>
        slots.some((slot) => slot.date === currentDate)
          ? currentDate
          : slots[0]?.date || '',
      )
    } catch (err) {
      console.error('Availability loading error:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load available interview slots.',
      )
    } finally {
      setIsLoadingSlots(false)
    }
  }

  const availableDates = [
    ...new Set(availableSlots.map((slot) => slot.date)),
  ].sort()

  const selectedDateSlots = availableSlots.filter(
    (slot) => slot.date === selectedDate,
  )

  const getAccessToken = async () => {
    const { data, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) throw sessionError

    const accessToken = data.session?.access_token

    if (!accessToken) {
      throw new Error('Your session has expired. Please verify your email again.')
    }

    return accessToken
  }

  // This function processes an existing booking.
  // It never creates another reservation.
  const createCalendarEvent = async (id: string, retry = false) => {
    if (retry) {
      setIsRetryingCalendar(true)
    } else {
      setIsBooking(true)
    }

    setError('')
    setCalendarMessage('')

    try {
      const accessToken = await getAccessToken()

      const { data, error: calendarError } =
        await supabase.functions.invoke('create-interview-event', {
          body: {
            booking_id: id,
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

      if (calendarError) {
        console.error('Calendar event error:', calendarError)

        setBookingStatus('pending')
        setCalendarMessage(
          'Your interview slot is reserved, but the Calendar event or meeting link is not ready yet. You can safely retry below.',
        )
        setStep('confirmed')
        return
      }

      if (!data?.success) {
        setBookingStatus('pending')
        setCalendarMessage(
          data?.error ||
            'Your slot is reserved, but the Calendar event is still being prepared. Please retry shortly.',
        )
        setStep('confirmed')
        return
      }

      setBookingStatus(data.status || 'pending')
      setMeetUrl(data.google_meet_url || '')
      setCalendarMessage(data.message || '')

      if (data.status === 'confirmed') {
        setStep('confirmed')
      } else {
        setStep('confirmed')
        setCalendarMessage(
          data.message ||
            'Your slot is reserved. Google Meet is still being generated. Please retry shortly.',
        )
      }
    } catch (err) {
      console.error('Calendar processing error:', err)
      setBookingStatus('pending')
      setCalendarMessage(
        'Your interview slot is reserved. We could not finish preparing the Calendar event. Please retry shortly.',
      )
      setStep('confirmed')
    } finally {
      setIsBooking(false)
      setIsRetryingCalendar(false)
    }
  }

  const confirmBooking = async () => {
    if (!selectedSlot || !application) return

    setIsBooking(true)
    setError('')
    setMessage('')

    try {
      const accessToken = await getAccessToken()

      const { data, error: bookingError } =
        await supabase.functions.invoke('book-interview-slot', {
          body: {
            schedule_id: selectedSlot.schedule_id,
            starts_at: selectedSlot.starts_at,
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

      if (bookingError) {
        console.error('Booking reservation error:', bookingError)

        if (bookingError.context?.status === 409) {
          setError(
            'This slot is no longer available, or an interview is already booked for your application. Please refresh availability.',
          )
          await loadAvailableSlots()
          setStep('slots')
          return
        }

        throw new Error(
          data?.error || 'We could not reserve this interview slot. Please try again.',
        )
      }

      if (!data?.success || !data?.booking?.id) {
        throw new Error(
          data?.error || 'The booking could not be completed.',
        )
      }

      // Save the booking ID immediately.
      // Calendar retries will use this same ID.
      const newBookingId = data.booking.id

      setBookingId(newBookingId)
      setBookingStatus('pending')
      setMeetUrl('')
      setCalendarMessage('Your slot has been reserved. Preparing your Calendar event...')

      await createCalendarEvent(newBookingId)
    } catch (err) {
      console.error('Interview booking error:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while booking your interview.',
      )
    } finally {
      setIsBooking(false)
    }
  }

  const retryCalendar = async () => {
    if (!bookingId) return
    await createCalendarEvent(bookingId, true)
  }
    const cancelBooking = async () => {
    if (!bookingId) return

    setIsCancelling(true)
    setError('')

    try {
      const accessToken = await getAccessToken()

      const { data, error: cancellationError } =
        await supabase.functions.invoke(
          'cancel-my-interview-booking',
          {
            body: {},
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        )

      if (cancellationError) {
        throw new Error(
          data?.error || 'Unable to cancel your interview. Please try again.',
        )
      }

      if (!data?.success) {
        throw new Error(
          data?.error || 'Your interview could not be cancelled.',
        )
      }

      setBookingStatus('cancelled')
      setShowCancelConfirmation(false)
      setBookingId('')
      setMeetUrl('')
      setSelectedSlot(null)
      setCalendarMessage('Your interview has been cancelled successfully. You can now choose another available slot.')

      await loadAvailableSlots()
      setStep('slots')
    } catch (err) {
      console.error('Interview cancellation error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while cancelling your interview.',
      )
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F8F5] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#52615D] transition hover:text-[#008F8C]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mt-10 text-center">
          <img
            src="/images/iyc-logo.webp"
            alt="Ignite Youth Community"
            className="mx-auto h-20 w-20 object-contain"
          />

          <p className="mt-5 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
            Ignite Youth Community
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#173B3A] sm:text-4xl">
            Interview Booking
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#68736F]">
            Take the next step in your journey with IYC.
            Verify your application and choose a convenient interview slot.
          </p>
        </div>

        <div className="mt-10 rounded-3xl border border-[#E5EAE5] bg-white p-6 shadow-[0_15px_50px_rgba(23,59,58,0.06)] sm:p-10">
          <div className="mb-9 flex items-center justify-center gap-2">
            {[
              { number: '01', label: 'Email' },
              { number: '02', label: 'Verify' },
              { number: '03', label: 'Schedule' },
              { number: '04', label: 'Confirm' },
            ].map((item, index) => {
              const activeIndex =
                step === 'email'
                  ? 0
                  : step === 'verification'
                    ? 1
                    : step === 'slots'
                      ? 2
                      : 3

              const completed = index < activeIndex
              const active = index === activeIndex

              return (
                <div key={item.number} className="flex items-center">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                        completed || active
                          ? 'bg-[#008F8C] text-white'
                          : 'bg-[#F0F3F0] text-[#89938E]'
                      }`}
                    >
                      {completed ? <CheckCircle2 size={17} /> : item.number}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#75817C]">
                      {item.label}
                    </span>
                  </div>

                  {index !== 3 && (
                    <div className="mx-2 mb-5 h-px w-5 bg-[#E5EAE5] sm:mx-4 sm:w-12" />
                  )}
                </div>
              )
            })}
          </div>

          {step === 'email' && (
            <div>
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5F2] text-[#008F8C]">
                <Mail size={23} />
              </div>

              <h2 className="text-xl font-semibold text-[#173B3A]">
                Verify your email address
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#71807A]">
                Enter the email address you used when submitting your JOIN IYC application.
              </p>

              <label className="mt-7 block text-sm font-semibold text-[#344B45]">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-[#DDE5DF] bg-[#FCFDFC] px-4 py-3.5 text-sm text-[#173B3A] outline-none transition focus:border-[#008F8C] focus:ring-4 focus:ring-[#008F8C]/10"
              />

              <button
                type="button"
                disabled={
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
                  isSending
                }
                onClick={async () => {
                  setError('')
                  setMessage('')
                  setIsSending(true)

                  try {
                    const { error: otpError } =
                      await supabase.auth.signInWithOtp({
                        email: email.trim().toLowerCase(),
                        options: {
                          shouldCreateUser: true,
                        },
                      })

                    if (otpError) throw otpError

                    setStep('verification')
                    setMessage(
                      'If verification can proceed for this address, an email with your code will arrive shortly.',
                    )
                  } catch (err) {
                    console.error('OTP sending error:', err)
                    setError(
                      'We could not send the verification email. Please try again.',
                    )
                  } finally {
                    setIsSending(false)
                  }
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? 'Sending code...' : 'Continue'}
                {!isSending && <ArrowRight size={17} />}
              </button>

              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
              {message && <p className="mt-4 text-sm text-[#008F8C]">{message}</p>}

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#F5F8F5] p-4">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#008F8C]" />
                <p className="text-xs leading-6 text-[#68736F]">
                  Your application details will only be accessed after successful email verification.
                </p>
              </div>
            </div>
          )}

          {step === 'verification' && (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5F2] text-[#008F8C]">
                <ShieldCheck size={24} />
              </div>

              <h2 className="mt-5 text-xl font-semibold text-[#173B3A]">
                Verify your email
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#71807A]">
                Enter the 8-digit verification code sent to:
                <br />
                <strong className="text-[#173B3A]">{email}</strong>
              </p>

              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, 8))
                }
                placeholder="00000000"
                className="mt-7 w-full rounded-xl border border-[#DDE5DF] bg-[#FCFDFC] px-4 py-4 text-center text-2xl font-bold tracking-[10px] text-[#008F8C] outline-none focus:border-[#008F8C]"
              />

              <button
                type="button"
                disabled={otp.length !== 8 || isVerifying}
                onClick={async () => {
                  setError('')
                  setMessage('')
                  setIsVerifying(true)

                  try {
                    const { error: verifyError } =
                      await supabase.auth.verifyOtp({
                        email: email.trim().toLowerCase(),
                        token: otp,
                        type: 'email',
                      })

                    if (verifyError) throw verifyError

                    const { data: sessionData } =
                      await supabase.auth.getSession()

                    const accessToken = sessionData.session?.access_token

                    if (!accessToken) {
                      throw new Error(
                        'Your session could not be established. Please try again.',
                      )
                    }

                    const {
                      data: applicationData,
                      error: applicationError,
                    } = await supabase.functions.invoke(
                      'get-my-membership-application',
                      {
                        headers: {
                          Authorization: `Bearer ${accessToken}`,
                        },
                      },
                    )

                    if (applicationError) {
                      throw new Error(
                        'We could not retrieve your application. Please try again.',
                      )
                    }

                    if (
                      !applicationData?.success ||
                      !applicationData?.application
                    ) {
                      throw new Error(
                        applicationData?.error ||
                          'Your application could not be found.',
                      )
                    }

                    setApplication(
  applicationData.application as MembershipApplication,
)

// Check whether this applicant already has an active interview.
const {
  data: bookingData,
  error: existingBookingError,
} = await supabase.functions.invoke(
  'get-my-interview-booking',
  {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  },
)

if (existingBookingError || !bookingData?.success) {
  throw new Error(
    bookingData?.error ||
      'Unable to check your existing interview booking. Please try again.',
  )
}

if (bookingData.has_active_booking && bookingData.booking) {
  const existingBooking = bookingData.booking

  setBookingId(existingBooking.id)
  setBookingStatus(existingBooking.status)
  setMeetUrl(existingBooking.google_meet_url || '')

  const existingDate = existingBooking.starts_at.slice(0, 10)

  setSelectedSlot({
    schedule_id: '',
    date: existingDate,
    start_time: '',
    end_time: '',
    starts_at: existingBooking.starts_at,
    ends_at: existingBooking.ends_at,
    interview_mode: existingBooking.interview_mode,
    timezone: 'Asia/Kolkata',
  })

  setCalendarMessage(
    existingBooking.status === 'confirmed'
      ? 'Your interview is already confirmed.'
      : 'Your interview slot is reserved. Calendar setup may still be in progress.',
  )

  setStep('confirmed')
  return
}

setBookingId('')
setBookingStatus('')
setMeetUrl('')
setSelectedSlot(null)

setMessage(
  'Email verified and application retrieved successfully.',
)

setStep('slots')
await loadAvailableSlots()
                  } catch (err) {
                    console.error(
                      'Verification or application retrieval error:',
                      err,
                    )

                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Something went wrong. Please try again.',
                    )
                  } finally {
                    setIsVerifying(false)
                  }
                }}
                className="mt-6 w-full rounded-xl bg-[#008F8C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isVerifying ? 'Verifying...' : 'Verify Code'}
              </button>

              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
              {message && <p className="mt-4 text-sm text-[#008F8C]">{message}</p>}
            </div>
          )}

          {step === 'slots' && application && (
            <div>
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5F2] text-[#008F8C]">
                  <CheckCircle2 size={25} />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#173B3A]">
                    Application verified!
                  </h2>
                  <p className="mt-1 text-sm text-[#71807A]">
                    We found your JOIN IYC application.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5EAE5] bg-[#F9FBF9] p-5 sm:p-6">
                <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-[#008F8C]">
                  Your Application Details
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  {[
                    { label: 'Full Name', value: application.full_name },
                    { label: 'Email Address', value: application.email },
                    { label: 'Phone Number', value: application.phone },
                    { label: 'Date of Birth', value: application.date_of_birth },
                    { label: 'Institution', value: application.institution_name },
                    { label: 'Study Year', value: application.study_year },
                    { label: 'State', value: application.state },
                    { label: 'Preferred Wing', value: application.preferred_wing },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs font-medium text-[#89938E]">
                        {item.label}
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-[#344B45]">
                        {item.value || 'Not provided'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <div className="flex items-center gap-2">
                  <CalendarDays size={22} className="text-[#008F8C]" />
                  <h3 className="text-lg font-semibold text-[#173B3A]">
                    Choose your interview slot
                  </h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-[#71807A]">
                  Select a convenient date and time for your interview.
                </p>

                <div className="mt-6">
                  {isLoadingSlots ? (
                    <div className="rounded-xl bg-[#F5F8F5] p-8 text-center">
                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#DDE5DF] border-t-[#008F8C]" />
                      <p className="mt-4 text-sm text-[#71807A]">
                        Finding available interview slots...
                      </p>
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="rounded-xl border border-[#E5EAE5] bg-[#F9FBF9] p-6 text-center">
                      <CalendarDays size={28} className="mx-auto text-[#9AA49E]" />
                      <p className="mt-3 text-sm font-semibold text-[#344B45]">
                        No interview slots available right now.
                      </p>
                      <p className="mt-2 text-xs text-[#89938E]">
                        Please check again later.
                      </p>
                      <button
                        type="button"
                        onClick={loadAvailableSlots}
                        className="mt-5 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#007B78]"
                      >
                        Refresh Availability
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#344B45]">
                          Select Interview Date
                        </label>

                        <select
                          value={selectedDate}
                          onChange={(event) => {
                            setSelectedDate(event.target.value)
                            setSelectedSlot(null)
                          }}
                          className="w-full rounded-xl border border-[#DDE5DF] bg-[#FCFDFC] px-4 py-4 text-sm font-semibold text-[#173B3A] outline-none focus:border-[#008F8C]"
                        >
                          {availableDates.map((date) => {
                            const count = availableSlots.filter(
                              (slot) => slot.date === date,
                            ).length

                            return (
                              <option key={date} value={date}>
                                {formatDate(date)} — {count} available slots
                              </option>
                            )
                          })}
                        </select>
                      </div>

                      <div>
                        <h4 className="mb-3 text-sm font-bold text-[#344B45]">
                          Available Times
                        </h4>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {selectedDateSlots.map((slot) => {
                            const isSelected =
                              selectedSlot?.schedule_id === slot.schedule_id &&
                              selectedSlot?.starts_at === slot.starts_at

                            return (
                              <button
                                key={`${slot.schedule_id}-${slot.starts_at}`}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                className={`rounded-xl border p-4 text-left transition ${
                                  isSelected
                                    ? 'border-[#008F8C] bg-[#E8F5F2] ring-2 ring-[#008F8C]/15'
                                    : 'border-[#E5EAE5] bg-white hover:border-[#008F8C]'
                                }`}
                              >
                                <p className="text-sm font-bold text-[#173B3A]">
                                  {formatTime(slot.starts_at)}
                                </p>

                                <p className="mt-1 text-xs text-[#89938E]">
                                  to {formatTime(slot.ends_at)}
                                </p>

                                <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#008F8C]">
                                  {slot.interview_mode === 'online'
                                    ? 'Online'
                                    : 'In Person'}
                                </p>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

                {selectedSlot && (
                  <div className="mt-7 rounded-2xl border border-[#B9DDD5] bg-[#F0F8F5] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                      Selected Interview Slot
                    </p>

                    <p className="mt-2 text-base font-semibold text-[#173B3A]">
                      {formatDate(selectedSlot.date)}
                    </p>

                    <p className="mt-1 text-sm text-[#52615D]">
                      {formatTime(selectedSlot.starts_at)} – {formatTime(selectedSlot.ends_at)} IST
                    </p>

                    <p className="mt-1 text-xs text-[#71807A]">
                      {selectedSlot.interview_mode === 'online'
                        ? 'Online interview'
                        : 'In-person interview'}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setError('')
                        setStep('review')
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78]"
                    >
                      Review Interview
                      <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 'review' && application && selectedSlot && (
            <div>
              <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5F2] text-[#008F8C]">
                <CalendarDays size={25} />
              </div>

              <h2 className="text-xl font-semibold text-[#173B3A]">
                Review your interview
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#71807A]">
                Please check these details before confirming your booking.
              </p>

              <div className="mt-7 rounded-2xl border border-[#E5EAE5] bg-[#F9FBF9] p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                  Applicant
                </p>

                <p className="mt-2 text-lg font-semibold text-[#173B3A]">
                  {application.full_name}
                </p>

                <p className="mt-1 text-sm text-[#71807A]">
                  {application.email}
                </p>

                <div className="my-5 border-t border-[#E5EAE5]" />

                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 text-[#008F8C]" size={20} />
                  <div>
                    <p className="text-xs text-[#89938E]">Interview Date</p>
                    <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                      {formatDate(selectedSlot.date)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3">
                  <Clock3 className="mt-0.5 text-[#008F8C]" size={20} />
                  <div>
                    <p className="text-xs text-[#89938E]">Interview Time</p>
                    <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                      {formatTime(selectedSlot.starts_at)} – {formatTime(selectedSlot.ends_at)} IST
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-3">
                  {selectedSlot.interview_mode === 'online' ? (
                    <Video className="mt-0.5 text-[#008F8C]" size={20} />
                  ) : (
                    <MapPin className="mt-0.5 text-[#008F8C]" size={20} />
                  )}
                  <div>
                    <p className="text-xs text-[#89938E]">Interview Mode</p>
                    <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                      {selectedSlot.interview_mode === 'online'
                        ? 'Online interview via Google Meet'
                        : 'In-person interview'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#F5F8F5] p-4">
                <p className="text-xs leading-6 text-[#68736F]">
                  By confirming, you reserve this interview slot. For online interviews, the Google Meet link will be prepared after booking.
                </p>
              </div>

              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

              <button
                type="button"
                disabled={isBooking}
                onClick={confirmBooking}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isBooking ? 'Reserving your interview...' : 'Confirm Interview'}
                {!isBooking && <CheckCircle2 size={18} />}
              </button>

              <button
                type="button"
                disabled={isBooking}
                onClick={() => {
                  setError('')
                  setStep('slots')
                }}
                className="mt-3 w-full rounded-xl border border-[#DDE5DF] px-5 py-3.5 text-sm font-semibold text-[#52615D] transition hover:bg-[#F5F8F5] disabled:opacity-50"
              >
                Go Back
              </button>
            </div>
          )}

          {step === 'confirmed' && (
            <div className="py-6 text-center">
              {bookingStatus === 'confirmed' ? (
                <>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5F2] text-[#008F8C]">
                    <CheckCircle2 size={38} />
                  </div>

                  <h2 className="mt-5 text-2xl font-semibold text-[#173B3A]">
                    Interview confirmed!
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#71807A]">
                    Your interview has been successfully scheduled with Ignite Youth Community.
                  </p>
                </>
              ) : (
                <>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF5E5] text-[#B7791F]">
                    <Clock3 size={36} />
                  </div>

                  <h2 className="mt-5 text-2xl font-semibold text-[#173B3A]">
                    Your slot is reserved
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#71807A]">
                    Your reservation is saved. We are still preparing the Calendar event or meeting link.
                  </p>
                </>
              )}

              {selectedSlot && (
                <div className="mt-7 rounded-2xl border border-[#E5EAE5] bg-[#F9FBF9] p-5 text-left">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                    Interview Details
                  </p>

                  <p className="mt-3 text-base font-semibold text-[#173B3A]">
                    {application?.full_name}
                  </p>

                  <p className="mt-1 text-sm text-[#71807A]">
                    {formatDate(selectedSlot.date)}
                  </p>

                  <p className="mt-1 text-sm text-[#52615D]">
                    {formatTime(selectedSlot.starts_at)} – {formatTime(selectedSlot.ends_at)} IST
                  </p>

                  <p className="mt-2 text-xs font-semibold text-[#008F8C]">
                    {selectedSlot.interview_mode === 'online'
                      ? 'Online interview'
                      : 'In-person interview'}
                  </p>

                  {selectedSlot.interview_mode === 'online' && meetUrl && (
                    <div className="mt-5 space-y-3">
                      <a
                        href={meetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#007B78]"
                      >
                        <Video size={18} />
                        Join Google Meet
                      </a>

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(meetUrl)
                            setMeetLinkCopied(true)

                            window.setTimeout(() => {
                              setMeetLinkCopied(false)
                            }, 2500)
                          } catch {
                            setError(
                              'Unable to copy the meeting link. Please try copying it manually.',
                            )
                          }
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDE5DF] bg-white px-5 py-3.5 text-sm font-semibold text-[#344B45] transition hover:border-[#008F8C] hover:bg-[#F5F8F5]"
                      >
                        {meetLinkCopied ? (
                          <>
                            <CheckCircle2 size={17} className="text-[#008F8C]" />
                            Meeting Link Copied!
                          </>
                        ) : (
                          <>
                            <Copy size={17} />
                            Copy Meeting Link
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {calendarMessage && (
                <p className="mt-5 text-sm leading-6 text-[#71807A]">
                  {calendarMessage}
                </p>
              )}

              {bookingStatus !== 'confirmed' && bookingId && (
                <button
                  type="button"
                  disabled={isRetryingCalendar || isBooking}
                  onClick={retryCalendar}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={17}
                    className={isRetryingCalendar ? 'animate-spin' : ''}
                  />
                  {isRetryingCalendar
                    ? 'Checking Calendar...'
                    : 'Retry Calendar Setup'}
                </button>
              )}

{bookingId && (
  <>
    <p className="mt-5 text-xs text-[#89938E]">
      Booking reference: {bookingId}
    </p>

    {!showCancelConfirmation ? (
      <button
        type="button"
        disabled={isCancelling || isBooking || isRetryingCalendar}
        onClick={() => {
          setError('')
          setShowCancelConfirmation(true)
        }}
        className="mt-6 w-full rounded-xl border border-red-200 px-5 py-3.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
      >
        Cancel Interview
      </button>
    ) : (
      <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-left">
        <h3 className="font-semibold text-red-800">
          Confirm cancellation?
        </h3>

        <p className="mt-2 text-sm leading-6 text-red-700">
          Your interview reservation and its Google Calendar event will be cancelled. You can book another available slot afterward.
        </p>

        {error && (
          <p className="mt-3 text-sm text-red-700">{error}</p>
        )}

        <button
          type="button"
          disabled={isCancelling}
          onClick={cancelBooking}
          className="mt-5 w-full rounded-xl bg-red-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {isCancelling ? 'Cancelling Interview...' : 'Yes, Cancel Interview'}
        </button>

        <button
          type="button"
          disabled={isCancelling}
          onClick={() => {
            setShowCancelConfirmation(false)
            setError('')
          }}
          className="mt-3 w-full rounded-xl border border-[#DDE5DF] bg-white px-5 py-3 text-sm font-semibold text-[#52615D] hover:bg-[#F5F8F5]"
        >
          Keep My Interview
        </button>
      </div>
    )}
  </>
)}
            </div>
          )}
        </div>

        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#87928C]">
          <Flame size={14} className="text-[#008F8C]" />
          <span>Ignite Youth Community · Learn. Lead. Create Impact.</span>
        </div>
      </div>
    </main>
  )
}
