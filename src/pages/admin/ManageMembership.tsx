
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Users,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  GraduationCap,
  MapPin,
  CalendarDays,
  ShieldCheck,
  LogOut,
  Filter,
  UserCheck,
  Clock,
  CheckCircle2,
  UserRound,
  Building2,
  Handshake,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type MembershipStatus =
  | 'pending'
  | 'under_review'
  | 'accepted'
  | 'rejected'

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
  status: MembershipStatus
  created_at: string
}

const statuses: MembershipStatus[] = [
  'pending',
  'under_review',
  'accepted',
  'rejected',
]

const statusStyles: Record<MembershipStatus, string> = {
  pending: 'bg-amber-50 text-amber-700',
  under_review: 'bg-blue-50 text-blue-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
}

const statusLabels: Record<MembershipStatus, string> = {
  pending: 'Pending',
  under_review: 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

function ManageMembership() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState<MembershipApplication[]>([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [wingFilter, setWingFilter] = useState('all')
  const [selected, setSelected] = useState<MembershipApplication | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const wings = useMemo(
    () => [...new Set(applications.map((item) => item.preferred_wing))].sort(),
    [applications],
  )

  const loadApplications = useCallback(async (isRefresh = false) => {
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

      const { data, error: fetchError } = await supabase
        .from('membership_applications')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setApplications((data ?? []) as MembershipApplication[])
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load membership applications.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [navigate])

  useEffect(() => {
    loadApplications()
  }, [loadApplications])

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin', { replace: true })
  }

  async function updateStatus(
    application: MembershipApplication,
    newStatus: MembershipStatus,
  ) {
    setUpdatingId(application.id)
    setError('')

    const { error: updateError } = await supabase
      .from('membership_applications')
      .update({ status: newStatus })
      .eq('id', application.id)

    if (updateError) {
      setError(`Status update failed: ${updateError.message}`)
    } else {
      setApplications((current) =>
        current.map((item) =>
          item.id === application.id
            ? { ...item, status: newStatus }
            : item,
        ),
      )

      setSelected((current) =>
        current?.id === application.id
          ? { ...current, status: newStatus }
          : current,
      )
    }

    setUpdatingId(null)
  }

  const filteredApplications = applications.filter((item) => {
    const searchText = search.toLowerCase().trim()

    const matchesSearch =
      !searchText ||
      item.full_name.toLowerCase().includes(searchText) ||
      item.email.toLowerCase().includes(searchText) ||
      item.phone.toLowerCase().includes(searchText)

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter

    const matchesWing =
      wingFilter === 'all' || item.preferred_wing === wingFilter

    return matchesSearch && matchesStatus && matchesWing
  })

  const counts = {
    total: applications.length,
    pending: applications.filter((item) => item.status === 'pending').length,
    underReview: applications.filter((item) => item.status === 'under_review').length,
    accepted: applications.filter((item) => item.status === 'accepted').length,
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
                Membership Management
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
        {/* Heading */}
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
              Membership <span className="text-[#008F8C]">Applications.</span>
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#596563]">
              Review applications, explore applicant details and manage membership decisions.
            </p>
          </div>

          <button
            onClick={() => loadApplications(true)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-full border border-[#173B3A]/15 bg-white px-5 py-3 text-sm font-semibold transition hover:border-[#008F8C] disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: 'Total Applications',
              value: counts.total,
              icon: Users,
              color: 'text-[#008F8C]',
              bg: 'bg-[#E5F3EF]',
            },
            {
              label: 'Pending',
              value: counts.pending,
              icon: Clock,
              color: 'text-amber-700',
              bg: 'bg-amber-50',
            },
            {
              label: 'Under Review',
              value: counts.underReview,
              icon: Eye,
              color: 'text-blue-700',
              bg: 'bg-blue-50',
            },
            {
              label: 'Accepted',
              value: counts.accepted,
              icon: CheckCircle2,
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
            <h2 className="text-sm font-semibold">Find applications</h2>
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
                placeholder="Name, email or phone"
                className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#008F8C]"
              />
            </div>

            <select
              value={wingFilter}
              onChange={(e) => setWingFilter(e.target.value)}
              className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
            >
              <option value="all">All Wings</option>
              {wings.map((wing) => (
                <option key={wing} value={wing}>{wing}</option>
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
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Application list */}
        <div className="overflow-hidden rounded-2xl border border-[#173B3A]/10 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-[#173B3A]/10 px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold">Applicant Records</h2>
              <p className="mt-1 text-xs text-[#7B8984]">
                {filteredApplications.length} application(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center text-sm text-[#008F8C]">
              <RefreshCw className="mx-auto mb-3 animate-spin" size={24} />
              Loading applications...
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-16 text-center">
              <Users size={35} className="mx-auto mb-4 text-[#AAB4B0]" />
              <h3 className="font-semibold">No applications found</h3>
              <p className="mt-2 text-sm text-[#7B8984]">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#173B3A]/10">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex flex-col gap-5 p-5 transition hover:bg-[#F7F8F5]/70 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold">{application.full_name}</h3>
                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${statusStyles[application.status]}`}>
                        {statusLabels[application.status]}
                      </span>
                    </div>

                    <p className="mt-2 break-all text-xs text-[#7B8984]">
                      {application.email}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#7B8984]">
                      <span className="flex items-center gap-1">
                        <GraduationCap size={13} />
                        {application.preferred_wing}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {application.state}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {new Date(application.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={application.status}
                      disabled={updatingId === application.id}
                      onChange={(e) =>
                        updateStatus(
                          application,
                          e.target.value as MembershipStatus,
                        )
                      }
                      className="rounded-lg border border-[#173B3A]/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#008F8C] disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => setSelected(application)}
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
            Applicant information is restricted to authorised IYC administrators.
            Keep membership application details confidential.
          </p>
        </div>
      </main>

      {/* Applicant details modal */}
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
                  Membership Application
                </p>
                <h2 className="mt-3 text-2xl">{selected.full_name}</h2>
                <p className="mt-2 text-sm text-white/65">
                  Applied on {new Date(selected.created_at).toLocaleDateString()}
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

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6 md:p-8">
              <div>
                <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  Personal Information
                </p>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Detail
                    icon={<UserRound size={16} />}
                    label="Full Name"
                    value={selected.full_name}
                  />
                  <Detail
                    icon={<CalendarDays size={16} />}
                    label="Date of Birth"
                    value={new Date(`${selected.date_of_birth}T00:00:00`).toLocaleDateString()}
                  />
                  <Detail
                    icon={<Mail size={16} />}
                    label="Email"
                    value={selected.email}
                  />
                  <Detail
                    icon={<Phone size={16} />}
                    label="Phone"
                    value={selected.phone}
                  />
                  <Detail
                    icon={<GraduationCap size={16} />}
                    label="Study Year"
                    value={selected.study_year}
                  />
                  <Detail
                    icon={<MapPin size={16} />}
                    label="State"
                    value={selected.state}
                  />
                  <Detail
                    icon={<Building2 size={16} />}
                    label="Institution"
                    value={selected.institution_name}
                  />
                  <Detail
                    icon={<UserCheck size={16} />}
                    label="Preferred Wing"
                    value={selected.preferred_wing}
                  />
                </div>
              </div>

              <div className="border-t border-[#173B3A]/10 pt-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  About the Application
                </p>

                <Detail
                  icon={<Handshake size={16} />}
                  label="How They Heard About IYC"
                  value={selected.how_introduced}
                />

                <div className="mt-5 rounded-xl bg-[#F7F8F5] p-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                    Referral Information
                  </p>

                  {selected.referred_by_name || selected.referred_by_phone ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Detail
                        icon={<UserRound size={16} />}
                        label="Referred By"
                        value={selected.referred_by_name || 'Not provided'}
                      />
                      <Detail
                        icon={<Phone size={16} />}
                        label="Referrer Phone"
                        value={selected.referred_by_phone || 'Not provided'}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-[#7B8984]">
                      No referral details provided.
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-[#173B3A]/10 pt-5">
                <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                  Update Application Status
                </label>

                <select
                  value={selected.status}
                  disabled={updatingId === selected.id}
                  onChange={(e) =>
                    updateStatus(
                      selected,
                      e.target.value as MembershipStatus,
                    )
                  }
                  className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C] disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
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

export default ManageMembership
