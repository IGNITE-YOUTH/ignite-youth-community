
import { Link } from 'react-router-dom'
import {
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaLinkedin,
  FaXTwitter,
} from 'react-icons/fa6'

const socialLinks = [
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/igniteyouthcommunity/',
    icon: FaInstagram,
    color: 'text-[#E4405F]',
  },
  {
    name: 'X',
    url: 'https://x.com/igniteyouth2026',
    icon: FaXTwitter,
    color: 'text-black',
  },
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/@igniteyouthcommunity-2026',
    icon: FaYoutube,
    color: 'text-[#FF0000]',
  },
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=61596684294980',
    icon: FaFacebook,
    color: 'text-[#1877F2]',
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/ignite-youth-community-ab369244b/',
    icon: FaLinkedin,
    color: 'text-[#0A66C2]',
  },
]

const navigationLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Events', path: '/events' },
  { name: 'Wings', path: '/wings' },
  { name: 'Join IYC', path: '/membership' },
  { name: 'Contact', path: '/contact' },
]

export default function Footer() {
  return (
    <footer className="border-t border-[#173B3A]/10 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div className="flex flex-col items-start">
            <Link to="/" className="inline-block">
              <img
                src="/images/iyc-logo.webp"
                alt="Ignite Youth Community"
                className="h-16 w-auto object-contain"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#596563]">
              Empowering young minds to learn, lead, innovate, and create
              meaningful impact in society.
            </p>

            <p className="mt-4 text-xs font-medium text-[#87918E]">
              A unit of SRESHTA Foundation.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[0.15em] text-[#173B3A]">
              Explore IYC
            </h3>

            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              {navigationLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="w-fit text-sm text-[#596563] transition hover:text-[#008F8C]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="mb-6 text-sm font-bold uppercase tracking-[0.15em] text-[#173B3A]">
              Connect With Us
            </h3>

            <p className="mb-5 text-sm leading-relaxed text-[#596563]">
              Follow our journey and stay connected with the IYC community.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon

                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    title={social.name}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#173B3A]/10 bg-[#F7F8F5] transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <Icon size={20} className={social.color} />
                  </a>
                )
              })}
            </div>

            <div className="mt-6 space-y-2 text-sm text-[#596563]">
              <a
                href="mailto:igniteyouthcommunitysf@gmail.com"
                className="block transition hover:text-[#008F8C]"
              >
                igniteyouthcommunitysf@gmail.com
              </a>

              <a
                href="https://wa.me/919003414509"
                target="_blank"
                rel="noopener noreferrer"
                className="block transition hover:text-[#008F8C]"
              >
                +91 90034 14509
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#173B3A]/10 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#87918E]">
            © {new Date().getFullYear()} Ignite Youth Community. All rights reserved.
          </p>

          <p className="text-xs font-medium text-[#596563]">
            Learn. Lead. Innovate. Ignite.
          </p>
        </div>
      </div>
    </footer>
  )
}
