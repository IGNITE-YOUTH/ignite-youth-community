
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'

const navigation = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Projects', path: '/projects' },
  { label: 'Wings', path: '/wings' },
  { label: 'Events', path: '/events' },
  { label: 'Contact', path: '/contact' },
]

function Header() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="fixed inset-x-0 top-0 z-[100] border-b border-[#173B3A]/10 bg-[#F7F8F5]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">

        <Link
          to="/"
          className="group flex items-center gap-3"
          onClick={() => setMobileMenuOpen(false)}
        >
          <img
            src="/images/iyc-logo.webp"
            alt="IYC Logo"
            className="h-12 w-12 object-contain transition duration-300 group-hover:scale-105"
          />

          <div>
            <p className="font-semibold tracking-tight text-[#173B3A]">
              Ignite Youth Community
            </p>
            <p className="mt-0.5 text-[9px] font-bold tracking-[2px] text-[#008F8C]">
              LEARN • LEAD • INNOVATE • SERVE
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
          {navigation.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`relative transition ${
                isActive(item.path)
                  ? 'text-[#008F8C]'
                  : 'text-[#596563] hover:text-[#008F8C]'
              }`}
            >
              {item.label}

              {isActive(item.path) && (
                <span className="absolute -bottom-2 left-0 h-[2px] w-full rounded-full bg-[#008F8C]" />
              )}
            </Link>
          ))}

          <Link
            to="/membership"
            className="group inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-white shadow-md shadow-[#008F8C]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#173B3A]"
          >
            Join IYC
            <ArrowRight size={15} className="transition group-hover:translate-x-1" />
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#173B3A]/10 text-[#173B3A] md:hidden"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav className="border-t border-[#173B3A]/10 bg-[#F7F8F5] px-6 py-5 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold ${
                  isActive(item.path)
                    ? 'text-[#008F8C]'
                    : 'text-[#596563]'
                }`}
              >
                {item.label}
              </Link>
            ))}

            <Link
              to="/membership"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white"
            >
              Join IYC
              <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header
