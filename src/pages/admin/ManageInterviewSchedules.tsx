
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  X,
  Video,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Power,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type InterviewSchedule = {
  id: string
  schedule_name: string
  available_date: string
  start_time: string
  end_time: string
  slot_duration_minutes: number
  buffer_minutes: number
  interview_mode: 'online' | 'in_person'
  is_active: boolean
  timezone: string
}

type TimeInterval = {
  id: string
  startTime: string
  endTime: string
  slotDuration: string
  bufferMinutes: string
  interviewMode: 'online' | 'in_person'
}

type DateGroup = {
  id: string
  date: string
  intervals: TimeInterval[]
}

function getISTDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const year = parts.find(p => p.type === 'year')?.value
  const month = parts.find(p => p.type === 'month')?.value
  const day = parts.find(p => p.type === 'day')?.value

  return `${year}-${month}-${day}`
}

function createInterval(): TimeInterval {
  return {
    id: crypto.randomUUID(),
    startTime: '10:00',
    endTime: '13:00',
    slotDuration: '15',
    bufferMinutes: '0',
    interviewMode: 'online',
  }
}

function ManageInterviewSchedules() {
  const navigate = useNavigate()

  const [schedules, setSchedules] = useState<InterviewSchedule[]>([])
  const [dateGroups, setDateGroups] = useState<DateGroup[]>([
    {
      id: crypto.randomUUID(),
      date: '',
      intervals: [createInterval()],
    },
  ])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function verifyAndLoad() {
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

      await loadSchedules()
    }

    verifyAndLoad()
  }, [navigate])

  async function loadSchedules() {
    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from('interview_schedules')
      .select('*')
      .order('available_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setSchedules(data ?? [])
    }

    setLoading(false)
  }

  function addDate() {
    setDateGroups(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        date: '',
        intervals: [createInterval()],
      },
    ])
  }

  function removeDate(groupId: string) {
    setDateGroups(previous =>
      previous.filter(group => group.id !== groupId),
    )
  }

  function updateDate(groupId: string, date: string) {
    setDateGroups(previous =>
      previous.map(group =>
        group.id === groupId ? { ...group, date } : group,
      ),
    )
  }

  function addInterval(groupId: string) {
    setDateGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? {
              ...group,
              intervals: [...group.intervals, createInterval()],
            }
          : group,
      ),
    )
  }

  function removeInterval(groupId: string, intervalId: string) {
    setDateGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? {
              ...group,
              intervals: group.intervals.filter(
                interval => interval.id !== intervalId,
              ),
            }
          : group,
      ),
    )
  }

  function updateInterval(
    groupId: string,
    intervalId: string,
    field: keyof Omit<TimeInterval, 'id'>,
    value: string,
  ) {
    setDateGroups(previous =>
      previous.map(group =>
        group.id === groupId
          ? {
              ...group,
              intervals: group.intervals.map(interval =>
                interval.id === intervalId
                  ? { ...interval, [field]: value }
                  : interval,
              ),
            }
          : group,
      ),
    )
  }

  function timeToMinutes(time: string) {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }

  async function handlePublish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (dateGroups.length === 0) {
      setError('Please add at least one date.')
      return
    }

    const today = getISTDate()

    for (const group of dateGroups) {
      if (!group.date) {
        setError('Please select a date for every date group.')
        return
      }

      if (group.date < today) {
        setError('Please choose today or a future date.')
        return
      }

      if (group.intervals.length === 0) {
        setError('Every date must have at least one time interval.')
        return
      }

      const sortedIntervals = [...group.intervals].sort(
        (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
      )

      for (let i = 0; i < sortedIntervals.length; i++) {
        const interval = sortedIntervals[i]

        if (!interval.startTime || !interval.endTime) {
          setError('Please complete all time intervals.')
          return
        }

        const start = timeToMinutes(interval.startTime)
        const end = timeToMinutes(interval.endTime)
        const duration = Number(interval.slotDuration)
        const buffer = Number(interval.bufferMinutes)

        if (end <= start) {
          setError('Every ending time must be later than its starting time.')
          return
        }

        if (duration <= 0 || end - start < duration) {
          setError(
            'Each interval must be long enough for at least one complete interview slot.',
          )
          return
        }

        if (i > 0) {
          const previousEnd = timeToMinutes(
            sortedIntervals[i - 1].endTime,
          )

          if (start < previousEnd) {
            setError(
              `Time intervals overlap on ${group.date}. Please adjust them.`,
            )
            return
          }
        }

        // Prevent publishing a new interval that has already started today.
        if (group.date === today) {
          const now = new Date()
          const istTime = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(now)

          if (start <= timeToMinutes(istTime)) {
            setError('Please choose a future starting time for today.')
            return
          }
        }

        if (buffer < 0) {
          setError('Buffer time cannot be negative.')
          return
        }
      }
    }

    // Prevent duplicate dates with overlapping intervals from being missed.
    const dates = dateGroups.map(group => group.date)
    const duplicateDates = dates.filter(
      (date, index) => dates.indexOf(date) !== index,
    )

    if (duplicateDates.length > 0) {
      setError(
        'Please use one date group per date. Add all intervals under the same date.',
      )
      return
    }

    setSaving(true)

    const rows = dateGroups.flatMap(group =>
      group.intervals.map(interval => ({
        schedule_name: 'IYC Membership Interviews',
        available_date: group.date,
        start_time: interval.startTime,
        end_time: interval.endTime,
        slot_duration_minutes: Number(interval.slotDuration),
        buffer_minutes: Number(interval.bufferMinutes),
        interview_mode: interval.interviewMode,
        timezone: 'Asia/Kolkata',
        is_active: true,
      })),
    )

    const { error: insertError } = await supabase
      .from('interview_schedules')
      .insert(rows)

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
      return
    }

    setSuccess('All interview availability has been published successfully!')

    setDateGroups([
      {
        id: crypto.randomUUID(),
        date: '',
        intervals: [createInterval()],
      },
    ])

    await loadSchedules()
    setSaving(false)
  }

  async function toggleSchedule(schedule: InterviewSchedule) {
    setError('')
    setSuccess('')

    const { error: updateError } = await supabase
      .from('interview_schedules')
      .update({ is_active: !schedule.is_active })
      .eq('id', schedule.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setSuccess(
      schedule.is_active
        ? 'Availability deactivated.'
        : 'Availability activated.',
    )

    await loadSchedules()
  }

  async function deleteSchedule(schedule: InterviewSchedule) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this availability interval?',
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error: deleteError } = await supabase
      .from('interview_schedules')
      .delete()
      .eq('id', schedule.id)

    if (deleteError) {
      setError(
        'This interval may already have interview bookings. Deactivate it instead if it is no longer available.',
      )
      return
    }

    setSuccess('Availability interval deleted.')
    await loadSchedules()
  }

  function formatTime(time: string) {
    const [hours, minutes] = time.split(':')
    const date = new Date()
    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    })
  }

  function formatDate(date: string) {
    return new Date(`${date}T12:00:00+05:30`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      },
    )
  }

  const groupedSchedules = schedules.reduce<
    Record<string, InterviewSchedule[]>
  >((groups, schedule) => {
    if (!groups[schedule.available_date]) {
      groups[schedule.available_date] = []
    }

    groups[schedule.available_date].push(schedule)
    return groups
  }, {})

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="border-b border-[#173B3A]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-5 lg:px-8">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#173B3A]/10 transition hover:bg-[#F7F8F5]"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#008F8C]">
              IYC Administration
            </p>
            <h1 className="text-xl font-semibold">
              Interview Schedules
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-10">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C]">
            <CalendarDays size={27} />
          </div>

          <h2 className="text-3xl font-semibold">
            Manage Availability
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#7B8984]">
            Add multiple interview dates and multiple time intervals
            for each date. All times use Indian Standard Time (IST).
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        <div className="mb-12 rounded-[1.75rem] border border-[#173B3A]/10 bg-white p-6 shadow-sm md:p-9">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#008F8C]">
              New Availability
            </p>
            <h3 className="mt-2 text-2xl font-semibold">
              Add interview dates and times
            </h3>
            <p className="mt-2 text-sm text-[#7B8984]">
              Add as many dates and time intervals as you need.
            </p>
          </div>

          <form onSubmit={handlePublish} className="space-y-8">
            {dateGroups.map((group, groupIndex) => (
              <div
                key={group.id}
                className="rounded-2xl border border-[#173B3A]/10 bg-[#FAFBF9] p-5 md:p-6"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                      Date {groupIndex + 1}
                    </p>
                    <h4 className="mt-1 text-lg font-semibold">
                      Interview availability
                    </h4>
                  </div>

                  {dateGroups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDate(group.id)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Remove date
                    </button>
                  )}
                </div>

                <div className="mb-6">
                  <label className="mb-2 block text-sm font-semibold">
                    Interview date
                  </label>

                  <input
                    type="date"
                    required
                    min={getISTDate()}
                    value={group.date}
                    onChange={e =>
                      updateDate(group.id, e.target.value)
                    }
                    className="w-full rounded-xl border border-[#173B3A]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                  />
                </div>

                <div className="space-y-5">
                  {group.intervals.map((interval, intervalIndex) => (
                    <div
                      key={interval.id}
                      className="rounded-xl border border-[#173B3A]/10 bg-white p-5"
                    >
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">
                          Time interval {intervalIndex + 1}
                        </p>

                        {group.intervals.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeInterval(group.id, interval.id)
                            }
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                            title="Remove interval"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Starting time
                          </label>

                          <input
                            type="time"
                            required
                            value={interval.startTime}
                            onChange={e =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'startTime',
                                e.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Ending time
                          </label>

                          <input
                            type="time"
                            required
                            value={interval.endTime}
                            onChange={e =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'endTime',
                                e.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                          />
                        </div>
                      </div>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Slot duration
                          </label>

                          <select
                            value={interval.slotDuration}
                            onChange={e =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'slotDuration',
                                e.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                          >
                            <option value="15">15 minutes</option>
                            <option value="20">20 minutes</option>
                            <option value="30">30 minutes</option>
                            <option value="45">45 minutes</option>
                            <option value="60">60 minutes</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold">
                            Buffer between interviews
                          </label>

                          <select
                            value={interval.bufferMinutes}
                            onChange={e =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'bufferMinutes',
                                e.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                          >
                            <option value="0">No buffer</option>
                            <option value="5">5 minutes</option>
                            <option value="10">10 minutes</option>
                            <option value="15">15 minutes</option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-5">
                        <label className="mb-3 block text-sm font-semibold">
                          Interview mode
                        </label>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'interviewMode',
                                'online',
                              )
                            }
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                              interval.interviewMode === 'online'
                                ? 'border-[#008F8C] bg-[#E5F3EF]'
                                : 'border-[#173B3A]/10 hover:border-[#008F8C]/40'
                            }`}
                          >
                            <Video className="text-[#008F8C]" size={22} />
                            <div>
                              <p className="text-sm font-semibold">
                                Online
                              </p>
                              <p className="mt-1 text-xs text-[#7B8984]">
                                Google Meet interview
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateInterval(
                                group.id,
                                interval.id,
                                'interviewMode',
                                'in_person',
                              )
                            }
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                              interval.interviewMode === 'in_person'
                                ? 'border-[#008F8C] bg-[#E5F3EF]'
                                : 'border-[#173B3A]/10 hover:border-[#008F8C]/40'
                            }`}
                          >
                            <MapPin className="text-[#008F8C]" size={22} />
                            <div>
                              <p className="text-sm font-semibold">
                                In Person
                              </p>
                              <p className="mt-1 text-xs text-[#7B8984]">
                                Physical interview
                              </p>
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addInterval(group.id)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#008F8C]/50 bg-[#E5F3EF]/40 px-4 py-4 text-sm font-bold text-[#008F8C] transition hover:bg-[#E5F3EF]"
                >
                  <Plus size={18} />
                  Add time interval
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addDate}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#173B3A]/30 px-5 py-5 text-sm font-bold text-[#173B3A] transition hover:border-[#008F8C] hover:bg-[#E5F3EF]"
            >
              <CalendarDays size={19} />
              <Plus size={17} />
              Add another date
            </button>

            <div className="flex flex-col justify-between gap-4 border-t border-[#173B3A]/10 pt-6 sm:flex-row sm:items-center">
              <p className="text-xs leading-5 text-[#7B8984]">
                All dates and intervals will be published together.
                Applicants can book available slots.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#008F8C] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#007875] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}
                {saving ? 'Publishing...' : 'Publish All Availability'}
              </button>
            </div>
          </form>
        </div>

        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#008F8C]">
                Availability
              </p>
              <h3 className="mt-2 text-2xl font-semibold">
                Published schedules
              </h3>
            </div>

            <button
              onClick={loadSchedules}
              className="rounded-full border border-[#173B3A]/15 px-4 py-2 text-xs font-semibold transition hover:bg-white"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-12 text-sm text-[#7B8984]">
              <Loader2 size={19} className="mr-3 animate-spin" />
              Loading schedules...
            </div>
          ) : schedules.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#173B3A]/20 bg-white p-12 text-center">
              <CalendarDays
                size={35}
                className="mx-auto text-[#AAB4B0]"
              />
              <h4 className="mt-4 font-semibold">
                No schedules yet
              </h4>
              <p className="mt-2 text-sm text-[#7B8984]">
                Create your first interview availability above.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(groupedSchedules).map(
                ([date, dateSchedules]) => (
                  <div
                    key={date}
                    className="rounded-2xl border border-[#173B3A]/10 bg-white p-6 shadow-sm"
                  >
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F3EF] text-[#008F8C]">
                        <CalendarDays size={21} />
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#008F8C]">
                          Interview date
                        </p>
                        <h4 className="text-lg font-semibold">
                          {formatDate(date)}
                        </h4>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {dateSchedules.map((schedule, index) => (
                        <div
                          key={schedule.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-[#173B3A]/10 bg-[#FAFBF9] p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Clock
                                size={17}
                                className="text-[#008F8C]"
                              />
                              <span className="font-semibold">
                                {formatTime(schedule.start_time)} –{' '}
                                {formatTime(schedule.end_time)}
                              </span>

                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                  schedule.is_active
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {schedule.is_active
                                  ? 'ACTIVE'
                                  : 'INACTIVE'}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#7B8984]">
                              <span>
                                {schedule.slot_duration_minutes}-minute slots
                              </span>
                              <span>
                                {schedule.buffer_minutes}-minute buffer
                              </span>
                              <span>
                                {schedule.interview_mode === 'online'
                                  ? 'Online'
                                  : 'In Person'}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => toggleSchedule(schedule)}
                              className="flex items-center justify-center gap-2 rounded-xl border border-[#173B3A]/10 px-3 py-2.5 text-xs font-bold transition hover:bg-white"
                            >
                              <Power size={15} />
                              {schedule.is_active
                                ? 'Deactivate'
                                : 'Activate'}
                            </button>

                            <button
                              onClick={() => deleteSchedule(schedule)}
                              className="flex items-center justify-center rounded-xl border border-red-100 px-3 py-2.5 text-red-500 transition hover:bg-red-50"
                              title={`Delete interval ${index + 1}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default ManageInterviewSchedules
