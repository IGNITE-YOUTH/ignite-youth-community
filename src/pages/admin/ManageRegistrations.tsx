
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Users,
  RefreshCw,
  Download,
  Eye,
  X,
  CalendarDays,
  MapPin,
  Mail,
  Phone,
  GraduationCap,
  FileText,
  Filter,
  ShieldCheck,
  LogOut,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type RegistrationStatus =
  | 'registered'
  | 'reviewed'
  | 'accepted'
  | 'rejected'

type Registration = {
  id: string
  event_id: string
  registration_code: string
  participant_name: string
  email: string
  phone: string | null
  institution: string | null
  city: string | null
  state: string | null
  submission_title: string | null
  submission_category: string | null
  submission_path: string | null
  submission_filename: string | null
  status: RegistrationStatus
  created_at: string
}

type EventOption = {
  id: string
  title: string
}

const statuses: RegistrationStatus[] = [
  'registered',
  'reviewed',
  'accepted',
  'rejected',
]

const statusStyles: Record<RegistrationStatus, string> = {
  registered: 'bg-blue-50 text-blue-700',
  reviewed: 'bg-amber-50 text-amber-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
}

function ManageRegistrations() {
  const navigate = useNavigate()

  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [events, setEvents] = useState<EventOption[]>([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<Registration | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const eventMap = useMemo(
    () => new Map(events.map((event) => [event.id, event.title])),
    [events],
  )

  const loadRegistrations = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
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

      setEmail(user.email ?? '')

      const [registrationResult, eventResult] = await Promise.all([
        supabase
          .from('event_registrations')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('events')
          .select('id, title'),
      ])

      if (registrationResult.error) {
        throw registrationResult.error
      }

      if (eventResult.error) {
        throw eventResult.error
      }

      setRegistrations(
        (registrationResult.data ?? []) as Registration[],
      )
      setEvents((eventResult.data ?? []) as EventOption[])
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load registrations.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [navigate])

  useEffect(() => {
    loadRegistrations()
  }, [loadRegistrations])

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin', { replace: true })
  }

  async function updateStatus(
    registration: Registration,
    newStatus: RegistrationStatus,
  ) {
    setUpdatingId(registration.id)
    setError('')

    const { error: updateError } = await supabase
      .from('event_registrations')
      .update({ status: newStatus })
      .eq('id', registration.id)

    if (updateError) {
      setError(`Status update failed: ${updateError.message}`)
    } else {
      setRegistrations((current) =>
        current.map((item) =>
          item.id === registration.id
            ? { ...item, status: newStatus }
            : item,
        ),
      )

      setSelected((current) =>
        current?.id === registration.id
          ? { ...current, status: newStatus }
          : current,
      )
    }

    setUpdatingId(null)
  }

  async function downloadSubmission(registration: Registration) {
    if (!registration.submission_path) return

    setDownloadingId(registration.id)
    setError('')

    try {
      const { data, error: storageError } = await supabase.storage
        .from('event-submissions')
        .createSignedUrl(registration.submission_path, 60)

      if (storageError) throw storageError

      window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(
        err instanceof Error
          ? `Unable to download file: ${err.message}`
          : 'Unable to download the submission.',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const filteredRegistrations = registrations.filter((item) => {
    const searchText = search.toLowerCase().trim()

    const matchesSearch =
      !searchText ||
      item.participant_name.toLowerCase().includes(searchText) ||
      item.email.toLowerCase().includes(searchText) ||
      item.registration_code.toLowerCase().includes(searchText)

    const matchesEvent =
      eventFilter === 'all' || item.event_id === eventFilter

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter

    return matchesSearch && matchesEvent && matchesStatus
  })

  const counts = {
    total: registrations.length,
    registered: registrations.filter(
      (item) => item.status === 'registered',
    ).length,
    reviewed: registrations.filter(
      (item) => item.status === 'reviewed',
    ).length,
    accepted: registrations.filter(
      (item) => item.status === 'accepted',
    ).length,
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#173B3A]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="IYC"
              className="h-11 w-11 object-contain"
            />
            <div>
              <p className="font-semibold">IYC Admin</p>
              <p className="text-[10px] uppercase tracking-widest text-[#008F8C]">
                Registration Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#7B8984] md:block">
              {email}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-full border border-[#173B3A]/15 px-4 py-2 text-xs font-semibold hover:bg-[#F7F8F5]"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

        {/* Page heading */}
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mb-8 flex items-center gap-2 text-sm font-semibold text-[#008F8C] hover:text-[#173B3A]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E5F3EF] px-4 py-2 text-xs font-bold text-[#008F8C]">
              <ShieldCheck size={15} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl md:text-5xl">
              Event <span className="text-[#008F8C]">Registrations.</span>
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#596563]">
              View participants, track registrations and manage submissions.
            </p>
          </div>

          <button
            onClick={() => loadRegistrations(true)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-full border border-[#173B3A]/15 bg-white px-5 py-3 text-sm font-semibold transition hover:border-[#008F8C] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: 'Total Registrations',
              value: counts.total,
              icon: Users,
              color: 'text-[#008F8C]',
              bg: 'bg-[#E5F3EF]',
            },
            {
              label: 'Registered',
              value: counts.registered,
              icon: CalendarDays,
              color: 'text-blue-700',
              bg: 'bg-blue-50',
            },
            {
              label: 'Reviewed',
              value: counts.reviewed,
              icon: Eye,
              color: 'text-amber-700',
              bg: 'bg-amber-50',
            },
            {
              label: 'Accepted',
              value: counts.accepted,
              icon: ShieldCheck,
              color: 'text-emerald-700',
              bg: 'bg-emerald-50',
            },
          ].map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#173B3A]/10 bg-white p-5 shadow-sm"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <Icon size={21} />
                </div>
                <p className="text-2xl font-semibold">{stat.value}</p>
                <p className="mt-1 text-xs text-[#7B8984]">{stat.label}</p>
              </div>
            )
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-[#173B3A]/10 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={17} className="text-[#008F8C]" />
            <h2 className="text-sm font-semibold">Find registrations</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B9993]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email or registration ID"
                className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#008F8C]"
              />
            </div>

            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
            >
              <option value="all">All Events</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
            >
              <option value="all">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Registration list */}
        <div className="overflow-hidden rounded-2xl border border-[#173B3A]/10 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-[#173B3A]/10 px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold">Participant Records</h2>
              <p className="mt-1 text-xs text-[#7B8984]">
                {filteredRegistrations.length} registration(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center text-sm text-[#008F8C]">
              <RefreshCw className="mx-auto mb-3 animate-spin" size={24} />
              Loading registrations...
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="p-16 text-center">
              <Users size={35} className="mx-auto mb-4 text-[#AAB4B0]" />
              <h3 className="font-semibold">No registrations found</h3>
              <p className="mt-2 text-sm text-[#7B8984]">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#173B3A]/10">
              {filteredRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="flex flex-col gap-5 p-5 transition hover:bg-[#F7F8F5]/70 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold">
                        {registration.participant_name}
                      </h3>
                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${statusStyles[registration.status]}`}>
                        {registration.status}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-semibold text-[#008F8C]">
                      {registration.registration_code}
                    </p>

                    <p className="mt-2 break-all text-xs text-[#7B8984]">
                      {registration.email}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#7B8984]">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {eventMap.get(registration.event_id) ?? 'Event'}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {[registration.city, registration.state]
                          .filter(Boolean)
                          .join(', ') || 'Location not provided'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={registration.status}
                      disabled={updatingId === registration.id}
                      onChange={(e) =>
                        updateStatus(
                          registration,
                          e.target.value as RegistrationStatus,
                        )
                      }
                      className="rounded-lg border border-[#173B3A]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#008F8C] disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => setSelected(registration)}
                      className="flex items-center gap-2 rounded-lg bg-[#E5F3EF] px-4 py-2.5 text-xs font-bold text-[#008F8C] transition hover:bg-[#008F8C] hover:text-white"
                    >
                      <Eye size={15} />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#F0A000]/25 bg-[#F0A000]/5 p-5">
          <ShieldCheck size={21} className="shrink-0 text-[#C78300]" />
          <p className="text-xs leading-6 text-[#596563]">
            Participant information and submitted documents are restricted
            to authorised IYC administrators. Download links for submissions
            are temporary and expire after 60 seconds.
          </p>
        </div>
      </main>

      {/* Participant details modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102D2B]/65 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between bg-[#173B3A] p-6 text-white md:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#F0A000]">
                  Participant Details
                </p>
                <h2 className="mt-3 text-2xl">
                  {selected.participant_name}
                </h2>
                <p className="mt-2 text-sm text-white/65">
                  {selected.registration_code}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-full bg-white/10 p-2 transition hover:bg-white/20"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6 md:p-8">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  Registration Information
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Detail
                    icon={<CalendarDays size={16} />}
                    label="Event"
                    value={eventMap.get(selected.event_id) ?? 'Event'}
                  />
                  <Detail
                    icon={<CalendarDays size={16} />}
                    label="Registered On"
                    value={new Date(selected.created_at).toLocaleString()}
                  />
                  <Detail
                    icon={<Mail size={16} />}
                    label="Email"
                    value={selected.email}
                  />
                  <Detail
                    icon={<Phone size={16} />}
                    label="Phone"
                    value={selected.phone || 'Not provided'}
                  />
                  <Detail
                    icon={<GraduationCap size={16} />}
                    label="Institution"
                    value={selected.institution || 'Not provided'}
                  />
                  <Detail
                    icon={<MapPin size={16} />}
                    label="City and State"
                    value={
                      [selected.city, selected.state]
                        .filter(Boolean)
                        .join(', ') || 'Not provided'
                    }
                  />
                </div>
              </div>

              <div className="border-t border-[#173B3A]/10 pt-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  Submission Details
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Detail
                    icon={<FileText size={16} />}
                    label="Submission Title"
                    value={selected.submission_title || 'No submission'}
                  />
                  <Detail
                    icon={<FileText size={16} />}
                    label="Category"
                    value={selected.submission_category || 'Not applicable'}
                  />
                </div>

                {selected.submission_path && (
                  <button
                    onClick={() => downloadSubmission(selected)}
                    disabled={downloadingId === selected.id}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:opacity-50"
                  >
                    {downloadingId === selected.id ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Download size={17} />
                    )}
                    {downloadingId === selected.id
                      ? 'Preparing Download...'
                      : `Download ${selected.submission_filename || 'Submission'}`}
                  </button>
                )}
              </div>

              <div className="border-t border-[#173B3A]/10 pt-5">
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  Update Registration Status
                </label>

                <select
                  value={selected.status}
                  disabled={updatingId === selected.id}
                  onChange={(e) =>
                    updateStatus(
                      selected,
                      e.target.value as RegistrationStatus,
                    )
                  }
                  className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C] disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-[#173B3A]/10 py-6 text-center text-xs text-[#7B8984]">
        © 2026 Ignite Youth Community · Admin Portal
      </footer>
    </div>
  )
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center gap-2 text-[#008F8C]">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wider">
          {label}
        </span>
      </div>
      <p className="break-words text-sm text-[#173B3A]">{value}</p>
    </div>
  )
}

export default ManageRegistrations
