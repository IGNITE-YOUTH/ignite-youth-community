
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  FileText,
  ExternalLink,
  Ticket,
  RefreshCw,
  ClipboardCheck,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type EventRow = {
  id: string
  title: string
  description: string
  event_date: string
  registration_deadline: string | null
  venue: string
  registration_type: 'integrated' | 'external' | 'none'
  registration_url: string | null
  poster_url: string | null
  guidelines_url: string | null
  status: 'draft' | 'published'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function EventDetails() {
  const { eventId } = useParams<{ eventId: string }>()

  const [event, setEvent] = useState<EventRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attendanceOpen, setAttendanceOpen] = useState(false)

  useEffect(() => {
    async function loadEvent() {
      if (!eventId) {
        setError('Invalid event link.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .eq('status', 'published')
        .maybeSingle()

      if (error) {
        setError('Unable to load this event. Please try again.')
      } else if (!data) {
        setError('This event could not be found or is no longer available.')
      } else {
        setEvent(data as EventRow)
      }

      setLoading(false)
    }

    loadEvent()
  }, [eventId])

  // Check whether an administrator has opened attendance.
  useEffect(() => {
    if (!eventId) return

    let active = true

    async function checkAttendance() {
      try {
        const { data, error } = await supabase.functions.invoke(
          'mark-attendance',
          {
            body: {
              event_id: eventId,
              action: 'check',
            },
          }
        )

        if (!active) return

        if (error) {
          setAttendanceOpen(false)
          return
        }

        setAttendanceOpen(data?.attendance_open === true)
      } catch {
        if (active) setAttendanceOpen(false)
      }
    }

    checkAttendance()

    const interval = setInterval(checkAttendance, 15000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [eventId])

  const eventStarted = event
    ? new Date(event.event_date) <= new Date()
    : false

  const registrationClosed = event?.registration_deadline
    ? new Date(event.registration_deadline) < new Date()
    : false

  const eventPassed = eventStarted

  const showAttendance = eventStarted || attendanceOpen

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#263735]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#173B3A]/10 bg-[#F7F8F5]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="IYC Logo"
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="font-semibold text-[#173B3A]">
                Ignite Youth Community
              </p>
              <p className="mt-0.5 text-[9px] font-bold tracking-[2px] text-[#008F8C]">
                LEARN • LEAD • INNOVATE • SERVE
              </p>
            </div>
          </Link>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#008F8C] hover:text-[#173B3A]"
          >
            <ArrowLeft size={17} />
            All Events
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:py-16">

        {loading ? (
          <div className="rounded-3xl bg-white px-6 py-24 text-center">
            <RefreshCw size={32} className="mx-auto animate-spin text-[#008F8C]" />
            <p className="mt-5 text-sm text-[#596563]">Loading event details...</p>
          </div>
        ) : error || !event ? (
          <div className="rounded-3xl bg-white px-6 py-20 text-center shadow-sm">
            <CalendarDays size={42} className="mx-auto text-[#008F8C]" />
            <h1 className="mt-5 text-2xl font-semibold text-[#173B3A]">
              Event Not Available
            </h1>
            <p className="mt-3 text-sm text-[#596563]">
              {error || 'This event could not be found.'}
            </p>
            <Link
              to="/events"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173B3A]"
            >
              <ArrowLeft size={16} />
              Back to Events
            </Link>
          </div>
        ) : (
          <>
            <Link
              to="/events"
              className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#008F8C] hover:text-[#173B3A]"
            >
              <ArrowLeft size={16} />
              Back to all events
            </Link>

            {/* EVENT HERO */}
            <section className="overflow-hidden rounded-[2rem] border border-[#173B3A]/10 bg-white shadow-sm">
              {event.poster_url ? (
                <div className="bg-[#E5F3EF]">
                  <img
                    src={event.poster_url}
                    alt={`${event.title} poster`}
                    className="max-h-[560px] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-56 items-center justify-center bg-[#E5F3EF] md:h-72">
                  <CalendarDays size={65} className="text-[#008F8C]/40" />
                </div>
              )}

              <div className="p-7 md:p-12">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#E5F3EF] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#008F8C]">
                    {eventPassed ? 'Past Event' : 'IYC Event'}
                  </span>

                  {event.registration_type !== 'none' && registrationClosed && (
                    <span className="rounded-full bg-[#FFF3D9] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#9B6900]">
                      Registration Closed
                    </span>
                  )}
                </div>

                <h1 className="mt-6 break-words text-3xl font-semibold leading-tight tracking-tight text-[#173B3A] md:text-5xl">
                  {event.title}
                </h1>

                <div className="mt-8 grid gap-5 border-y border-[#173B3A]/10 py-7 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#E5F3EF] p-3 text-[#008F8C]">
                      <CalendarDays size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A9691]">
                        Date
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                        {formatDate(event.event_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#E5F3EF] p-3 text-[#008F8C]">
                      <Clock3 size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A9691]">
                        Time
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                        {formatTime(event.event_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:col-span-2 lg:col-span-1">
                    <div className="rounded-xl bg-[#E5F3EF] p-3 text-[#008F8C]">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A9691]">
                        Venue
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                        {event.venue}
                      </p>
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="mt-9">
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
                    About This Event
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold text-[#173B3A]">
                    Event Overview
                  </h2>
                  <p className="mt-5 whitespace-pre-line text-sm leading-8 text-[#596563] md:text-base">
                    {event.description}
                  </p>
                </div>

                {/* GUIDELINES */}
                {event.guidelines_url && (
                  <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl border border-[#F0A000]/30 bg-[#FFFBF1] p-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="rounded-xl bg-[#F0A000]/15 p-3 text-[#9B6900]">
                        <FileText size={25} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[#173B3A]">
                          Event Guidelines
                        </h3>
                        <p className="mt-1 text-xs text-[#7B8984]">
                          Read the rules and instructions before participating.
                        </p>
                      </div>
                    </div>

                    <a
                      href={event.guidelines_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F0A000] px-5 py-3 text-sm font-bold text-[#173B3A] transition hover:bg-[#E3A800]"
                    >
                      View PDF <ExternalLink size={15} />
                    </a>
                  </div>
                )}

                {/* REGISTRATION */}
                <div className="mt-10 rounded-2xl bg-[#173B3A] p-7 text-white md:p-9">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-[#F0A000]">
                        <Ticket size={20} />
                        <p className="text-[10px] font-bold uppercase tracking-[2px]">
                          Participate
                        </p>
                      </div>

                      <h2 className="mt-3 text-2xl font-semibold">
                        Be Part of This Event.
                      </h2>

                      <p className="mt-2 text-sm leading-7 text-white/65">
                        {event.registration_type === 'none'
                          ? 'No registration is required for this event.'
                          : eventPassed
                            ? 'This event has already started.'
                            : registrationClosed
                              ? 'The registration deadline for this event has passed.'
                              : 'Interested in participating? Complete your registration.'}
                      </p>

                      {!eventPassed && event.registration_deadline && (
                        <p className="mt-3 text-xs text-white/60">
                          Registration deadline: {formatDate(event.registration_deadline)}
                        </p>
                      )}
                    </div>

                    {!eventPassed && event.registration_type !== 'none' && !registrationClosed && (
                      event.registration_type === 'external' ? (
                        event.registration_url ? (
                          <a
                            href={event.registration_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F0A000] px-7 py-4 text-sm font-bold text-[#173B3A] transition hover:-translate-y-1 hover:bg-white"
                          >
                            Register Now <ExternalLink size={16} />
                          </a>
                        ) : null
                      ) : (
                        <Link
                          to={`/events/${event.id}/register`}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F0A000] px-7 py-4 text-sm font-bold text-[#173B3A] transition hover:-translate-y-1 hover:bg-white"
                        >
                          Register Now <ArrowRight size={16} />
                        </Link>
                      )
                    )}
                  </div>
                </div>

                {/* ATTENDANCE */}
                {showAttendance && (
                  <div className="mt-5 rounded-2xl border border-[#008F8C]/20 bg-[#EAF6F3] p-7 md:p-9">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                      <div>
                        <div className="flex items-center gap-2 text-[#008F8C]">
                          <ClipboardCheck size={20} />
                          <p className="text-[10px] font-bold uppercase tracking-[2px]">
                            Participant Check-in
                          </p>
                        </div>

                        <h2 className="mt-3 text-2xl font-semibold text-[#173B3A]">
                          Are You Attending?
                        </h2>

                        <p className="mt-2 text-sm leading-7 text-[#596563]">
                          Enter your IYC registration ID to record your attendance for this event.
                        </p>

                        {attendanceOpen && (
                          <p className="mt-2 text-xs font-semibold text-[#008F8C]">
                            Attendance is currently open.
                          </p>
                        )}
                      </div>

                      <Link
                        to={`/events/${event.id}/attendance`}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#008F8C] px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#173B3A]"
                      >
                        Mark Attendance <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-10 bg-[#102E2D] px-6 py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">Ignite Youth Community</p>
            <p className="mt-2 text-xs text-white/45">
              Igniting Potential. Inspiring Change. Building Tomorrow.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F0A000] hover:text-white"
          >
            Explore More Events <ArrowRight size={15} />
          </Link>
        </div>

        <p className="mx-auto mt-8 max-w-6xl border-t border-white/10 pt-5 text-center text-[10px] text-white/30">
          © {new Date().getFullYear()} Ignite Youth Community. All rights reserved.
        </p>
      </footer>
    </div>
  )
}

export default EventDetails
