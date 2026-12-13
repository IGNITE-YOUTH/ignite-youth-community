
import { motion } from 'framer-motion'
import Header from '../components/Header'
import Footer from '../components/Footer'
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Flame,
  Sparkles,
} from 'lucide-react'

import {
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaLinkedin,
  FaXTwitter,
} from 'react-icons/fa6'

const email = 'igniteyouthcommunitysf@gmail.com'
const whatsappNumber = '919003414509'

const socialLinks = [
  {
    name: 'Instagram',
    handle: '@igniteyouthcommunity',
    url: 'https://www.instagram.com/igniteyouthcommunity/',
    icon: FaInstagram,
    iconColor: 'text-[#E4405F]',
    color: 'hover:bg-pink-50',
  },
  {
    name: 'X',
    handle: '@igniteyouth2026',
    url: 'https://x.com/igniteyouth2026',
    icon: FaXTwitter,
    iconColor: 'text-black',
    color: 'hover:bg-gray-100',
  },
  {
    name: 'YouTube',
    handle: 'Ignite Youth Community',
    url: 'https://www.youtube.com/@igniteyouthcommunity-2026',
    icon: FaYoutube,
    iconColor: 'text-[#FF0000]',
    color: 'hover:bg-red-50',
  },
  {
    name: 'Facebook',
    handle: 'Ignite Youth Community',
    url: 'https://www.facebook.com/profile.php?id=61596684294980',
    icon: FaFacebook,
    iconColor: 'text-[#1877F2]',
    color: 'hover:bg-blue-50',
  },
  {
    name: 'LinkedIn',
    handle: 'Ignite Youth Community',
    url: 'https://www.linkedin.com/in/ignite-youth-community-ab369244b/',
    icon: FaLinkedin,
    iconColor: 'text-[#0A66C2]',
    color: 'hover:bg-sky-50',
  },
]

const Contact = () => {
  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <Header />


      <main>
        {/* Hero */}
        <section className="relative overflow-hidden px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#008F8C]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#F0A000]/10 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="relative mx-auto max-w-5xl text-center"
          >
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#008F8C]/20 bg-white/70 px-5 py-2 text-sm font-semibold text-[#008F8C] shadow-sm">
              <Sparkles size={16} />
              We'd Love to Hear From You
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight text-[#173B3A] sm:text-6xl lg:text-7xl">
              Let's Start a
              <span className="block text-[#008F8C]">Conversation.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-[#596563] sm:text-xl">
              Have an idea, a question, or simply want to be part of something
              meaningful? We'd love to connect with you.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm font-medium text-[#596563]">
              <span className="rounded-full bg-white px-5 py-2.5 shadow-sm">
                Connect
              </span>
              <span className="text-[#F0A000]">✦</span>
              <span className="rounded-full bg-white px-5 py-2.5 shadow-sm">
                Collaborate
              </span>
              <span className="text-[#F0A000]">✦</span>
              <span className="rounded-full bg-white px-5 py-2.5 shadow-sm">
                Create Impact
              </span>
            </div>
          </motion.div>
        </section>

        {/* Contact options */}
        <section className="px-6 pb-24 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-12 text-center"
            >
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#008F8C]">
                Reach Out
              </p>
              <h2 className="text-3xl font-bold text-[#173B3A] sm:text-4xl">
                Choose How to Connect
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#596563]">
                Whether it's a question, collaboration opportunity, or a new
                initiative, we're just a message away.
              </p>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Email card */}
              <motion.a
                href={`mailto:${email}`}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="group rounded-3xl border border-[#173B3A]/5 bg-white p-8 shadow-[0_10px_40px_rgba(23,59,58,0.04)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(23,59,58,0.09)] sm:p-10"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#008F8C]/10 text-[#008F8C] transition group-hover:bg-[#008F8C] group-hover:text-white">
                    <Mail size={29} />
                  </div>
                  <ArrowUpRight
                    className="text-[#AAB5B2] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#008F8C]"
                    size={24}
                  />
                </div>

                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#008F8C]">
                  Email Us
                </p>
                <h3 className="text-2xl font-bold text-[#173B3A]">
                  Drop Us a Line
                </h3>
                <p className="mt-3 break-all text-[#596563]">{email}</p>

                <div className="mt-8 inline-flex items-center gap-2 font-semibold text-[#008F8C]">
                  Send an Email <ArrowRight size={17} />
                </div>
              </motion.a>

              {/* WhatsApp card */}
              <motion.a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="group rounded-3xl border border-[#173B3A]/5 bg-white p-8 shadow-[0_10px_40px_rgba(23,59,58,0.04)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(23,59,58,0.09)] sm:p-10"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#25D366]/10 text-[#20B85A] transition group-hover:bg-[#20B85A] group-hover:text-white">
                    <MessageCircle size={29} />
                  </div>
                  <ArrowUpRight
                    className="text-[#AAB5B2] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#20B85A]"
                    size={24}
                  />
                </div>

                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#20B85A]">
                  WhatsApp
                </p>
                <h3 className="text-2xl font-bold text-[#173B3A]">
                  Let's Chat
                </h3>
                <p className="mt-3 text-[#596563]">+91 90034 14509</p>

                <div className="mt-8 inline-flex items-center gap-2 font-semibold text-[#20B85A]">
                  Message Us <ArrowRight size={17} />
                </div>
              </motion.a>
            </div>
          </div>
        </section>

        {/* Social media */}
        <section className="bg-white px-6 py-24 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-14 text-center"
            >
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0A000]/10 text-[#F0A000]">
                <Flame size={27} />
              </div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#008F8C]">
                Stay Connected
              </p>
              <h2 className="text-3xl font-bold text-[#173B3A] sm:text-4xl">
                Find Us on Social Media
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#596563]">
                Follow our journey, discover our initiatives, and stay updated
                on everything happening at Ignite Youth Community.
              </p>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {socialLinks.map((social, index) => {
                const Icon = social.icon

                return (
                  <motion.a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className={`group flex items-center gap-4 rounded-2xl border border-[#173B3A]/5 bg-[#F7F8F5] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${social.color}`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                      <Icon size={25} className={social.iconColor} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-[#173B3A]">
                        {social.name}
                      </h3>
                      <p className="mt-1 truncate text-sm text-[#596563]">
                        {social.handle}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="shrink-0 text-[#AAB5B2] transition group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </motion.a>
                )
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="relative overflow-hidden px-6 py-24 lg:px-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#008F8C]/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl rounded-[2rem] bg-[#173B3A] px-7 py-16 text-center text-white shadow-xl sm:px-14 sm:py-20">
            <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#F0A000]">
              <Flame size={29} />
            </div>

            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#F0A000]">
              The Next Step Starts Here
            </p>

            <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
              Great Things Begin
              <span className="block text-[#52C5BD]">With a Conversation.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-white/70">
              Let's exchange ideas, explore possibilities, and work together
              to create meaningful change.
            </p>

            <a
              href={`mailto:${email}`}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#F0A000] px-7 py-4 font-bold text-[#173B3A] transition hover:bg-white"
            >
              Get in Touch <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Contact