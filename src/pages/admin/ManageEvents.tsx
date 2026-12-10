
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  CalendarDays,
  MapPin,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Upload,
  FileText,
  ImagePlus,
  ExternalLink,
  ClipboardList,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type RegistrationType = 'integrated' | 'external' | 'none'
type RegistrationMode = 'standard' | 'submission'
type EventStatus = 'draft' | 'published'

type EventRow = {
  id: string
  title: string
  event_code: string | null
  description: string
  event_date: string
  event_start_date: string
  event_duration_days: number
  registration_deadline: string | null
  venue: string
  registration_type: RegistrationType
  registration_url: string | null
  status: EventStatus
  poster_url: string | null
  poster_path: string | null
  guidelines_url: string | null
  guidelines_path: string | null
  registration_mode: RegistrationMode
  submission_instructions: string | null
  submission_required: boolean
  submission_allowed_types: string[]
  submission_max_size_mb: number
  submission_title_required: boolean
  submission_category_options: string[]
}

const allowedFileOptions = [
  { value: 'jpg', label: 'JPG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'pdf', label: 'PDF' },
  { value: 'docx', label: 'DOCX' },
]

const emptyForm = {
  title: '',
  event_code: '',
  description: '',
  event_date: '',
  event_duration_days: 1,
  registration_deadline: '',
  venue: '',
  registration_type: 'integrated' as RegistrationType,
  registration_url: '',
  status: 'draft' as EventStatus,
  registration_mode: 'standard' as RegistrationMode,
  submission_instructions: '',
  submission_required: true,
  submission_allowed_types: ['jpg', 'jpeg', 'png', 'pdf', 'docx'],
  submission_max_size_mb: 10,
  submission_title_required: true,
  submission_category_options: '',
}

type FormField = keyof typeof emptyForm

function toLocalDateTime(value: string) {
  const date = new Date(value)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function suggestEventCode(title: string) {
  const words = title
    .trim()
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)

  if (words.length === 0) return ''

  const code =
    words.length === 1
      ? words[0].slice(0, 4)
      : words.map((word) => word[0]).join('')

  return code.toUpperCase().slice(0, 8)
}

function ManageEvents() {
  const navigate = useNavigate()

  const [events, setEvents] = useState<EventRow[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [eventCodeLocked, setEventCodeLocked] = useState(false)
  const [eventCodeManuallyEdited, setEventCodeManuallyEdited] = useState(false)

  const [selectedPoster, setSelectedPoster] = useState<File | null>(null)
  const [selectedGuidelines, setSelectedGuidelines] = useState<File | null>(null)

  const [posterPreview, setPosterPreview] = useState('')
  const [existingPosterUrl, setExistingPosterUrl] = useState<string | null>(null)
  const [existingPosterPath, setExistingPosterPath] = useState<string | null>(null)
  const [removePoster, setRemovePoster] = useState(false)

  const [existingGuidelinesUrl, setExistingGuidelinesUrl] = useState<string | null>(null)
  const [existingGuidelinesPath, setExistingGuidelinesPath] = useState<string | null>(null)
  const [removeGuidelines, setRemoveGuidelines] = useState(false)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('event_date', { ascending: true })

    if (error) {
      setMessage(error.message)
    } else {
      setEvents((data ?? []) as EventRow[])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  useEffect(() => {
    if (!selectedPoster) {
      setPosterPreview('')
      return
    }

    const previewUrl = URL.createObjectURL(selectedPoster)
    setPosterPreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedPoster])

  function updateField<K extends FormField>(
    name: K,
    value: (typeof emptyForm)[K]
  ) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function resetUploads() {
    setSelectedPoster(null)
    setSelectedGuidelines(null)
    setPosterPreview('')
    setExistingPosterUrl(null)
    setExistingPosterPath(null)
    setRemovePoster(false)
    setExistingGuidelinesUrl(null)
    setExistingGuidelinesPath(null)
    setRemoveGuidelines(false)
  }

  function openNewForm() {
    setEditingId(null)
    setForm({
      ...emptyForm,
      submission_allowed_types: [...emptyForm.submission_allowed_types],
    })
    resetUploads()
    setMessage('')
    setEventCodeLocked(false)
    setEventCodeManuallyEdited(false)
    setShowForm(true)
  }

  async function openEditForm(event: EventRow) {
    setMessage('')

    const { count, error } = await supabase
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', event.id)

    if (error) {
      setMessage(`Could not verify existing registrations: ${error.message}`)
      return
    }

    const hasRegistrations = (count ?? 0) > 0
    setEventCodeLocked(Boolean(event.event_code && hasRegistrations))
    setEventCodeManuallyEdited(Boolean(event.event_code))

    setEditingId(event.id)

    setForm({
      title: event.title,
      event_code: event.event_code || suggestEventCode(event.title),
      description: event.description,
      event_date: toLocalDateTime(event.event_date),
      event_duration_days: event.event_duration_days ?? 1,
      registration_deadline: event.registration_deadline
        ? toLocalDateTime(event.registration_deadline)
        : '',
      venue: event.venue,
      registration_type: event.registration_type,
      registration_url: event.registration_url ?? '',
      status: event.status,
      registration_mode: event.registration_mode ?? 'standard',
      submission_instructions: event.submission_instructions ?? '',
      submission_required: event.submission_required ?? true,
      submission_allowed_types: event.submission_allowed_types?.length
        ? [...event.submission_allowed_types]
        : [...emptyForm.submission_allowed_types],
      submission_max_size_mb: event.submission_max_size_mb ?? 10,
      submission_title_required: event.submission_title_required ?? true,
      submission_category_options: (
        event.submission_category_options ?? []
      ).join('\n'),
    })

    resetUploads()
    setExistingPosterUrl(event.poster_url)
    setExistingPosterPath(event.poster_path)
    setExistingGuidelinesUrl(event.guidelines_url)
    setExistingGuidelinesPath(event.guidelines_path)

    setShowForm(true)
  }

  function toggleFileType(value: string) {
    setForm((current) => ({
      ...current,
      submission_allowed_types: current.submission_allowed_types.includes(value)
        ? current.submission_allowed_types.filter((item) => item !== value)
        : [...current.submission_allowed_types, value],
    }))
  }

  function handlePosterChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please select a JPG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Poster size must be 5 MB or less.')
      e.target.value = ''
      return
    }

    setMessage('')
    setSelectedPoster(file)
    setRemovePoster(false)
  }

  function handleGuidelinesChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) {
      setMessage('Please select a PDF file for the guidelines.')
      e.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('Guidelines PDF must be 10 MB or less.')
      e.target.value = ''
      return
    }

    setMessage('')
    setSelectedGuidelines(file)
    setRemoveGuidelines(false)
  }

  async function uploadFile(
    bucket: string,
    file: File,
    extension: string
  ) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('Your session has expired. Please sign in again.')
    }

    const path = `${user.id}/${crypto.randomUUID()}.${extension}`

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      })

    if (error) throw error

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return {
      path,
      url: data.publicUrl,
    }
  }

  async function deleteStorageFile(bucket: string, path: string | null) {
    if (!path) return

    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) {
      throw new Error(`Could not remove an old file: ${error.message}`)
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    let uploadedPosterPath: string | null = null
    let uploadedGuidelinesPath: string | null = null

    try {
      if (!form.title.trim()) {
        throw new Error('Please enter the event title.')
      }

      if (!form.event_date) {
        throw new Error('Please select the event date and time.')
      }

      if (
        !Number.isInteger(form.event_duration_days) ||
        form.event_duration_days < 1 ||
        form.event_duration_days > 30
      ) {
        throw new Error('Event duration must be between 1 and 30 days.')
      }

      const eventCode = form.event_code.trim().toUpperCase()

      if (!/^[A-Z0-9]{2,8}$/.test(eventCode)) {
        throw new Error('Event code must contain 2–8 letters or numbers.')
      }

      if (
        form.registration_type === 'external' &&
        !form.registration_url.trim()
      ) {
        throw new Error('Please enter the external registration URL.')
      }

      if (
        form.registration_type === 'integrated' &&
        form.registration_mode === 'submission'
      ) {
        if (!form.submission_instructions.trim()) {
          throw new Error('Please enter the submission instructions.')
        }

        if (form.submission_allowed_types.length === 0) {
          throw new Error('Please select at least one allowed file format.')
        }

        if (
          !Number.isInteger(form.submission_max_size_mb) ||
          form.submission_max_size_mb < 1 ||
          form.submission_max_size_mb > 25
        ) {
          throw new Error('Maximum upload size must be between 1 and 25 MB.')
        }
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      let posterUrl = removePoster ? null : existingPosterUrl
      let posterPath = removePoster ? null : existingPosterPath

      let guidelinesUrl = removeGuidelines ? null : existingGuidelinesUrl
      let guidelinesPath = removeGuidelines ? null : existingGuidelinesPath

      if (selectedPoster) {
        const extension =
          selectedPoster.name.split('.').pop()?.toLowerCase() || 'jpg'

        const uploaded = await uploadFile(
          'event-posters',
          selectedPoster,
          extension
        )

        uploadedPosterPath = uploaded.path
        posterUrl = uploaded.url
        posterPath = uploaded.path
      }

      if (selectedGuidelines) {
        const uploaded = await uploadFile(
          'event-guidelines',
          selectedGuidelines,
          'pdf'
        )

        uploadedGuidelinesPath = uploaded.path
        guidelinesUrl = uploaded.url
        guidelinesPath = uploaded.path
      }

      const eventData = {
        title: form.title.trim(),
        event_code: eventCode,
        description: form.description.trim(),
        event_date: new Date(form.event_date).toISOString(),
        event_start_date: form.event_date.slice(0, 10),
        event_duration_days: form.event_duration_days,
        registration_deadline: form.registration_deadline
          ? new Date(form.registration_deadline).toISOString()
          : null,
        venue: form.venue.trim(),
        registration_type: form.registration_type,
        registration_url:
          form.registration_type === 'external'
            ? form.registration_url.trim()
            : null,
        status: form.status,
        poster_url: posterUrl,
        poster_path: posterPath,
        guidelines_url: guidelinesUrl,
        guidelines_path: guidelinesPath,
        registration_mode: form.registration_mode,
        submission_instructions:
          form.registration_mode === 'submission'
            ? form.submission_instructions.trim()
            : '',
        submission_required: form.submission_required,
        submission_allowed_types: form.submission_allowed_types,
        submission_max_size_mb: form.submission_max_size_mb,
        submission_title_required: form.submission_title_required,
        submission_category_options:
          form.submission_category_options
            .split('\n')
            .map((item) => item.trim())
            .filter(Boolean),
        updated_at: new Date().toISOString(),
      }

      const { error } = editingId
        ? await supabase
            .from('events')
            .update(eventData)
            .eq('id', editingId)
        : await supabase
            .from('events')
            .insert({ ...eventData, created_by: user.id })

      if (error) throw error

      const cleanupErrors: string[] = []

      if ((selectedPoster || removePoster) && existingPosterPath) {
        try {
          await deleteStorageFile('event-posters', existingPosterPath)
        } catch (error) {
          cleanupErrors.push(
            error instanceof Error ? error.message : 'Poster cleanup failed.'
          )
        }
      }

      if (
        (selectedGuidelines || removeGuidelines) &&
        existingGuidelinesPath
      ) {
        try {
          await deleteStorageFile(
            'event-guidelines',
            existingGuidelinesPath
          )
        } catch (error) {
          cleanupErrors.push(
            error instanceof Error
              ? error.message
              : 'Guidelines cleanup failed.'
          )
        }
      }

      setShowForm(false)
      setEditingId(null)
      setEventCodeLocked(false)
      setEventCodeManuallyEdited(false)
      setForm({
        ...emptyForm,
        submission_allowed_types: [...emptyForm.submission_allowed_types],
      })
      resetUploads()

      setMessage(
        cleanupErrors.length
          ? `Event saved, but some old files could not be deleted. ${cleanupErrors.join(' ')}`
          : 'Event saved successfully.'
      )

      await loadEvents()
    } catch (error) {
      if (uploadedPosterPath) {
        await supabase.storage
          .from('event-posters')
          .remove([uploadedPosterPath])
      }

      if (uploadedGuidelinesPath) {
        await supabase.storage
          .from('event-guidelines')
          .remove([uploadedGuidelinesPath])
      }

      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deleteEvent(event: EventRow) {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return
    }

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', event.id)

    if (error) {
      setMessage(error.message)
      return
    }

    const cleanupErrors: string[] = []

    try {
      await deleteStorageFile('event-posters', event.poster_path)
    } catch (error) {
      cleanupErrors.push(
        error instanceof Error ? error.message : 'Poster cleanup failed.'
      )
    }

    try {
      await deleteStorageFile('event-guidelines', event.guidelines_path)
    } catch (error) {
      cleanupErrors.push(
        error instanceof Error
          ? error.message
          : 'Guidelines cleanup failed.'
      )
    }

    setMessage(
      cleanupErrors.length
        ? `Event deleted, but some files could not be removed. ${cleanupErrors.join(' ')}`
        : 'Event deleted successfully.'
    )

    await loadEvents()
  }

  async function togglePublish(event: EventRow) {
    const nextStatus =
      event.status === 'published' ? 'draft' : 'published'

    const { error } = await supabase
      .from('events')
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', event.id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage(
        nextStatus === 'published'
          ? 'Event published.'
          : 'Event moved to drafts.'
      )
      await loadEvents()
    }
  }

  const buttonStyle =
    'cursor-pointer transition-all duration-200 active:scale-[0.98]'

  const inputStyle =
    'w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none transition focus:border-[#008F8C] focus:ring-2 focus:ring-[#008F8C]/10'

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="border-b border-[#173B3A]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="IYC"
              className="h-12 w-12 object-contain"
            />
            <div>
              <h1 className="font-semibold">Events Management</h1>
              <p className="text-[10px] uppercase tracking-widest text-[#008F8C]">
                IYC Admin Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/admin/dashboard')}
            className={`${buttonStyle} flex items-center gap-2 text-sm font-semibold text-[#596563] hover:text-[#008F8C]`}
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
              Event control centre
            </p>
            <h2 className="mt-2 text-3xl">Manage Events</h2>
            <p className="mt-2 text-sm text-[#7B8984]">
              Create and manage all IYC events.
            </p>
          </div>

          <button
            onClick={openNewForm}
            className={`${buttonStyle} flex items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#173B3A] hover:shadow-md`}
          >
            <Plus size={18} />
            Add New Event
          </button>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-[#008F8C]/20 bg-[#E5F3EF] p-4 text-sm text-[#173B3A]">
            {message}
          </div>
        )}

        {showForm && (
          <div className="mb-10 rounded-3xl border border-[#173B3A]/10 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h3 className="text-2xl">
                  {editingId ? 'Edit Event' : 'Create New Event'}
                </h3>
                <p className="mt-1 text-xs text-[#7B8984]">
                  Configure event details and registration settings.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className={`${buttonStyle} rounded-full p-2 text-[#596563] hover:bg-[#F7F8F5]`}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Event Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value
                    setForm((current) => ({
                      ...current,
                      title,
                      event_code:
                        eventCodeLocked || eventCodeManuallyEdited
                          ? current.event_code
                          : suggestEventCode(title),
                    }))
                  }}
                  placeholder="Enter event name"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Unique Event Code *
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={8}
                  pattern="[A-Za-z0-9]{2,8}"
                  value={form.event_code}
                  disabled={eventCodeLocked}
                  onChange={(e) => {
                    setEventCodeManuallyEdited(true)
                    updateField(
                      'event_code',
                      e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, '')
                        .slice(0, 8)
                    )
                  }}
                  placeholder="e.g. MUN"
                  className={`${inputStyle} uppercase disabled:cursor-not-allowed disabled:opacity-60`}
                />
                <p className="mt-1 text-xs text-[#7B8984]">
                  2–8 letters or numbers. Used in registration IDs.
                  {eventCodeLocked && ' Locked because registrations already exist.'}
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the event..."
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Event Date & Time *
                </label>
                <input
                  required
                  type="datetime-local"
                  value={form.event_date}
                  onChange={(e) => updateField('event_date', e.target.value)}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Event Duration (Days) *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  value={form.event_duration_days}
                  onChange={(e) =>
                    updateField('event_duration_days', Number(e.target.value))
                  }
                  className={inputStyle}
                />
                <p className="mt-1 text-xs text-[#7B8984]">
                  Enter 1 for a one-day event, or up to 30 for a multi-day event.
                  One attendance day will be created automatically for each day.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Registration Deadline
                </label>
                <input
                  type="datetime-local"
                  value={form.registration_deadline}
                  onChange={(e) =>
                    updateField('registration_deadline', e.target.value)
                  }
                  className={inputStyle}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Venue *
                </label>
                <input
                  required
                  value={form.venue}
                  onChange={(e) => updateField('venue', e.target.value)}
                  placeholder="Event location or Online"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Registration Type
                </label>
                <select
                  value={form.registration_type}
                  onChange={(e) =>
                    updateField(
                      'registration_type',
                      e.target.value as RegistrationType
                    )
                  }
                  className={`${inputStyle} cursor-pointer`}
                >
                  <option value="integrated">Integrated Form</option>
                  <option value="external">External Link</option>
                  <option value="none">No Registration</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Publication Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as EventStatus)
                  }
                  className={`${inputStyle} cursor-pointer`}
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Event</option>
                </select>
              </div>

              {form.registration_type === 'external' && (
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold">
                    External Registration URL *
                  </label>
                  <input
                    required
                    type="url"
                    value={form.registration_url}
                    onChange={(e) =>
                      updateField('registration_url', e.target.value)
                    }
                    placeholder="https://..."
                    className={inputStyle}
                  />
                </div>
              )}

              {form.registration_type === 'integrated' && (
                <div className="rounded-2xl border border-[#008F8C]/20 bg-[#F0F9F7] p-5 md:col-span-2">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardList size={20} className="text-[#008F8C]" />
                    <h4 className="font-semibold">Registration Configuration</h4>
                  </div>

                  <label className="mb-2 block text-sm font-semibold">
                    Registration Mode
                  </label>
                  <select
                    value={form.registration_mode}
                    onChange={(e) =>
                      updateField(
                        'registration_mode',
                        e.target.value as RegistrationMode
                      )
                    }
                    className={`${inputStyle} cursor-pointer`}
                  >
                    <option value="standard">
                      Standard Registration (Debates, Workshops, etc.)
                    </option>
                    <option value="submission">
                      Submission-Based (Drawing, Essay, Photography, etc.)
                    </option>
                  </select>

                  <p className="mt-2 text-xs leading-6 text-[#596563]">
                    Choose whether participants only register or also upload
                    their competition work.
                  </p>

                  {form.registration_mode === 'submission' && (
                    <div className="mt-6 space-y-5 border-t border-[#008F8C]/15 pt-5">
                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          Submission Instructions *
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={form.submission_instructions}
                          onChange={(e) =>
                            updateField('submission_instructions', e.target.value)
                          }
                          placeholder="Explain what participants must submit, any rules, and other instructions..."
                          className={inputStyle}
                        />
                      </div>

                      <div className="rounded-xl bg-white p-4">
                        <label className="flex items-start gap-3 text-sm font-medium">
                          <input
                            type="checkbox"
                            checked={form.submission_required}
                            onChange={(e) =>
                              updateField('submission_required', e.target.checked)
                            }
                            className="mt-1 h-4 w-4 accent-[#008F8C]"
                          />
                          <span>
                            Submission is compulsory during registration
                            <span className="mt-1 block text-xs font-normal text-[#7B8984]">
                              If unchecked, participants can register first
                              without uploading their work.
                            </span>
                          </span>
                        </label>
                      </div>

                      <div>
                        <label className="mb-3 block text-sm font-semibold">
                          Accepted File Formats *
                        </label>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                          {allowedFileOptions.map((option) => (
                            <label
                              key={option.value}
                              className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#173B3A]/10 bg-white p-3 text-sm"
                            >
                              <input
                                type="checkbox"
                                checked={form.submission_allowed_types.includes(option.value)}
                                onChange={() => toggleFileType(option.value)}
                                className="h-4 w-4 accent-[#008F8C]"
                              />
                              {option.label}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          Maximum Upload Size (MB)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={25}
                          step={1}
                          required
                          value={form.submission_max_size_mb}
                          onChange={(e) =>
                            updateField('submission_max_size_mb', Number(e.target.value))
                          }
                          className={inputStyle}
                        />
                        <p className="mt-1 text-xs text-[#7B8984]">
                          Choose between 1 MB and 25 MB.
                        </p>
                      </div>

                      <div className="rounded-xl bg-white p-4">
                        <label className="flex items-start gap-3 text-sm font-medium">
                          <input
                            type="checkbox"
                            checked={form.submission_title_required}
                            onChange={(e) =>
                              updateField('submission_title_required', e.target.checked)
                            }
                            className="mt-1 h-4 w-4 accent-[#008F8C]"
                          />
                          <span>
                            Ask participants for a submission title
                            <span className="mt-1 block text-xs font-normal text-[#7B8984]">
                              Example: Essay title or artwork title.
                            </span>
                          </span>
                        </label>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          Competition Categories
                          <span className="ml-2 text-xs font-normal text-[#8A9691]">
                            (Optional)
                          </span>
                        </label>
                        <textarea
                          rows={3}
                          value={form.submission_category_options}
                          onChange={(e) =>
                            updateField('submission_category_options', e.target.value)
                          }
                          placeholder={'One category per line\nJunior\nSenior\nOpen'}
                          className={inputStyle}
                        />
                        <p className="mt-1 text-xs text-[#7B8984]">
                          Leave empty if the event has no categories.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* POSTER */}
              <div className="rounded-2xl border border-dashed border-[#008F8C]/30 bg-[#F7F8F5] p-5 md:col-span-2">
                <div className="mb-3 flex items-center gap-2">
                  <ImagePlus size={19} className="text-[#008F8C]" />
                  <h4 className="font-semibold">Event Poster</h4>
                  <span className="text-xs text-[#8A9691]">(Optional)</span>
                </div>

                <p className="mb-4 text-xs text-[#7B8984]">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </p>

                {(posterPreview || (!removePoster && existingPosterUrl)) && (
                  <div className="mb-4">
                    <img
                      src={posterPreview || existingPosterUrl || ''}
                      alt="Event poster preview"
                      className="max-h-72 w-full rounded-xl border border-[#173B3A]/10 bg-white object-contain"
                    />
                  </div>
                )}

                {selectedPoster && (
                  <p className="mb-3 text-xs text-[#008F8C]">
                    Selected: {selectedPoster.name}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <label className={`${buttonStyle} flex cursor-pointer items-center gap-2 rounded-xl bg-[#008F8C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#173B3A]`}>
                    <Upload size={15} />
                    {existingPosterUrl || selectedPoster
                      ? 'Choose Another Poster'
                      : 'Upload Poster'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePosterChange}
                      className="hidden"
                    />
                  </label>

                  {(existingPosterUrl || selectedPoster) && !removePoster && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPoster(null)
                        setRemovePoster(true)
                      }}
                      className={`${buttonStyle} rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50`}
                    >
                      Remove Poster
                    </button>
                  )}

                  {removePoster && (
                    <button
                      type="button"
                      onClick={() => setRemovePoster(false)}
                      className={`${buttonStyle} rounded-xl border border-[#008F8C]/30 px-4 py-2.5 text-xs font-semibold text-[#008F8C]`}
                    >
                      Keep Existing Poster
                    </button>
                  )}
                </div>

                {removePoster && (
                  <p className="mt-3 text-xs text-red-600">
                    The existing poster will be removed when you save.
                  </p>
                )}
              </div>

              {/* GUIDELINES */}
              <div className="rounded-2xl border border-dashed border-[#F0A000]/40 bg-[#FFFBF1] p-5 md:col-span-2">
                <div className="mb-3 flex items-center gap-2">
                  <FileText size={19} className="text-[#B47A00]" />
                  <h4 className="font-semibold">Event Guidelines</h4>
                  <span className="text-xs text-[#8A9691]">(Optional PDF)</span>
                </div>

                <p className="mb-4 text-xs text-[#7B8984]">
                  Upload rules and instructions as a PDF. Maximum size: 10 MB.
                </p>

                {!removeGuidelines &&
                  existingGuidelinesUrl &&
                  !selectedGuidelines && (
                    <a
                      href={existingGuidelinesUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mb-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#008F8C] hover:bg-[#E5F3EF]"
                    >
                      <FileText size={15} />
                      View Existing Guidelines
                      <ExternalLink size={13} />
                    </a>
                  )}

                {selectedGuidelines && (
                  <p className="mb-3 flex items-center gap-2 text-xs text-[#008F8C]">
                    <FileText size={15} />
                    Selected: {selectedGuidelines.name}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <label className={`${buttonStyle} flex cursor-pointer items-center gap-2 rounded-xl bg-[#F0A000] px-4 py-2.5 text-xs font-bold text-[#173B3A] hover:bg-[#E3A800]`}>
                    <Upload size={15} />
                    {existingGuidelinesUrl || selectedGuidelines
                      ? 'Choose Another PDF'
                      : 'Upload Guidelines PDF'}
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleGuidelinesChange}
                      className="hidden"
                    />
                  </label>

                  {(existingGuidelinesUrl || selectedGuidelines) &&
                    !removeGuidelines && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGuidelines(null)
                          setRemoveGuidelines(true)
                        }}
                        className={`${buttonStyle} rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50`}
                      >
                        Remove PDF
                      </button>
                    )}

                  {removeGuidelines && (
                    <button
                      type="button"
                      onClick={() => setRemoveGuidelines(false)}
                      className={`${buttonStyle} rounded-xl border border-[#008F8C]/30 px-4 py-2.5 text-xs font-semibold text-[#008F8C]`}
                    >
                      Keep Existing PDF
                    </button>
                  )}
                </div>

                {removeGuidelines && (
                  <p className="mt-3 text-xs text-red-600">
                    The existing guidelines PDF will be removed when you save.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className={`${buttonStyle} flex items-center gap-2 rounded-xl bg-[#008F8C] px-6 py-3 text-sm font-bold text-white hover:bg-[#173B3A] disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <Save size={17} />
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Create Event'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className={`${buttonStyle} rounded-xl border border-[#173B3A]/15 px-6 py-3 text-sm font-semibold hover:bg-[#F7F8F5]`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* EVENTS LIST */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-semibold">All Events</h3>

          <button
            onClick={loadEvents}
            disabled={loading}
            className={`${buttonStyle} flex items-center gap-2 text-xs font-semibold text-[#008F8C] hover:text-[#173B3A] disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center text-sm text-[#7B8984]">
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#173B3A]/20 bg-white px-6 py-16 text-center">
            <CalendarDays size={38} className="mx-auto text-[#008F8C]" />
            <h3 className="mt-5 text-xl">No events created yet</h3>
            <p className="mt-2 text-sm text-[#7B8984]">
              Create your first IYC event to get started.
            </p>
            <button
              onClick={openNewForm}
              className={`${buttonStyle} mt-6 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-bold text-white hover:bg-[#173B3A]`}
            >
              Create First Event
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-2xl border border-[#173B3A]/10 bg-white p-5 shadow-sm transition hover:border-[#008F8C]/30 hover:shadow-md md:p-6"
              >
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div className="min-w-0">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                          event.status === 'published'
                            ? 'bg-[#E5F3EF] text-[#008F8C]'
                            : 'bg-[#FFF3D9] text-[#9B6900]'
                        }`}
                      >
                        {event.status}
                      </span>

                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A9691]">
                        {event.registration_type} registration
                      </span>

                      <span className="rounded-full bg-[#F0F4F2] px-2.5 py-1 text-[10px] font-semibold text-[#596563]">
                        {event.event_duration_days ?? 1}{' '}
                        {(event.event_duration_days ?? 1) === 1 ? 'day' : 'days'}
                      </span>

                      {event.registration_type === 'integrated' && (
                        <span className="rounded-full bg-[#E5F3EF] px-2.5 py-1 text-[10px] font-semibold text-[#008F8C]">
                          {event.registration_mode === 'submission'
                            ? 'Submission-based'
                            : 'Standard form'}
                        </span>
                      )}

                      {event.poster_url && (
                        <span className="rounded-full bg-[#E5F3EF] px-2.5 py-1 text-[10px] font-semibold text-[#008F8C]">
                          Poster added
                        </span>
                      )}

                      {event.guidelines_url && (
                        <span className="rounded-full bg-[#FFF3D9] px-2.5 py-1 text-[10px] font-semibold text-[#9B6900]">
                          Guidelines added
                        </span>
                      )}
                    </div>

                    <h4 className="break-words text-xl font-semibold">
                      {event.title}
                    </h4>

                    <span className="mt-2 inline-flex rounded-lg bg-[#E5F3EF] px-3 py-1 text-xs font-bold tracking-wider text-[#008F8C]">
                      EVENT CODE: {event.event_code || 'Not assigned'}
                    </span>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#7B8984]">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {new Date(event.event_date).toLocaleString()}
                      </span>

                      <span className="flex items-center gap-2">
                        <MapPin size={14} />
                        {event.venue}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => togglePublish(event)}
                      className={`${buttonStyle} rounded-lg border border-[#008F8C]/30 px-3 py-2 text-xs font-semibold text-[#008F8C] hover:bg-[#E5F3EF]`}
                    >
                      {event.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>

                    <button
                      onClick={() => openEditForm(event)}
                      className={`${buttonStyle} flex items-center gap-2 rounded-lg bg-[#F0A000]/10 px-3 py-2 text-xs font-semibold text-[#9B6900] hover:bg-[#F0A000]/20`}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteEvent(event)}
                      className={`${buttonStyle} flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100`}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default ManageEvents
