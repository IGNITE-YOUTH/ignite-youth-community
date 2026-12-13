
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import Header from '../components/Header'

const wings = [
  'Ideation Wing',
  'Skill Development Wing',
  'MUN Wing',
  'Literary Wing',
  'Legal Wing',
  'IT Wing',
  'Innovation Wing',
  'Documentation Wing',
  'Fine Arts Wing',
  'Commerce Wing',
  'Humanities Wing',
  'Environmental Wellness Wing',
  'Fitness Wing',
  'Events Wing',
  'Social Media Wing',
  'Research Panel',
  'Neurocube Initiative',
]

const inputClass =
  'mt-2 w-full rounded-xl border border-[#DCE5E1] bg-white px-4 py-3 text-sm text-[#263735] outline-none transition placeholder:text-[#9AA8A3] focus:border-[#008F8C] focus:ring-2 focus:ring-[#008F8C]/10'

const labelClass =
  'block text-sm font-semibold text-[#263735]'

const whatsappLink =
  'https://chat.whatsapp.com/HQ3xn6PAFSJ8iiDYtotxVa?s=sh&p=a&iam=2'

export default function Membership() {
  const [isReferred, setIsReferred] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const form = event.currentTarget
    const formData = new FormData(form)

    const application = {
      full_name: String(formData.get('full_name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      date_of_birth: String(formData.get('date_of_birth') || ''),
      phone: String(formData.get('phone') || '').trim(),
      study_year: String(formData.get('study_year') || '').trim(),
      state: String(formData.get('state') || '').trim(),
      institution_name: String(formData.get('institution_name') || '').trim(),
      preferred_wing: String(formData.get('preferred_wing') || ''),
      how_introduced: String(formData.get('how_introduced') || '').trim(),
      referred_by_name: isReferred
        ? String(formData.get('referred_by_name') || '').trim()
        : null,
      referred_by_phone: isReferred
        ? String(formData.get('referred_by_phone') || '').trim()
        : null,
    }

    if (
      isReferred &&
      (!application.referred_by_name || !application.referred_by_phone)
    ) {
      setError('Please enter the referring member’s name and phone number.')
      setIsSubmitting(false)
      return
    }

    try {
      const { error: submissionError } = await supabase
        .from('membership_applications')
        .insert([application])

      if (submissionError) {
        throw submissionError
      }

      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('Membership application error:', err)
      setError(
        'We could not submit your application. Please check your connection and try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F7F8F5] px-5 py-12">
        <div className="mx-auto flex min-h-[80vh] max-w-2xl items-center justify-center">
          <div className="w-full rounded-3xl border border-[#E3EAE6] bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E5F3EF]">
              <CheckCircle2 size={42} className="text-[#008F8C]" />
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
              Application submitted
            </p>

            <h1 className="mt-4 text-3xl font-normal text-[#173B3A] sm:text-4xl">
              Thank you for applying to IYC!
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#596563]">
              Your membership application has been received successfully.
              We appreciate your interest in becoming part of Ignite Youth
              Community.
            </p>

            <div className="mt-8 rounded-2xl bg-[#F1F7F4] p-5">
              <MessageCircle
                size={30}
                className="mx-auto text-[#16A34A]"
              />
              <h2 className="mt-3 text-lg font-semibold text-[#173B3A]">
                Take the next step!
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#596563]">
                Join our WhatsApp group to stay connected with the IYC
                community and receive important updates.
              </p>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#12843D] sm:w-auto"
              >
                <MessageCircle size={18} />
                Join IYC WhatsApp Group
              </a>
            </div>

            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#008F8C] transition hover:text-[#173B3A]"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5]">
      <Header />

      <main className="mx-auto max-w-5xl px-5 pb-12 pt-[100px] sm:px-8 sm:pb-16">
        <section className="mb-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F3EF]">
            <GraduationCap size={29} className="text-[#008F8C]" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
            Become a part of IYC
          </p>

          <h1 className="mt-3 text-4xl font-normal leading-tight text-[#173B3A] sm:text-5xl">
            Your journey starts here.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#596563] sm:text-base">
            Join a community of young minds who learn, lead, innovate and
            serve. Tell us a little about yourself by completing the
            membership application below.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#596563]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2">
              <Sparkles size={14} className="text-[#F0A000]" />
              One preferred wing
            </span>
            <span className="rounded-full bg-white px-4 py-2">
              Application review required
            </span>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-[#E1E9E4] bg-white shadow-sm"
        >
          <div className="bg-[#173B3A] px-6 py-7 text-white sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#F0A000]">
              Membership application
            </p>
            <h2 className="mt-2 text-2xl font-normal sm:text-3xl">
              Tell us about yourself
            </h2>
            <p className="mt-2 text-sm text-[#D5E2DD]">
              Fields marked with * are required.
            </p>
          </div>

          <div className="space-y-10 p-6 sm:p-10">
            <section>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#173B3A]">
                  01. Personal details
                </h3>
                <p className="mt-1 text-sm text-[#7A8983]">
                  Basic information to help us get to know you.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="full_name">
                    Full Name *
                  </label>
                  <input
                    className={inputClass}
                    id="full_name"
                    name="full_name"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="email">
                    Email ID *
                  </label>
                  <input
                    className={inputClass}
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="phone">
                    Phone Number *
                  </label>
                  <input
                    className={inputClass}
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="date_of_birth">
                    Date of Birth *
                  </label>
                  <input
                    className={inputClass}
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="study_year">
                    Class / Year of Study *
                  </label>
                  <input
                    className={inputClass}
                    id="study_year"
                    name="study_year"
                    type="text"
                    placeholder="e.g. Class 12 / First Year"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="state">
                    State *
                  </label>
                  <input
                    className={inputClass}
                    id="state"
                    name="state"
                    type="text"
                    placeholder="Enter your state"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="institution_name">
                    School / College Name *
                  </label>
                  <input
                    className={inputClass}
                    id="institution_name"
                    name="institution_name"
                    type="text"
                    placeholder="Enter your institution name"
                    required
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-[#E9EEEA]" />

            <section>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#173B3A]">
                  02. Choose your wing
                </h3>
                <p className="mt-1 text-sm text-[#7A8983]">
                  Select the one wing you are most interested in joining.
                </p>
              </div>

              <label className={labelClass} htmlFor="preferred_wing">
                Preferred Wing *
              </label>
              <select
                className={inputClass}
                id="preferred_wing"
                name="preferred_wing"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select one wing
                </option>
                {wings.map((wing) => (
                  <option key={wing} value={wing}>
                    {wing}
                  </option>
                ))}
              </select>
            </section>

            <div className="border-t border-[#E9EEEA]" />

            <section>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#173B3A]">
                  03. How did you hear about us?
                </h3>
                <p className="mt-1 text-sm text-[#7A8983]">
                  We'd love to know how you discovered IYC.
                </p>
              </div>

              <label className={labelClass} htmlFor="how_introduced">
                How did you get introduced to IYC? *
              </label>
              <textarea
                className={`${inputClass} min-h-28 resize-y`}
                id="how_introduced"
                name="how_introduced"
                placeholder="Tell us how you came to know about IYC..."
                rows={4}
                required
              />

              <div className="mt-6 rounded-2xl bg-[#F7F8F5] p-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isReferred}
                    onChange={(event) => setIsReferred(event.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#008F8C]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#263735]">
                      I was referred by an existing IYC member.
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#7A8983]">
                      Tick this if a current member introduced or referred you.
                    </span>
                  </span>
                </label>

                {isReferred && (
                  <div className="mt-5 grid gap-5 border-t border-[#E1E9E4] pt-5 sm:grid-cols-2">
                    <div>
                      <label
                        className={labelClass}
                        htmlFor="referred_by_name"
                      >
                        Member's Name *
                      </label>
                      <input
                        className={inputClass}
                        id="referred_by_name"
                        name="referred_by_name"
                        type="text"
                        placeholder="Name of referring member"
                        required
                      />
                    </div>

                    <div>
                      <label
                        className={labelClass}
                        htmlFor="referred_by_phone"
                      >
                        Member's Phone Number *
                      </label>
                      <input
                        className={inputClass}
                        id="referred_by_phone"
                        name="referred_by_phone"
                        type="tel"
                        placeholder="Referring member's phone"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="border-t border-[#E9EEEA]" />

            <div className="text-center">
              <p className="mb-5 text-xs leading-6 text-[#7A8983]">
                Please review your details before submitting your
                application. Your information will be used by IYC for
                membership-related communication and application review.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008F8C] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#007B78] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  'Submitting application...'
                ) : (
                  <>
                    <Send size={17} />
                    Submit Membership Application
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </main>

      <footer className="border-t border-[#E5EBE7] bg-white px-5 py-7 text-center">
        <p className="text-xs font-semibold tracking-wide text-[#173B3A]">
          IGNITE YOUTH COMMUNITY
        </p>
        <p className="mt-2 text-xs text-[#7A8983]">
          Learn • Lead • Innovate • Serve.
        </p>
      </footer>
    </div>
  )
}
