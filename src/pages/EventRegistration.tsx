
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Upload,
  FileText,
  CheckCircle2,
  X,
  Loader2,
  Ticket,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type EventRow = {
  id: string
  title: string
  description: string
  event_date: string
  registration_deadline: string | null
  venue: string
  registration_type: string
  registration_mode: string
  submission_instructions: string | null
  submission_required: boolean
  submission_allowed_types: string[]
  submission_max_size_mb: number
  submission_title_required: boolean
  submission_category_options: string[]
  poster_url: string | null
  guidelines_url: string | null
}

type FormValues = {
  participant_name: string
  email: string
  phone: string
  institution: string
  city: string
  state: string
  submission_title: string
  submission_category: string
}

export default function EventRegistration() {
  const { eventId } = useParams()

  const [event, setEvent] = useState<EventRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [form, setForm] = useState<FormValues>({
    participant_name: '',
    email: '',
    phone: '',
    institution: '',
    city: '',
    state: '',
    submission_title: '',
    submission_category: '',
  })

  useEffect(() => {
    async function loadEvent() {
      if (!eventId) {
        setError('Invalid event link.')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .eq('status', 'published')
        .maybeSingle()

      if (error || !data) {
        setError('This event could not be found or is no longer available.')
      } else {
        setEvent(data as EventRow)
      }

      setLoading(false)
    }

    loadEvent()
  }, [eventId])

  function updateField(name: keyof FormValues, value: string) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleFileChange(file: File | undefined) {
    if (!file || !event) return

    const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
    const allowed = event.submission_allowed_types ?? []

    if (!allowed.includes(extension)) {
      setError(
        `This file format is not accepted. Allowed formats: ${allowed.join(', ').toUpperCase()}.`
      )
      setSelectedFile(null)
      return
    }

    const maxSize =
      (event.submission_max_size_mb ?? 10) * 1024 * 1024

    if (file.size > maxSize) {
      setError(
        `File size must not exceed ${event.submission_max_size_mb} MB.`
      )
      setSelectedFile(null)
      return
    }

    setError('')
    setSelectedFile(file)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!eventId || !event) return

    setError('')
    setSubmitting(true)

    try {
      const formData = new FormData()

      formData.append('event_id', eventId)
      formData.append('participant_name', form.participant_name.trim())
      formData.append('email', form.email.trim())
      formData.append('phone', form.phone.trim())
      formData.append('institution', form.institution.trim())
      formData.append('city', form.city.trim())
      formData.append('state', form.state.trim())

      formData.append('submission_title', form.submission_title.trim())
      formData.append('submission_category', form.submission_category)

      if (selectedFile) {
        formData.append('submission_file', selectedFile)
      }

      const { data, error: functionError } =
        await supabase.functions.invoke('register-event', {
          body: formData,
        })

      if (functionError) {
        let message = functionError.message

        try {
          const response = await functionError.context?.json()
          if (response?.error) message = response.error
        } catch {
          // Use the original error message.
        }

        throw new Error(message)
      }

      if (!data?.success || !data?.registration_id) {
        throw new Error(
          data?.error ?? 'Registration could not be completed.'
        )
      }

      setSuccess(data.registration_id)
      setSelectedFile(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const isSubmission = event?.registration_mode === 'submission'

  const inputStyle =
    'w-full rounded-xl border border-[#173B3A]/15 bg-white px-4 py-3.5 text-sm text-[#173B3A] outline-none transition focus:border-[#008F8C] focus:ring-2 focus:ring-[#008F8C]/10'

  const buttonStyle =
    'transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F5]">
        <Loader2 className="animate-spin text-[#008F8C]" size={32} />
      </div>
    )
  }

  if (error && !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8F5] px-6 text-center">
        <AlertCircle size={42} className="text-red-500" />
        <h1 className="mt-5 text-2xl font-semibold text-[#173B3A]">
          Event Unavailable
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#596563]">{error}</p>
        <Link
          to="/events"
          className="mt-7 rounded-full bg-[#008F8C] px-7 py-3 text-sm font-semibold text-white"
        >
          Back to Events
        </Link>
      </div>
    )
  }

  if (!event) return null

  const registrationClosed =
    (event.registration_deadline &&
      new Date() > new Date(event.registration_deadline)) ||
    new Date() >= new Date(event.event_date)

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="border-b border-[#173B3A]/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/events" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="IYC Logo"
              className="h-11 w-11 object-contain"
            />
            <div>
              <p className="font-semibold">Ignite Youth Community</p>
              <p className="text-[10px] uppercase tracking-widest text-[#008F8C]">
                Event Registration
              </p>
            </div>
          </Link>

          <Link
            to={`/events/${event.id}`}
            className="flex items-center gap-2 text-xs font-semibold text-[#596563] hover:text-[#008F8C]"
          >
            <ArrowLeft size={15} />
            Event Details
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
            You're almost there
          </p>
          <h1 className="mt-3 text-3xl font-semibold md:text-4xl">
            Event Registration
          </h1>
          <p className="mt-3 text-sm text-[#7B8984]">
            Complete the form below to register for this IYC event.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-white shadow-sm">
          {event.poster_url && (
            <img
              src={event.poster_url}
              alt={event.title}
              className="max-h-72 w-full bg-[#F7F8F5] object-contain"
            />
          )}

          <div className="border-b border-[#173B3A]/10 p-6 md:p-8">
            <span className="rounded-full bg-[#E5F3EF] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#008F8C]">
              {isSubmission ? 'Submission-based event' : 'Standard registration'}
            </span>

            <h2 className="mt-4 text-2xl font-semibold">
              {event.title}
            </h2>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#7B8984]">
              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                {new Date(event.event_date).toLocaleString()}
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={15} />
                {event.venue}
              </span>
            </div>

            {event.guidelines_url && (
              <a
                href={event.guidelines_url}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#008F8C] hover:underline"
              >
                <FileText size={15} />
                View Event Guidelines (PDF)
              </a>
            )}
          </div>

          {registrationClosed ? (
            <div className="p-8 text-center">
              <AlertCircle
                size={36}
                className="mx-auto text-[#E84020]"
              />
              <h3 className="mt-4 text-xl font-semibold">
                Registration Closed
              </h3>
              <p className="mt-2 text-sm text-[#7B8984]">
                Registration for this event is no longer available.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7 p-6 md:p-8">
              {error && (
                <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              <section>
                <h3 className="text-lg font-semibold">
                  Participant Information
                </h3>
                <p className="mt-1 text-xs text-[#7B8984]">
                  Enter your details accurately.
                </p>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold">
                      Full Name *
                    </label>
                    <input
                      required
                      maxLength={150}
                      value={form.participant_name}
                      onChange={(e) =>
                        updateField('participant_name', e.target.value)
                      }
                      placeholder="Enter your full name"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      maxLength={254}
                      value={form.email}
                      onChange={(e) =>
                        updateField('email', e.target.value)
                      }
                      placeholder="you@example.com"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      maxLength={25}
                      value={form.phone}
                      onChange={(e) =>
                        updateField('phone', e.target.value)
                      }
                      placeholder="Enter phone number"
                      className={inputStyle}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold">
                      School / College / Institution
                    </label>
                    <input
                      maxLength={200}
                      value={form.institution}
                      onChange={(e) =>
                        updateField('institution', e.target.value)
                      }
                      placeholder="Enter your institution"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      City *
                    </label>
                    <input
                      required
                      maxLength={100}
                      value={form.city}
                      onChange={(e) =>
                        updateField('city', e.target.value)
                      }
                      placeholder="Enter your city"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      State *
                    </label>
                    <input
                      required
                      maxLength={100}
                      value={form.state}
                      onChange={(e) =>
                        updateField('state', e.target.value)
                      }
                      placeholder="Enter your state"
                      className={inputStyle}
                    />
                  </div>
                </div>
              </section>

              {isSubmission && (
                <section className="border-t border-[#173B3A]/10 pt-7">
                  <h3 className="text-lg font-semibold">
                    Your Submission
                  </h3>

                  <div className="mt-4 rounded-xl bg-[#E5F3EF] p-4 text-sm leading-6 text-[#173B3A]">
                    {event.submission_instructions ||
                      'Please upload your submission below.'}
                  </div>

                  {event.submission_title_required && (
                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-semibold">
                        Submission Title *
                      </label>
                      <input
                        required
                        maxLength={200}
                        value={form.submission_title}
                        onChange={(e) =>
                          updateField('submission_title', e.target.value)
                        }
                        placeholder="Enter your submission title"
                        className={inputStyle}
                      />
                    </div>
                  )}

                  {event.submission_category_options?.length > 0 && (
                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-semibold">
                        Category
                      </label>
                      <select
                        value={form.submission_category}
                        onChange={(e) =>
                          updateField('submission_category', e.target.value)
                        }
                        className={`${inputStyle} cursor-pointer`}
                      >
                        <option value="">Select a category</option>
                        {event.submission_category_options.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold">
                      Upload Your Work
                      {event.submission_required ? ' *' : ' (Optional)'}
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#008F8C]/30 bg-[#F7F8F5] px-5 py-9 text-center transition hover:border-[#008F8C] hover:bg-[#E5F3EF]/50">
                      <Upload size={29} className="text-[#008F8C]" />
                      <span className="mt-3 text-sm font-semibold">
                        {selectedFile
                          ? selectedFile.name
                          : 'Choose a file to upload'}
                      </span>
                      <span className="mt-2 text-xs text-[#7B8984]">
                        {event.submission_allowed_types
                          ?.map((type) => type.toUpperCase())
                          .join(', ')}{' '}
                        · Maximum {event.submission_max_size_mb} MB
                      </span>
                      <input
                        type="file"
                        required={event.submission_required}
                        accept={event.submission_allowed_types
                          ?.map((type) => `.${type}`)
                          .join(',')}
                        onChange={(e) =>
                          handleFileChange(e.target.files?.[0])
                        }
                        className="hidden"
                      />
                    </label>

                    {selectedFile && (
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="mt-3 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove selected file
                      </button>
                    )}
                  </div>
                </section>
              )}

              <div className="border-t border-[#173B3A]/10 pt-6">
                <p className="mb-5 text-xs leading-6 text-[#7B8984]">
                  By submitting this form, you confirm that the information
                  provided is accurate and agree to the event's participation
                  guidelines.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`${buttonStyle} flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-6 py-4 text-sm font-bold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#173B3A] hover:shadow-md`}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Submitting Registration...
                    </>
                  ) : (
                    <>
                      <Ticket size={18} />
                      Complete Registration
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="mt-7 text-center text-xs text-[#8A9691]">
          Ignite Youth Community · Learn • Lead • Innovate • Serve
        </p>
      </main>

      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#173B3A]/65 px-5 py-8 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl md:p-9">
            <button
              onClick={() => setSuccess('')}
              className="absolute right-5 top-5 rounded-full p-2 text-[#7B8984] hover:bg-[#F7F8F5]"
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E5F3EF]">
              <CheckCircle2 size={36} className="text-[#008F8C]" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
              Registration Successful
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-[#173B3A]">
              You're Registered!
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#7B8984]">
              Your registration has been successfully recorded. Please keep
              your registration ID safe.
            </p>

            <div className="mt-6 rounded-2xl border border-[#008F8C]/20 bg-[#F0F9F7] p-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8984]">
                Your Registration ID
              </p>
              <p className="mt-3 break-all text-xl font-bold tracking-wide text-[#008F8C]">
                {success}
              </p>
              <button
                onClick={() => {
                  void navigator.clipboard.writeText(success)
                }}
                className="mt-4 text-xs font-semibold text-[#173B3A] underline underline-offset-4"
              >
                Copy Registration ID
              </button>
            </div>

            <p className="mt-5 text-xs leading-5 text-[#7B8984]">
              Keep this ID for future communication regarding your
              registration.
            </p>

            <Link
              to="/events"
              className="mt-7 block rounded-xl bg-[#008F8C] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#173B3A]"
            >
              Back to Events
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
