
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Search,
  ExternalLink,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Booking = {
  id: string
  applicant_name: string
  applicant_email: string
  starts_at: string
  ends_at: string
  interview_mode: 'online' | 'in_person'
  status: 'pending' | 'confirmed' | 'cancelled' | 'failed'
  google_meet_url: string | null
  created_at: string
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })

function ManageInterviewBookings() {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let active = true

    async function loadBookings() {
      setLoading(true)
      setError('')

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          navigate('/admin', { replace: true })
          return
        }

        const { data: admin, error: adminError } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', user.id)
          .maybeSingle()

        if (adminError || !admin) {
          await supabase.auth.signOut()
          navigate('/admin', { replace: true })
          return
        }

        // This endpoint must independently verify admin access.
        const { data, error: fetchError } =
          await supabase.functions.invoke(
            'get-admin-interview-bookings',
            { body: {} },
          )

        if (fetchError) throw fetchError

        if (!data?.success) {
          throw new Error(
            data?.error || 'Unable to load interview bookings.',
          )
        }

        if (active) {
          setBookings(data.bookings || [])
        }
      } catch (err) {
        console.error('Interview bookings loading error:', err)

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load interview bookings.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadBookings()

    return () => {
      active = false
    }
  }, [navigate])

  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      filter === 'all' || booking.status === filter

    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      !searchText ||
      booking.applicant_name.toLowerCase().includes(searchText) ||
      booking.applicant_email.toLowerCase().includes(searchText)

    return matchesStatus && matchesSearch
  })

  const statusStyle: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700',
    confirmed: 'bg-green-50 text-green-700',
    cancelled: 'bg-red-50 text-red-700',
    failed: 'bg-gray-100 text-gray-700',
  }

  return (
    <main className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="border-b border-[#173B3A]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-[#52615D] hover:text-[#008F8C]"
          >
            <ArrowLeft size={18} />
            Admin Dashboard
          </Link>

          <span className="text-xs font-semibold text-[#008F8C]">
            IYC ADMIN
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-9">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
            <ShieldCheck size={16} />
            Interview Management
          </div>

          <h1 className="text-3xl font-semibold">
            Interview Bookings
          </h1>

          <p className="mt-2 text-sm text-[#71807A]">
            View reservations, applicant details and complete booking history.
          </p>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Total', value: bookings.length },
            {
              label: 'Pending',
              value: bookings.filter((b) => b.status === 'pending').length,
            },
            {
              label: 'Confirmed',
              value: bookings.filter((b) => b.status === 'confirmed').length,
            },
            {
              label: 'Cancelled',
              value: bookings.filter((b) => b.status === 'cancelled').length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E5EAE5] bg-white p-5"
            >
              <p className="text-xs text-[#89938E]">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#E5EAE5] bg-white p-5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89938E]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applicant name or email"
              className="w-full rounded-xl border border-[#DDE5DF] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#008F8C]"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-[#DDE5DF] bg-white px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
          >
            <option value="all">All bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            <RefreshCw className="mx-auto animate-spin text-[#008F8C]" />
            <p className="mt-4 text-sm text-[#71807A]">
              Loading interview bookings...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-7 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-[#E5EAE5] bg-white p-12 text-center">
            <CalendarDays className="mx-auto text-[#89938E]" size={32} />
            <p className="mt-4 font-semibold">No bookings found</p>
            <p className="mt-2 text-sm text-[#89938E]">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-2xl border border-[#E5EAE5] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {booking.applicant_name}
                    </h2>
                    <p className="mt-1 break-all text-sm text-[#71807A]">
                      {booking.applicant_email}
                    </p>
                  </div>

                  <span
                    className={`h-fit w-fit rounded-full px-4 py-2 text-xs font-bold capitalize ${
                      statusStyle[booking.status] || statusStyle.failed
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-1 text-[#008F8C]" size={19} />
                    <div>
                      <p className="text-xs text-[#89938E]">Interview Date</p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatDate(booking.starts_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock3 className="mt-1 text-[#008F8C]" size={19} />
                    <div>
                      <p className="text-xs text-[#89938E]">Interview Time</p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatTime(booking.starts_at)} – {formatTime(booking.ends_at)} IST
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    {booking.interview_mode === 'online' ? (
                      <Video className="mt-1 text-[#008F8C]" size={19} />
                    ) : (
                      <MapPin className="mt-1 text-[#008F8C]" size={19} />
                    )}
                    <div>
                      <p className="text-xs text-[#89938E]">Interview Mode</p>
                      <p className="mt-1 text-sm font-semibold">
                        {booking.interview_mode === 'online'
                          ? 'Online'
                          : 'In Person'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#E5EAE5] pt-4">
                  <p className="break-all text-xs text-[#89938E]">
                    Booking ID: {booking.id}
                  </p>

                  <p className="mt-2 text-xs text-[#89938E]">
                    Booked on: {formatDate(booking.created_at)}
                  </p>

                  {booking.interview_mode === 'online' &&
                    booking.google_meet_url && (
                      <a
                        href={booking.google_meet_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#008F8C] px-4 py-3 text-xs font-semibold text-white hover:bg-[#007B78]"
                      >
                        <Video size={15} />
                        Open Google Meet
                        <ExternalLink size={14} />
                      </a>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default ManageInterviewBookings
