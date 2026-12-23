
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  Flame,
  ShieldCheck,
} from 'lucide-react'

const isAdminApp = import.meta.env.VITE_ADMIN_APP === 'true'

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      alert(error.message)
      return
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle()

    if (adminError || !admin) {
      await supabase.auth.signOut()
      alert('You are not authorised to access the IYC Admin Portal.')
      return
    }

    navigate('/admin/dashboard')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F8F5] px-5 py-12">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#008F8C]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#F0A000]/10 blur-[100px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          {isAdminApp ? (
            <div className="inline-flex items-center justify-center">
              <img
                src="/images/iyc-logo.webp"
                alt="IYC Logo"
                className="h-20 w-20 object-contain"
              />
            </div>
          ) : (
            <a href="/" className="inline-flex items-center justify-center">
              <img
                src="/images/iyc-logo.webp"
                alt="IYC Logo"
                className="h-20 w-20 object-contain"
              />
            </a>
          )}

          <p className="mt-4 text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
            Ignite Youth Community
          </p>

          <h1 className="mt-3 text-4xl tracking-tight text-[#173B3A]">
            Admin Portal
          </h1>

          <p className="mt-3 text-sm text-[#596563]">
            Secure access to the IYC management dashboard.
          </p>
        </div>

        <div className="rounded-[2rem] border border-white bg-white p-7 shadow-[0_25px_70px_rgba(23,59,58,0.10)] sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C]">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h2 className="font-semibold text-[#173B3A]">
                Administrator Sign In
              </h2>
              <p className="mt-1 text-xs text-[#8A9691]">
                Authorised personnel only
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-bold text-[#173B3A]">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 transition focus-within:border-[#008F8C]">
                <Mail size={17} className="text-[#008F8C]" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full bg-transparent py-4 text-sm text-[#173B3A] outline-none placeholder:text-[#AAB4B0]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#173B3A]">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 transition focus-within:border-[#008F8C]">
                <LockKeyhole size={17} className="text-[#008F8C]" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-4 text-sm text-[#173B3A] outline-none placeholder:text-[#AAB4B0]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#8A9691] hover:text-[#008F8C]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#008F8C] py-4 text-sm font-bold text-white shadow-lg shadow-[#008F8C]/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#173B3A]"
            >
              Sign In
              <ArrowRight size={17} className="transition group-hover:translate-x-1" />
            </button>
          </form>

          <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#173B3A]/10 pt-6">
            <LockKeyhole size={13} className="text-[#008F8C]" />
            <p className="text-[10px] text-[#8A9691]">
              Protected administrator access
            </p>
          </div>
        </div>

        {!isAdminApp && (
          <a
            href="/"
            className="mt-7 flex items-center justify-center gap-2 text-xs font-semibold text-[#596563] transition hover:text-[#008F8C]"
          >
            <Flame size={14} />
            Back to Ignite Youth Community
          </a>
        )}
      </div>
    </div>
  )
}

export default AdminLogin
