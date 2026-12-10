
import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Images,
  Sparkles,
  Ticket,
  RefreshCw,
  FileText,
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
  status: 'draft' | 'published'
  poster_url: string | null
  guidelines_url: string | null
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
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

function Events() {
  const [events, setEvents] = useState<EventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('status', 'published')
      .order('event_date', { ascending: true })

    if (error) {
      setError('Unable to load events right now. Please try again.')
      console.error('Events loading error:', error.message)
    } else {
      setEvents((data ?? []) as EventRow[])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  const now = new Date()

  const upcomingEvents = events.filter(
    (event) => new Date(event.event_date) > now
  )

  const pastEvents = events.filter(
    (event) => new Date(event.event_date) <= now
  )

  function EventCard({ event, past = false }: {
    event: EventRow
    past?: boolean
  }) {
    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
        <a
          href={`/events/${event.id}`}
          className="relative block aspect-[16/9] overflow-hidden bg-[#E5F3EF]"
          aria-label={`View details for ${event.title}`}
        >
          {event.poster_url ? (
            <img
              src={event.poster_url}
              alt={`${event.title} poster`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              {past ? (
                <Images size={45} className="text-[#D18B00]/50" />
              ) : (
                <CalendarDays size={45} className="text-[#008F8C]/50" />
              )}
            </div>
          )}

          <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
            past
              ? 'bg-[#FFF3D9] text-[#9B6900]'
              : 'bg-white text-[#008F8C]'
          }`}>
            {past ? 'Completed' : 'Upcoming Event'}
          </span>
        </a>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-[#173B3A]">
            {event.title}
          </h3>

<p className="mt-3 line-clamp-3 text-sm leading-7 text-[#596563]">
  {event.description}
</p>

          <div className="mt-5 space-y-3 border-t border-[#173B3A]/10 pt-5 text-xs text-[#596563]">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="shrink-0 text-[#008F8C]" />
              {formatDate(event.event_date)}
            </div>

            <div className="flex items-center gap-2">
              <Clock3 size={15} className="shrink-0 text-[#008F8C]" />
              {formatTime(event.event_date)}
            </div>

            <div className="flex items-center gap-2">
              <MapPin size={15} className="shrink-0 text-[#008F8C]" />
              <span className="line-clamp-1">{event.venue}</span>
            </div>

            {event.guidelines_url && (
              <div className="flex items-center gap-2 text-[#008F8C]">
                <FileText size={15} />
                Guidelines available
              </div>
            )}
          </div>

          <a
            href={`/events/${event.id}`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#008F8C]/25 bg-[#E5F3EF] px-5 py-3 text-sm font-bold text-[#008F8C] transition hover:bg-[#008F8C] hover:text-white"
          >
            View Event Details <ArrowRight size={16} />
          </a>
        </div>
      </article>
    )
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#F7F8F5] text-[#263735]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#173B3A]/10 bg-[#F7F8F5]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <a href="/" className="flex items-center gap-3">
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
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
            <a href="/" className="text-[#596563] hover:text-[#008F8C]">Home</a>
            <a href="/about" className="text-[#596563] hover:text-[#008F8C]">About</a>
            <a href="/projects" className="text-[#596563] hover:text-[#008F8C]">Projects</a>
            <a href="/events" className="text-[#008F8C]">Events</a>
            <a
              href="/membership"
              className="inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-white transition hover:bg-[#173B3A]"
            >
              Join IYC <ArrowRight size={15} />
            </a>
          </nav>

          <a
            href="/membership"
            className="rounded-full bg-[#008F8C] px-5 py-2.5 text-sm font-semibold text-white md:hidden"
          >
            Join IYC
          </a>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden px-6 py-20 md:py-28">
          <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#008F8C]/10 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-96 w-96 rounded-full bg-[#F0A000]/10 blur-[100px]" />

          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#008F8C]/20 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[2.5px] text-[#008F8C]">
                <Sparkles size={14} />
                Experiences That Inspire
              </div>

              <h1 className="mt-7 text-5xl leading-[1.12] tracking-tight text-[#173B3A] sm:text-6xl lg:text-7xl">
                Ideas.
                <span className="block text-[#008F8C]">Experiences.</span>
                <span className="block">Opportunities.</span>
              </h1>

              <div className="mt-7 h-[3px] w-16 rounded-full bg-[#F0A000]" />

              <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#596563]">
                Every event is an opportunity to learn something new,
                meet inspiring people and turn ideas into meaningful
                experiences. Discover what's happening at IYC.
              </p>

              <a
                href="#upcoming"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#008F8C] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#008F8C]/20 transition hover:-translate-y-1 hover:bg-[#173B3A]"
              >
                Explore Events <ArrowRight size={17} />
              </a>
            </div>

            <div className="relative mx-auto w-full max-w-[480px]">
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#F0A000]/50" />
              <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#008F8C]/40" />

              <div className="relative overflow-hidden rounded-[2rem] border-[8px] border-white bg-[#E5F3EF] shadow-[0_25px_70px_rgba(23,59,58,0.14)]">
                <div className="flex aspect-[5/4] flex-col items-center justify-center p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-[#008F8C] shadow-lg">
                    <CalendarDays size={38} />
                  </div>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
                    Ignite Youth Community
                  </p>
                  <h2 className="mt-3 text-3xl text-[#173B3A]">
                    Make Every
                    <span className="block text-[#D18B00]">Moment Count.</span>
                  </h2>
                  <p className="mt-4 text-sm text-[#596563]">
                    Learn together. Grow together.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* UPCOMING EVENTS */}
        <section id="upcoming" className="scroll-mt-24 bg-white px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
                  What's Happening
                </p>
                <h2 className="mt-4 text-4xl tracking-tight text-[#173B3A] md:text-5xl">
                  Upcoming <span className="text-[#008F8C]">Events.</span>
                </h2>
              </div>

              <p className="max-w-md text-sm leading-7 text-[#596563]">
                Explore upcoming opportunities to participate,
                connect, learn and make a difference.
              </p>
            </div>

            {loading ? (
              <div className="mt-12 rounded-3xl bg-[#F7F8F5] px-6 py-16 text-center">
                <RefreshCw size={30} className="mx-auto animate-spin text-[#008F8C]" />
                <p className="mt-5 text-sm text-[#596563]">Loading events...</p>
              </div>
            ) : error ? (
              <div className="mt-12 rounded-3xl bg-[#FFF3D9] px-6 py-12 text-center">
                <p className="text-sm text-[#9B6900]">{error}</p>
                <button
                  onClick={loadEvents}
                  className="mt-5 cursor-pointer rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173B3A]"
                >
                  Try Again
                </button>
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="mt-12 rounded-[2rem] border border-dashed border-[#008F8C]/30 bg-[#F7F8F5] px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C]">
                  <CalendarDays size={30} />
                </div>
                <h3 className="mt-6 text-2xl text-[#173B3A]">
                  Exciting Events Coming Soon!
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#596563]">
                  We're preparing meaningful experiences and
                  opportunities for our community. Stay connected
                  for upcoming announcements.
                </p>
                <a
                  href="/membership"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173B3A]"
                >
                  Join Our Community <ArrowRight size={15} />
                </a>
              </div>
            ) : (
              <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* PAST EVENTS */}
        <section id="past-events" className="px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#D18B00]">
                  Moments That Matter
                </p>
                <h2 className="mt-4 text-4xl tracking-tight text-[#173B3A] md:text-5xl">
                  Past <span className="text-[#D18B00]">Events.</span>
                </h2>
              </div>

              <p className="max-w-md text-sm leading-7 text-[#596563]">
                A collection of our programmes, activities,
                achievements and memorable moments.
              </p>
            </div>

            {loading ? (
              <div className="mt-12 rounded-3xl bg-white px-6 py-16 text-center text-sm text-[#596563]">
                Loading past events...
              </div>
            ) : pastEvents.length === 0 ? (
              <div className="mt-12 rounded-[2rem] border border-dashed border-[#F0A000]/40 bg-[#FBF7ED] px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F8EDD2] text-[#D18B00]">
                  <Images size={30} />
                </div>
                <h3 className="mt-6 text-2xl text-[#173B3A]">
                  Our Journey in Pictures
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#596563]">
                  Photographs, highlights and stories from our
                  previous events will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event) => (
                  <EventCard key={event.id} event={event} past />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-[#173B3A] px-6 py-20 text-center text-white">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#008F8C]/20 blur-[100px]" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F0A000]/30 bg-white/5 text-[#F0A000]">
              <Ticket size={28} />
            </div>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[3px] text-[#F0A000]">
              Be Part of the Experience
            </p>
            <h2 className="mt-5 text-4xl leading-tight md:text-5xl">
              Don't Just Watch.
              <span className="block text-[#F0A000]">Be Part of It.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/65">
              Become a part of IYC and discover opportunities
              to learn, connect, lead and contribute.
            </p>

            <a
              href="/membership"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#F0A000] px-8 py-4 text-sm font-bold text-[#173B3A] transition hover:-translate-y-1 hover:bg-white"
            >
              Join Ignite Youth Community <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#102E2D] px-6 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <a href="/" className="flex items-center gap-3">
              <img
                src="/images/iyc-logo.webp"
                alt="IYC Logo"
                className="h-14 w-14 object-contain"
              />
              <div>
                <p className="font-semibold">Ignite Youth Community</p>
                <p className="mt-1 text-[9px] font-bold tracking-[2px] text-white/45">
                  LEARN • LEAD • INNOVATE • SERVE
                </p>
              </div>
            </a>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/50">
              Igniting Potential. Inspiring Change. Building Tomorrow.
              A unit of SRESHTA Foundation.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-[13px] text-white/65">
            <a href="/" className="hover:text-[#F0A000]">Home</a>
            <a href="/about" className="hover:text-[#F0A000]">About</a>
            <a href="/projects" className="hover:text-[#F0A000]">Projects</a>
            <a href="/events" className="text-[#F0A000]">Events</a>
            <a href="/membership" className="hover:text-[#F0A000]">Join IYC</a>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-5 text-center">
          <p className="text-[10px] tracking-wider text-white/30">
            © {new Date().getFullYear()} Ignite Youth Community. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Events
