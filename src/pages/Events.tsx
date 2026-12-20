
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AnimatedSection from '../components/AnimatedSection'
import AnimatedCard from '../components/AnimatedCard'
import { useGlobalLoading } from '../context/LoadingContext'
import Footer from '../components/Footer'
import Header from '../components/Header'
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

function formatDate(value: string, locale: string) {
  return new Date(value).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(value: string, locale: string) {
  return new Date(value).toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function Events() {
  const { t, i18n } = useTranslation()
  const [events, setEvents] = useState<EventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { setDataLoading } = useGlobalLoading()

  const localeMap: Record<string, string> = {
    en: 'en-IN',
    as: 'as-IN',
    bn: 'bn-IN',
    brx: 'hi-IN',
    doi: 'hi-IN',
    gu: 'gu-IN',
    hi: 'hi-IN',
    kn: 'kn-IN',
    ks: 'ur-IN',
    kok: 'kok-IN',
    mai: 'hi-IN',
    ml: 'ml-IN',
    mni: 'mni-IN',
    mr: 'mr-IN',
    ne: 'ne-NP',
    or: 'or-IN',
    pa: 'pa-IN',
    sa: 'sa-IN',
    sat: 'sat-IN',
    sd: 'sd-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    ur: 'ur-PK',
  }

  const dateLocale = localeMap[i18n.resolvedLanguage || 'en'] || 'en-IN'

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setDataLoading(true)
    setError('')

    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'published')
        .order('event_date', { ascending: true })

      if (error) {
        setError('load')
        console.error('Events loading error:', error.message)
      } else {
        setEvents((data ?? []) as EventRow[])
      }
    } catch (err) {
      console.error('Events loading error:', err)
      setError('load')
    } finally {
      setLoading(false)
      setDataLoading(false)
    }
  }, [setDataLoading])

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

  function EventCard({
    event,
    past = false,
    delay = 0,
  }: {
    event: EventRow
    past?: boolean
    delay?: number
  }) {
    return (
    <AnimatedCard delay={delay} className="w-full min-w-0">
  <article className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
          <a
            href={`/events/${event.id}`}
            className="relative block aspect-[16/9] overflow-hidden bg-[#E5F3EF]"
            aria-label={t('eventspage.card.viewDetailsFor', {
              title: event.title,
            })}
          >
            {event.poster_url ? (
              <img
                src={event.poster_url}
                alt={t('eventspage.card.posterAlt', {
                  title: event.title,
                })}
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

            <span
              className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                past
                  ? 'bg-[#FFF3D9] text-[#9B6900]'
                  : 'bg-white text-[#008F8C]'
              }`}
            >
              {past
                ? t('eventspage.card.completed')
                : t('eventspage.card.upcoming')}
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
                {formatDate(event.event_date, dateLocale)}
              </div>

              <div className="flex items-center gap-2">
                <Clock3 size={15} className="shrink-0 text-[#008F8C]" />
                {formatTime(event.event_date, dateLocale)}
              </div>

              <div className="flex items-center gap-2">
                <MapPin size={15} className="shrink-0 text-[#008F8C]" />
                <span className="line-clamp-1">{event.venue}</span>
              </div>

              {event.guidelines_url && (
                <div className="flex items-center gap-2 text-[#008F8C]">
                  <FileText size={15} />
                  {t('eventspage.card.guidelines')}
                </div>
              )}
            </div>

            <a
              href={`/events/${event.id}`}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#008F8C]/25 bg-[#E5F3EF] px-5 py-3 text-sm font-bold text-[#008F8C] transition hover:bg-[#008F8C] hover:text-white"
            >
              {t('eventspage.card.details')} <ArrowRight size={16} />
            </a>
          </div>
        </article>
      </AnimatedCard>
    )
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#F7F8F5] text-[#263735]">
      <Header />

      <main className="pt-[76px]">
        {/* HERO */}
        <section className="relative isolate overflow-hidden px-6 py-20 md:py-28">
          <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#008F8C]/10 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-96 w-96 rounded-full bg-[#F0A000]/10 blur-[100px]" />

          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <AnimatedSection delay={0.1}>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#008F8C]/20 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[2.5px] text-[#008F8C]">
                  <Sparkles size={14} />
                  {t('eventspage.hero.badge')}
                </div>

                <h1 className="mt-7 text-5xl leading-[1.12] tracking-tight text-[#173B3A] sm:text-6xl lg:text-7xl">
                  {t('eventspage.hero.titleLine1')}
                  <span className="block text-[#008F8C]">
                    {t('eventspage.hero.titleLine2')}
                  </span>
                  <span className="block">
                    {t('eventspage.hero.titleLine3')}
                  </span>
                </h1>

                <div className="mt-7 h-[3px] w-16 rounded-full bg-[#F0A000]" />

                <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#596563]">
                  {t('eventspage.hero.description')}
                </p>

                <a
                  href="#upcoming"
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#008F8C] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#008F8C]/20 transition hover:-translate-y-1 hover:bg-[#173B3A]"
                >
                  {t('eventspage.hero.action')} <ArrowRight size={17} />
                </a>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.25}>
              <div className="relative mx-auto w-full max-w-[480px]">
                <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#F0A000]/50" />
                <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#008F8C]/40" />

                <div className="relative overflow-hidden rounded-[2rem] border-[8px] border-white bg-[#E5F3EF] shadow-[0_25px_70px_rgba(23,59,58,0.14)]">
                  <div className="flex aspect-[5/4] flex-col items-center justify-center p-8 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-[#008F8C] shadow-lg">
                      <CalendarDays size={38} />
                    </div>
                    <p className="mt-7 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
                      {t('eventspage.hero.brand')}
                    </p>
                    <h2 className="mt-3 text-3xl text-[#173B3A]">
                      {t('eventspage.hero.momentLine1')}
                      <span className="block text-[#D18B00]">
                        {t('eventspage.hero.momentLine2')}
                      </span>
                    </h2>
                    <p className="mt-4 text-sm text-[#596563]">
                      {t('eventspage.hero.tagline')}
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* UPCOMING EVENTS */}
        <section id="upcoming" className="scroll-mt-24 bg-white px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <div className="mt-12 grid w-full min-w-0 grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
                    {t('eventspage.upcoming.eyebrow')}
                  </p>
                  <h2 className="mt-4 text-4xl tracking-tight text-[#173B3A] md:text-5xl">
                    {t('eventspage.upcoming.titleLine1')}{' '}
                    <span className="text-[#008F8C]">
                      {t('eventspage.upcoming.titleLine2')}
                    </span>
                  </h2>
                </div>

                <p className="max-w-md text-sm leading-7 text-[#596563]">
                  {t('eventspage.upcoming.description')}
                </p>
              </div>
            </AnimatedSection>

            {loading ? (
              <div className="mt-12 rounded-3xl bg-[#F7F8F5] px-6 py-16 text-center">
                <RefreshCw size={30} className="mx-auto animate-spin text-[#008F8C]" />
                <p className="mt-5 text-sm text-[#596563]">
                  {t('eventspage.states.loading')}
                </p>
              </div>
            ) : error ? (
              <div className="mt-12 rounded-3xl bg-[#FFF3D9] px-6 py-12 text-center">
                <p className="text-sm text-[#9B6900]">
                  {t('eventspage.states.error')}
                </p>
                <button
                  onClick={loadEvents}
                  className="mt-5 cursor-pointer rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173B3A]"
                >
                  {t('eventspage.states.retry')}
                </button>
              </div>
            ) : upcomingEvents.length === 0 ? (
              <AnimatedSection>
                <div className="mt-12 rounded-[2rem] border border-dashed border-[#008F8C]/30 bg-[#F7F8F5] px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C]">
                    <CalendarDays size={30} />
                  </div>
                  <h3 className="mt-6 text-2xl text-[#173B3A]">
                    {t('eventspage.upcoming.emptyTitle')}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#596563]">
                    {t('eventspage.upcoming.emptyDescription')}
                  </p>
                  <a
                    href="/membership"
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173B3A]"
                  >
                    {t('eventspage.upcoming.emptyAction')} <ArrowRight size={15} />
                  </a>
                </div>
              </AnimatedSection>
            ) : (
              <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    delay={index * 0.12}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* PAST EVENTS */}
        <section id="past-events" className="px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <div className="mt-12 grid w-full min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#D18B00]">
                    {t('eventspage.past.eyebrow')}
                  </p>
                  <h2 className="mt-4 text-4xl tracking-tight text-[#173B3A] md:text-5xl">
                    {t('eventspage.past.titleLine1')}{' '}
                    <span className="text-[#D18B00]">
                      {t('eventspage.past.titleLine2')}
                    </span>
                  </h2>
                </div>

                <p className="max-w-md text-sm leading-7 text-[#596563]">
                  {t('eventspage.past.description')}
                </p>
              </div>
            </AnimatedSection>

            {loading ? (
              <div className="mt-12 rounded-3xl bg-white px-6 py-16 text-center text-sm text-[#596563]">
                {t('eventspage.past.loading')}
              </div>
            ) : pastEvents.length === 0 ? (
              <AnimatedSection>
                <div className="mt-12 rounded-[2rem] border border-dashed border-[#F0A000]/40 bg-[#FBF7ED] px-6 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F8EDD2] text-[#D18B00]">
                    <Images size={30} />
                  </div>
                  <h3 className="mt-6 text-2xl text-[#173B3A]">
                    {t('eventspage.past.emptyTitle')}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#596563]">
                    {t('eventspage.past.emptyDescription')}
                  </p>
                </div>
              </AnimatedSection>
            ) : (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    past
                    delay={index * 0.12}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-[#173B3A] px-6 py-20 text-center text-white">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#008F8C]/20 blur-[100px]" />

          <AnimatedSection>
            <div className="relative mx-auto max-w-3xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F0A000]/30 bg-white/5 text-[#F0A000]">
                <Ticket size={28} />
              </div>

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[3px] text-[#F0A000]">
                {t('eventspage.cta.eyebrow')}
              </p>
              <h2 className="mt-5 text-4xl leading-tight md:text-5xl">
                {t('eventspage.cta.titleLine1')}
                <span className="block text-[#F0A000]">
                  {t('eventspage.cta.titleLine2')}
                </span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/65">
                {t('eventspage.cta.description')}
              </p>

              <a
                href="/membership"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#F0A000] px-8 py-4 text-sm font-bold text-[#173B3A] transition hover:-translate-y-1 hover:bg-white"
              >
                {t('eventspage.cta.action')} <ArrowRight size={17} />
              </a>
            </div>
          </AnimatedSection>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Events
