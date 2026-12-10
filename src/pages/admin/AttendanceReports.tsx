
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Download,
  Users,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  FileSpreadsheet,
  AlertCircle,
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
}

type RegistrationRow = {
  id: string
  registration_code: string
  participant_name: string
  email: string
}

type AttendanceRow = {
  id: string
  session_id: string
  registration_id: string
  status: 'present' | 'absent' | 'late'
  marked_by: string
  marked_at: string
}

type ParticipantReport = {
  registration: RegistrationRow
  present: number
  late: number
  absent: number
  notMarked: number
  percentage: number
  statuses: Record<string, string>
}

export default function AttendanceReports() {
  const navigate = useNavigate()

  const [events, setEvents] = useState<EventRow[]>([])
  const [selectedEventId, setSelectedEventId] = useState('')
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([])
  const [attendance, setAttendance] = useState<AttendanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const checkAdmin = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      navigate('/admin')
      return false
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !admin) {
      navigate('/admin')
      return false
    }

    return true
  }, [navigate])

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const isAdmin = await checkAdmin()
      if (!isAdmin) return

      const { data, error: queryError } = await supabase
        .from('events')
        .select('id, title')
        .order('created_at', { ascending: false })

      if (queryError) throw queryError

      const eventList = (data || []) as EventRow[]
      setEvents(eventList)

      if (eventList.length > 0) {
        setSelectedEventId((current) =>
          current && eventList.some((event) => event.id === current)
            ? current
            : eventList[0].id,
        )
      } else {
        setSelectedEventId('')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.')
    } finally {
      setLoading(false)
    }
  }, [checkAdmin])

  const loadReport = useCallback(async () => {
    if (!selectedEventId) {
      setSessions([])
      setRegistrations([])
      setAttendance([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const [sessionResult, registrationResult] = await Promise.all([
        supabase
          .from('event_sessions')
          .select('id, event_id, session_name, session_date')
          .eq('event_id', selectedEventId)
          .order('session_date', { ascending: true }),

        supabase
          .from('event_registrations')
          .select('id, registration_code, participant_name, email')
          .eq('event_id', selectedEventId)
          .order('participant_name', { ascending: true }),
      ])

      if (sessionResult.error) throw sessionResult.error
      if (registrationResult.error) throw registrationResult.error

      const sessionList = (sessionResult.data || []) as SessionRow[]
      const registrationList = (registrationResult.data || []) as RegistrationRow[]

      setSessions(sessionList)
      setRegistrations(registrationList)

      if (sessionList.length === 0 || registrationList.length === 0) {
        setAttendance([])
        return
      }

      const { data: attendanceData, error: attendanceError } = await supabase
        .from('event_attendance')
        .select('id, session_id, registration_id, status, marked_by, marked_at')
        .in('session_id', sessionList.map((session) => session.id))
        .in('registration_id', registrationList.map((registration) => registration.id))

      if (attendanceError) throw attendanceError

      setAttendance((attendanceData || []) as AttendanceRow[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load attendance report.')
    } finally {
      setLoading(false)
    }
  }, [selectedEventId])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  useEffect(() => {
    loadReport()
  }, [loadReport])

  const sessionStats = useMemo(() => {
    return sessions.map((session) => {
      const records = attendance.filter(
        (item) => item.session_id === session.id,
      )

      const present = records.filter((item) => item.status === 'present').length
      const late = records.filter((item) => item.status === 'late').length
      const absent = records.filter((item) => item.status === 'absent').length
      const notMarked = Math.max(0, registrations.length - records.length)

      return { session, present, late, absent, notMarked }
    })
  }, [sessions, attendance, registrations.length])

  const participantReports = useMemo<ParticipantReport[]>(() => {
    return registrations.map((registration) => {
      const statuses: Record<string, string> = {}

      let present = 0
      let late = 0
      let absent = 0
      let notMarked = 0

      sessions.forEach((session) => {
        const record = attendance.find(
          (item) =>
            item.session_id === session.id &&
            item.registration_id === registration.id,
        )

        if (!record) {
          statuses[session.id] = 'Not Marked'
          notMarked++
        } else {
          statuses[session.id] = record.status

          if (record.status === 'present') present++
          if (record.status === 'late') late++
          if (record.status === 'absent') absent++
        }
      })

      const percentage =
        sessions.length > 0
          ? Math.round(((present + late) / sessions.length) * 100)
          : 0

      return {
        registration,
        present,
        late,
        absent,
        notMarked,
        percentage,
        statuses,
      }
    })
  }, [registrations, sessions, attendance])

  const overallStats = useMemo(() => {
    const totalSlots = sessions.length * registrations.length
    const present = attendance.filter((item) => item.status === 'present').length
    const late = attendance.filter((item) => item.status === 'late').length
    const absent = attendance.filter((item) => item.status === 'absent').length
    const notMarked = Math.max(0, totalSlots - attendance.length)

    return {
      participants: registrations.length,
      sessions: sessions.length,
      present,
      late,
      absent,
      notMarked,
      percentage:
        totalSlots > 0
          ? Math.round(((present + late) / totalSlots) * 100)
          : 0,
    }
  }, [sessions, registrations, attendance])

  const exportCSV = () => {
    if (!selectedEventId) return

    const selectedEvent = events.find((event) => event.id === selectedEventId)
    const headers = [
      'Registration ID',
      'Participant Name',
      'Email',
      ...sessions.map((session) => `${session.session_name} (${session.session_date})`),
      'Present',
      'Late',
      'Absent',
      'Not Marked',
      'Attendance Percentage',
    ]

    const rows = participantReports.map((report) => [
      report.registration.registration_code,
      report.registration.participant_name,
      report.registration.email,
      ...sessions.map((session) => report.statuses[session.id]),
      report.present,
      report.late,
      report.absent,
      report.notMarked,
      `${report.percentage}%`,
    ])

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(selectedEvent?.title || 'event').replace(/[^a-z0-9]/gi, '-')}-attendance.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  const statusStyle = (status: string) => {
    if (status === 'present') return 'bg-green-100 text-green-700'
    if (status === 'late') return 'bg-amber-100 text-amber-700'
    if (status === 'absent') return 'bg-red-100 text-red-700'
    return 'bg-gray-100 text-gray-600'
  }

  const StatCard = ({
    label,
    value,
    icon: Icon,
    color,
  }: {
    label: string
    value: number | string
    icon: typeof Users
    color: string
  }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <div className={`rounded-xl p-2 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-[#173B3A]">{value}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F7F8F5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#008F8C]">
              <BarChart3 size={17} />
              ADMINISTRATION
            </div>
            <h1 className="text-3xl font-bold text-[#173B3A]">
              Attendance Reports
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review event attendance and participant participation.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadReport}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              onClick={exportCSV}
              disabled={loading || participantReports.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#008F8C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#007875] disabled:opacity-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Select Event
          </label>
          <select
            value={selectedEventId}
            onChange={(event) => setSelectedEventId(event.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#008F8C] sm:max-w-xl"
          >
            {events.length === 0 && <option value="">No events available</option>}
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 text-gray-500">
            <RefreshCw className="mr-3 animate-spin" size={20} />
            Loading attendance reports...
          </div>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                label="Participants"
                value={overallStats.participants}
                icon={Users}
                color="bg-teal-50 text-teal-700"
              />
              <StatCard
                label="Sessions"
                value={overallStats.sessions}
                icon={CalendarDays}
                color="bg-blue-50 text-blue-700"
              />
              <StatCard
                label="Present / Late"
                value={overallStats.present + overallStats.late}
                icon={CheckCircle2}
                color="bg-green-50 text-green-700"
              />
              <StatCard
                label="Overall Attendance"
                value={`${overallStats.percentage}%`}
                icon={BarChart3}
                color="bg-amber-50 text-amber-700"
              />
            </div>

            <section className="mb-8">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-[#173B3A]">
                  Session Summary
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Attendance recorded for each event session.
                </p>
              </div>

              {sessionStats.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                  No attendance sessions found for this event.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {sessionStats.map((item) => (
                    <div
                      key={item.session.id}
                      className="rounded-2xl border border-gray-200 bg-white p-5"
                    >
                      <div className="mb-4">
                        <h3 className="font-bold text-[#173B3A]">
                          {item.session.session_name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {formatDate(item.session.session_date)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-green-50 p-3">
                          <p className="text-xs text-green-700">Present</p>
                          <p className="mt-1 text-xl font-bold text-green-800">
                            {item.present}
                          </p>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-3">
                          <p className="text-xs text-amber-700">Late</p>
                          <p className="mt-1 text-xl font-bold text-amber-800">
                            {item.late}
                          </p>
                        </div>
                        <div className="rounded-xl bg-red-50 p-3">
                          <p className="text-xs text-red-700">Absent</p>
                          <p className="mt-1 text-xl font-bold text-red-800">
                            {item.absent}
                          </p>
                        </div>
                        <div className="rounded-xl bg-gray-100 p-3">
                          <p className="text-xs text-gray-600">Not Marked</p>
                          <p className="mt-1 text-xl font-bold text-gray-800">
                            {item.notMarked}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white">
              <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-[#173B3A]">
                    Participant Attendance
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Individual attendance across all sessions.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <FileSpreadsheet size={17} />
                  {participantReports.length} participants
                </div>
              </div>

              {participantReports.length === 0 ? (
                <div className="p-10 text-center text-sm text-gray-500">
                  No registrations found for this event.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-4">Participant</th>
                        <th className="px-4 py-4">Registration ID</th>
                        {sessions.map((session) => (
                          <th key={session.id} className="px-4 py-4">
                            <div>{session.session_name}</div>
                            <div className="mt-1 font-normal normal-case">
                              {formatDate(session.session_date)}
                            </div>
                          </th>
                        ))}
                        <th className="px-4 py-4">Present</th>
                        <th className="px-4 py-4">Late</th>
                        <th className="px-4 py-4">Absent</th>
                        <th className="px-4 py-4">Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {participantReports.map((report) => (
                        <tr
                          key={report.registration.id}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#173B3A]">
                              {report.registration.participant_name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {report.registration.email}
                            </p>
                          </td>
                          <td className="px-4 py-4 font-mono text-xs text-gray-600">
                            {report.registration.registration_code}
                          </td>
                          {sessions.map((session) => {
                            const status = report.statuses[session.id]
                            return (
                              <td key={session.id} className="px-4 py-4">
                                <span
                                  className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(status)}`}
                                >
                                  {status === 'present'
                                    ? 'Present'
                                    : status === 'late'
                                      ? 'Late'
                                      : status === 'absent'
                                        ? 'Absent'
                                        : 'Not Marked'}
                                </span>
                              </td>
                            )
                          })}
                          <td className="px-4 py-4 font-semibold text-green-700">
                            {report.present}
                          </td>
                          <td className="px-4 py-4 font-semibold text-amber-700">
                            {report.late}
                          </td>
                          <td className="px-4 py-4 font-semibold text-red-700">
                            {report.absent}
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-bold text-[#173B3A]">
                              {report.percentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="mt-4 text-xs text-gray-400">
              Attendance percentage counts Present and Late as attended.
              Not Marked is kept separate from Absent.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
