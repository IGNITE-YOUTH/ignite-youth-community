
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  Flame,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type AttendanceResult = {
  success?: boolean
  already_marked?: boolean
  status?: string
  message?: string
  error?: string
  session_name?: string
}

export default function EventAttendance() {
  const { eventId } = useParams<{ eventId: string }>()

  const [registrationCode, setRegistrationCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AttendanceResult | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!eventId || !registrationCode.trim()) return

    setLoading(true)
    setResult(null)

    try {
      const { data, error } = await supabase.functions.invoke(
        'mark-attendance',
        {
          body: {
            event_id: eventId,
            registration_code: registrationCode.trim().toUpperCase(),
          },
        }
      )

      if (error) {
        throw new Error(
          data?.error || 'Unable to contact the attendance service. Please try again.'
        )
      }

      if (data?.error) {
        setResult({
          success: false,
          error: data.error,
        })
      } else {
        setResult(data as AttendanceResult)
      }
    } catch (error) {
      setResult({
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setRegistrationCode('')
    setResult(null)
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#263735]">
      <header className="border-b border-[#E5EAE6] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="Ignite Youth Community"
              className="h-11 w-11 object-contain"
            />
            <div>
              <p className="font-semibold tracking-wide text-[#173B3A]">
                IGNITE YOUTH COMMUNITY
              </p>
              <p className="text-xs text-[#596563]">
                Learn • Lead • Innovate • Serve
              </p>
            </div>
          </Link>

          <Link
            to="/events"
            className="flex items-center gap-2 text-sm font-medium text-[#596563] transition hover:text-[#008F8C]"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back to Events</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </header>

      <main className="flex min-h-[calc(100vh-76px)] items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3F3F0] text-[#008F8C]">
              <ShieldCheck size={32} />
            </div>

            <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-[#008F8C]">
              Event Attendance
            </p>

            <h1 className="font-serif text-3xl font-bold text-[#173B3A] sm:text-4xl">
              Mark Your Attendance
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#596563]">
              Enter the registration ID you received after registering for
              this event.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5EAE6] bg-white p-6 shadow-sm sm:p-8">
            {!result && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="registrationCode"
                    className="mb-2 block text-sm font-semibold text-[#263735]"
                  >
                    Registration ID
                  </label>

                  <input
                    id="registrationCode"
                    type="text"
                    value={registrationCode}
                    onChange={(e) =>
                      setRegistrationCode(e.target.value.toUpperCase())
                    }
                    placeholder="IYC-2026-MUN-5837"
                    autoComplete="off"
                    required
                    maxLength={40}
                    className="w-full rounded-xl border border-[#DCE4DF] bg-[#FAFCFA] px-4 py-3.5 text-sm font-semibold tracking-wide text-[#173B3A] outline-none transition placeholder:font-normal placeholder:text-[#A0AAA5] focus:border-[#008F8C] focus:ring-4 focus:ring-[#008F8C]/10"
                  />

                  <p className="mt-2 text-xs text-[#7A8580]">
                    Enter the complete ID, including IYC and the event code.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !registrationCode.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#008F8C] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#007875] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      Mark Me Present
                    </>
                  )}
                </button>
              </form>
            )}

            {result?.success && (
              <div className="py-4 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E3F5EB] text-[#16834A]">
                  <CheckCircle2 size={36} />
                </div>

                <h2 className="text-2xl font-bold text-[#173B3A]">
                  {result.already_marked
                    ? 'Already Recorded!'
                    : 'Attendance Marked!'}
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#596563]">
                  {result.message}
                </p>

                <div className="mt-6 rounded-xl bg-[#F0F7F4] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#596563]">
                    Attendance Status
                  </p>
                  <p className="mt-1 text-xl font-bold capitalize text-[#16834A]">
                    {result.status || 'Present'}
                  </p>
                  {result.session_name && (
                    <p className="mt-1 text-sm text-[#596563]">
                      {result.session_name}
                    </p>
                  )}
                </div>

                <p className="mt-6 text-xs text-[#7A8580]">
                  You can safely close this page now.
                </p>
              </div>
            )}

            {result && !result.success && (
              <div className="py-3 text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0E8] text-[#D65A26]">
                  <AlertCircle size={30} />
                </div>

                <h2 className="text-xl font-bold text-[#173B3A]">
                  Unable to Mark Attendance
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#596563]">
                  {result.error}
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-6 w-full rounded-xl bg-[#008F8C] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#007875]"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#7A8580]">
            <Flame size={14} className="text-[#F07800]" />
            Ignite Youth Community
          </div>
        </div>
      </main>
    </div>
  )
}