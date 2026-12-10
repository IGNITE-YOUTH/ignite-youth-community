
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  ClipboardCheck,
  CircleHelp,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type EventRow = {
  id: string
  title: string
}

type SessionRow = {
  id: string
  event_id: string
  session_name: string
  session_date: string
  is_open: boolean
}

type RegistrationRow = {
  id: string
  participant_name: string
  email: string
  registration_code: string
}

type AttendanceStatus = 'present' | 'absent' | 'late'
type DisplayStatus = AttendanceStatus | 'not_marked'

type AttendanceRow = {
  id: string
  session_id: string
  registration_id: string
  status: AttendanceStatus
  marked_by: 'admin' | 'participant'
  remarks: string | null
}

export default function ManageAttendance() {
  const navigate = useNavigate()

  const [events, setEvents] = useState<EventRow[]>([])
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([])
  const [attendance, setAttendance] = useState<AttendanceRow[]>([])

  const [selectedEvent, setSelectedEvent] = useState('')
  const [selectedSession, setSelectedSession] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const checkAdmin = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      navigate('/admin')
      return false
    }

    const { data, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !data) {
      await supabase.auth.signOut()
      navigate('/admin')
      return false
    }

    return true
  }, [navigate])

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')

    const isAdmin = await checkAdmin()

    if (!isAdmin) {
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('events')
      .select('id, title')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      const rows = (data || []) as EventRow[]
      setEvents(rows)

      setSelectedEvent(current =>
        current && rows.some(event => event.id === current)
          ? current
          : rows[0]?.id || ''
      )
    }

    setLoading(false)
  }, [checkAdmin])

  const loadSessions = useCallback(async () => {
    if (!selectedEvent) {
      setSessions([])
      setSelectedSession('')
      return
    }

    const { data, error: fetchError } = await supabase
      .from('event_sessions')
      .select('id, event_id, session_name, session_date, is_open')
      .eq('event_id', selectedEvent)
      .order('session_date', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
      return
    }

    const rows = (data || []) as SessionRow[]
    setSessions(rows)

    setSelectedSession(current =>
      current && rows.some(session => session.id === current)
        ? current
        : rows[0]?.id || ''
    )
  }, [selectedEvent])

  const loadAttendance = useCallback(async () => {
    if (!selectedSession) {
      setRegistrations([])
      setAttendance([])
      return
    }

    const selected = sessions.find(
      session => session.id === selectedSession
    )

    if (!selected) return

    const [registrationResult, attendanceResult] = await Promise.all([
      supabase
        .from('event_registrations')
        .select('id, participant_name, email, registration_code')
        .eq('event_id', selected.event_id)
        .order('participant_name'),

      supabase
        .from('event_attendance')
        .select('*')
        .eq('session_id', selectedSession),
    ])

    if (registrationResult.error || attendanceResult.error) {
      setError(
        registrationResult.error?.message ||
        attendanceResult.error?.message ||
        'Unable to load attendance.'
      )
      return
    }

    setRegistrations(
      (registrationResult.data || []) as RegistrationRow[]
    )

    setAttendance(
      (attendanceResult.data || []) as AttendanceRow[]
    )
  }, [selectedSession, sessions])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  useEffect(() => {
    loadAttendance()
  }, [loadAttendance])

  const updateAttendance = async (
    registrationId: string,
    status: AttendanceStatus
  ) => {
    if (!selectedSession || saving) return

    setSaving(true)
    setError('')
    setMessage('')

    const existing = attendance.find(
      row => row.registration_id === registrationId
    )

    const result = existing
      ? await supabase
          .from('event_attendance')
          .update({
            status,
            marked_by: 'admin',
            marked_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
      : await supabase
          .from('event_attendance')
          .insert({
            session_id: selectedSession,
            registration_id: registrationId,
            status,
            marked_by: 'admin',
          })

    if (result.error) {
      setError(result.error.message)
    } else {
      setMessage('Attendance updated successfully.')
      await loadAttendance()
    }

    setSaving(false)
  }

  const toggleSession = async (session: SessionRow) => {
    setError('')
    setMessage('')

    const { error: updateError } = await supabase
      .from('event_sessions')
      .update({ is_open: !session.is_open })
      .eq('id', session.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setMessage(
        session.is_open
          ? 'Attendance for this day has been closed.'
          : 'Attendance for this day is now open.'
      )
      await loadSessions()
    }
  }

  const selected = sessions.find(
    session => session.id === selectedSession
  )

  const getStatus = (registrationId: string): DisplayStatus => {
    return (
      attendance.find(row => row.registration_id === registrationId)
        ?.status || 'not_marked'
    )
  }

  const presentCount = attendance.filter(
    row => row.status === 'present'
  ).length

  const lateCount = attendance.filter(
    row => row.status === 'late'
  ).length

  const absentCount = attendance.filter(
    row => row.status === 'absent'
  ).length

  const notMarkedCount = Math.max(
    0,
    registrations.length - presentCount - lateCount - absentCount
  )

  const statusStyle = (status: DisplayStatus) => {
    switch (status) {
      case 'present':
        return 'bg-emerald-100 text-emerald-700'
      case 'late':
        return 'bg-amber-100 text-amber-700'
      case 'absent':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F5]">
        <RefreshCw className="animate-spin text-[#008F8C]" size={28} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#596563] hover:text-[#008F8C]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
              Ignite Youth Community
            </p>
            <h1 className="mt-2 text-3xl font-normal text-[#173B3A] sm:text-4xl">
              Attendance Management
            </h1>
            <p className="mt-2 text-sm text-[#596563]">
              Manage daily attendance and participant records.
            </p>
          </div>

          <button
            onClick={async () => {
              await loadSessions()
              await loadAttendance()
            }}
            className="flex items-center gap-2 rounded-xl border border-[#DCE6E2] bg-white px-4 py-3 text-sm font-semibold text-[#173B3A] hover:border-[#008F8C]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-[#B8DFD8] bg-[#EAF6F2] p-4 text-sm text-[#17665D]">
            {message}
          </div>
        )}

        <div className="mb-7 rounded-2xl border border-[#E2E9E5] bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-bold text-[#173B3A]">
            Select Event
          </label>

          <select
            value={selectedEvent}
            onChange={e => setSelectedEvent(e.target.value)}
            className="w-full rounded-xl border border-[#DCE6E2] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
          >
            <option value="">Choose an event</option>
            {events.map(event => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>

        {selectedEvent && (
          <>
            <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#E2E9E5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#596563]">Present</p>
                  <CheckCircle2 className="text-emerald-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-[#173B3A]">
                  {presentCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E9E5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#596563]">Late</p>
                  <Clock3 className="text-amber-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-[#173B3A]">
                  {lateCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E9E5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#596563]">Absent</p>
                  <XCircle className="text-red-500" />
                </div>
                <p className="mt-3 text-3xl font-bold text-[#173B3A]">
                  {absentCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E9E5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#596563]">Not Marked</p>
                  <CircleHelp className="text-gray-500" />
                </div>
                <p className="mt-3 text-3xl font-bold text-[#173B3A]">
                  {notMarkedCount}
                </p>
              </div>
            </div>

            <div className="mb-7 rounded-2xl border border-[#E2E9E5] bg-white p-6 shadow-sm">
              <h2 className="mb-2 flex items-center gap-2 text-xl font-bold text-[#173B3A]">
                <CalendarDays className="text-[#008F8C]" />
                Automatic Attendance Days
              </h2>

              <p className="mb-5 text-sm text-[#596563]">
                These days are generated automatically from the event duration
                set in Manage Events.
              </p>

              {sessions.length === 0 ? (
                <p className="rounded-xl bg-[#F7F8F5] p-6 text-center text-sm text-[#596563]">
                  No attendance days found. Check the event duration and start
                  date in Manage Events.
                </p>
              ) : (
                <div className="space-y-3">
                  {sessions.map(session => (
                    <div
                      key={session.id}
                      className={`rounded-xl border p-4 ${
                        selectedSession === session.id
                          ? 'border-[#008F8C] bg-[#F0F8F5]'
                          : 'border-[#E2E9E5] bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          onClick={() => setSelectedSession(session.id)}
                          className="text-left"
                        >
                          <p className="font-bold text-[#173B3A]">
                            {session.session_name}
                          </p>
                          <p className="mt-1 text-xs text-[#596563]">
                            {new Date(
                              `${session.session_date}T00:00:00`
                            ).toLocaleDateString(undefined, {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              session.is_open
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {session.is_open ? 'Open' : 'Closed'}
                          </span>

                          <button
                            onClick={() => toggleSession(session)}
                            className="rounded-lg border border-[#DCE6E2] px-3 py-2 text-xs font-bold text-[#173B3A] hover:border-[#008F8C]"
                          >
                            {session.is_open ? 'Close Attendance' : 'Open Attendance'}
                          </button>

                          <button
                            onClick={() => setSelectedSession(session.id)}
                            className="rounded-lg bg-[#173B3A] px-3 py-2 text-xs font-bold text-white hover:bg-[#245653]"
                          >
                            View Attendance
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selected && (
              <div className="overflow-hidden rounded-2xl border border-[#E2E9E5] bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E9E5] p-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#173B3A]">
                      Participant Attendance
                    </h2>
                    <p className="mt-1 text-sm text-[#596563]">
                      {selected.session_name} · {selected.session_date}
                    </p>
                    <p className="mt-1 text-xs text-[#7B8984]">
                      {selected.is_open
                        ? 'Attendance is currently open.'
                        : 'Attendance is currently closed.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-[#596563]">
                    <Users size={17} />
                    {registrations.length} Participants
                  </div>
                </div>

                {registrations.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#596563]">
                    No registrations found for this event.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left">
                      <thead className="bg-[#F7F8F5] text-xs uppercase tracking-wider text-[#596563]">
                        <tr>
                          <th className="px-5 py-4">Participant</th>
                          <th className="px-5 py-4">Registration ID</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Admin Controls</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[#E2E9E5]">
                        {registrations.map(person => {
                          const status = getStatus(person.id)

                          return (
                            <tr key={person.id}>
                              <td className="px-5 py-4">
                                <p className="font-semibold text-[#173B3A]">
                                  {person.participant_name}
                                </p>
                                <p className="mt-1 text-xs text-[#596563]">
                                  {person.email}
                                </p>
                              </td>

                              <td className="px-5 py-4 font-mono text-xs text-[#596563]">
                                {person.registration_code}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(status)}`}
                                >
                                  {status === 'not_marked'
                                    ? 'Not Marked'
                                    : status.charAt(0).toUpperCase() +
                                      status.slice(1)}
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex gap-2">
                                  {(
                                    ['present', 'late', 'absent'] as const
                                  ).map(value => (
                                    <button
                                      key={value}
                                      disabled={saving}
                                      onClick={() =>
                                        updateAttendance(person.id, value)
                                      }
                                      className={`rounded-lg px-3 py-2 text-xs font-bold capitalize transition disabled:opacity-50 ${
                                        status === value
                                          ? 'bg-[#173B3A] text-white'
                                          : 'border border-[#DCE6E2] text-[#596563] hover:border-[#008F8C]'
                                      }`}
                                    >
                                      {value}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {!selectedEvent && (
          <div className="rounded-2xl border border-[#E2E9E5] bg-white p-10 text-center">
            <ClipboardCheck size={35} className="mx-auto text-[#008F8C]" />
            <p className="mt-4 font-bold text-[#173B3A]">
              No events available
            </p>
            <p className="mt-2 text-sm text-[#596563]">
              Create an event before managing attendance.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
