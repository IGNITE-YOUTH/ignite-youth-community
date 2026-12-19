
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Flame,
  LayoutDashboard,
  CalendarDays,
  Users,
  Images,
  LogOut,
  ArrowUpRight,
  ShieldCheck,
  Menu,
  X,
  ClipboardCheck,
  BarChart3,
  FolderOpen,
  UserCheck,
  ExternalLink,
  Loader2,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

function AdminDashboard() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [checking, setChecking] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [connectingGoogle, setConnectingGoogle] = useState(false)
  const [googleError, setGoogleError] = useState('')

  useEffect(() => {
    async function verifyAdmin() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        navigate('/admin', { replace: true })
        return
      }

      const { data: admin, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (error || !admin) {
        await supabase.auth.signOut()
        navigate('/admin', { replace: true })
        return
      }

      setEmail(user.email ?? '')
      setChecking(false)
    }

    verifyAdmin()
  }, [navigate])

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin', { replace: true })
  }

  async function handleGoogleConnect() {
    setConnectingGoogle(true)
    setGoogleError('')

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session) {
        throw new Error('Your admin session has expired. Please sign in again.')
      }

      const { data, error } = await supabase.functions.invoke(
        'google-calendar-auth',
        {
          body: {},
        }
      )

      if (error) {
        throw new Error(error.message || 'Could not start Google authorisation.')
      }

      const authorizationUrl = data?.authorization_url

      if (
        typeof authorizationUrl !== 'string' ||
        !authorizationUrl.startsWith('https://accounts.google.com/')
      ) {
        throw new Error('Google returned an invalid authorisation URL.')
      }

      window.location.assign(authorizationUrl)
    } catch (error) {
      console.error('Google Calendar connection error:', error)

      setGoogleError(
        error instanceof Error
          ? error.message
          : 'Unable to connect Google Calendar. Please try again.'
      )

      setConnectingGoogle(false)
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F5] text-[#008F8C]">
        Checking administrator access...
      </div>
    )
  }

  const sections = [
    {
      title: 'Manage Events',
      description: 'Create and manage upcoming events.',
      icon: CalendarDays,
      link: '/admin/events',
      number: '01',
    },
    {
      title: 'Registrations',
      description: 'View and manage event participants.',
      icon: Users,
      link: '/admin/registrations',
      number: '02',
    },
    {
      title: 'Attendance',
      description: 'Manage event sessions and track participant attendance.',
      icon: ClipboardCheck,
      link: '/admin/attendance',
      number: '03',
    },
    {
      title: 'Attendance Reports',
      description: 'Review attendance statistics and export participant reports.',
      icon: BarChart3,
      link: '/admin/attendance-reports',
      number: '04',
    },
    {
      title: 'Manage Projects',
      description: 'Create, edit and publish projects across all IYC wings.',
      icon: FolderOpen,
      link: '/admin/projects',
      number: '05',
    },
    {
      title: 'Membership Applications',
      description: 'Review applications, view applicant details and manage membership decisions.',
      icon: UserCheck,
      link: '/admin/membership-applications',
      number: '06',
    },
    {
      title: 'Past Events Gallery',
      description: 'Manage event photos and descriptions.',
      icon: Images,
      link: '/admin/gallery',
      number: '07',
    },
    {
  title: 'Interview Schedules',
  description: 'Create interview dates and time slots, set durations and buffers, and publish availability.',
  icon: CalendarDays,
  link: '/admin/interview-schedules',
  number: '09',
  },
  {
  title: 'Interview Bookings',
  description: 'View interview reservations, applicant details, booking statuses and cancellation history.',
  icon: CalendarDays,
  link: '/admin/interview-bookings',
  number: '08',
},
  ]

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="sticky top-0 z-40 border-b border-[#173B3A]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/admin/dashboard" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="IYC"
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="font-semibold">IYC Admin</p>
              <p className="text-[10px] uppercase tracking-widest text-[#008F8C]">
                Management Portal
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-5 md:flex">
            <div className="text-right">
              <p className="text-xs font-semibold">Administrator</p>
              <p className="text-[11px] text-[#7B8984]">{email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-full border border-[#173B3A]/15 px-4 py-2 text-xs font-semibold transition hover:bg-[#F7F8F5]"
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>

          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-[#173B3A]/10 bg-white p-5 md:hidden">
            <p className="mb-4 break-all text-xs text-[#596563]">{email}</p>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-semibold"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
        <div className="mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E5F3EF] px-4 py-2 text-xs font-bold text-[#008F8C]">
            <ShieldCheck size={15} />
            SECURE ADMINISTRATION
          </div>

          <h1 className="text-4xl md:text-5xl">
            Welcome to your <span className="text-[#008F8C]">Dashboard.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#596563]">
            Manage IYC events, registrations, attendance, projects, membership
            applications and memories from one central place.
          </p>
        </div>

        <div className="mb-10 rounded-[2rem] bg-[#173B3A] p-7 text-white md:p-10">
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div>
              <div className="mb-4 flex items-center gap-2 text-[#F0A000]">
                <Flame size={20} />
                <span className="text-xs font-bold uppercase tracking-[2px]">
                  Ignite Youth Community
                </span>
              </div>
              <h2 className="text-3xl">Igniting Potential.</h2>
              <p className="mt-2 text-sm text-white/65">
                Learn. Lead. Innovate. Serve.
              </p>
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10">
              <LayoutDashboard size={38} className="text-[#F0A000]" />
            </div>
          </div>
        </div>

        {/* Google Calendar Integration */}
        <section className="mb-14 overflow-hidden rounded-[1.8rem] border border-[#173B3A]/10 bg-white shadow-sm">
          <div className="flex flex-col gap-6 p-7 md:flex-row md:items-center md:justify-between md:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C]">
                <CalendarDays size={27} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
                  Interview Integration
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  Google Calendar & Meet
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#7B8984]">
                  Connect the official IYC Google account to automatically
                  create interview calendar events and Google Meet links.
                </p>
                <p className="mt-3 break-all text-xs font-semibold text-[#173B3A]">
                  igniteyouthcommunitysf@gmail.com
                </p>
              </div>
            </div>

            <button
              onClick={handleGoogleConnect}
              disabled={connectingGoogle}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#008F8C] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#007773] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {connectingGoogle ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Connect Google Calendar
                  <ExternalLink size={16} />
                </>
              )}
            </button>
          </div>

          {googleError && (
            <div
              role="alert"
              className="border-t border-red-100 bg-red-50 px-7 py-4 text-sm text-red-700"
            >
              {googleError}
            </div>
          )}

          <div className="border-t border-[#173B3A]/10 bg-[#F7F8F5] px-7 py-4 md:px-9">
            <p className="text-xs leading-6 text-[#596563]">
              <ShieldCheck size={14} className="mr-2 inline text-[#008F8C]" />
              Only authorised IYC administrators can initiate this connection.
              Google credentials remain securely stored on Supabase.
            </p>
          </div>
        </section>

        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
            Management
          </p>
          <h2 className="mt-2 text-2xl">What would you like to manage?</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <button
                key={section.number}
                onClick={() => navigate(section.link)}
                className="group rounded-[1.5rem] border border-[#173B3A]/10 bg-white p-7 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#008F8C]/40 hover:shadow-xl"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C] transition group-hover:bg-[#008F8C] group-hover:text-white">
                    <Icon size={25} />
                  </div>
                  <span className="text-sm font-semibold text-[#AAB4B0]">
                    {section.number}
                  </span>
                </div>

                <h3 className="text-xl">{section.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#7B8984]">
                  {section.description}
                </p>

                <div className="mt-7 flex items-center gap-2 text-xs font-bold text-[#008F8C]">
                  Open section
                  <ArrowUpRight
                    size={16}
                    className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              </button>
            )
          })}
        </div>

        <div className="mt-12 flex items-center gap-3 rounded-2xl border border-[#F0A000]/25 bg-[#F0A000]/5 p-5">
          <ShieldCheck className="shrink-0 text-[#C78300]" size={22} />
          <p className="text-xs leading-6 text-[#596563]">
            This portal is restricted to authorised IYC administrators.
            Always sign out after completing your work.
          </p>
        </div>
      </main>

      <footer className="border-t border-[#173B3A]/10 py-6 text-center text-xs text-[#7B8984]">
        © 2026 Ignite Youth Community · Admin Portal
      </footer>
    </div>
  )
}

export default AdminDashboard

