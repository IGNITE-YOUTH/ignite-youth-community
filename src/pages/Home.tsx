
import {
  ArrowRight,
  Menu,
  X,
  Users,
  Lightbulb,
  GraduationCap,
  HeartHandshake,
  Globe2,
  Target,
  Sparkles,
  Camera,
  Video,
  Mail,
} from 'lucide-react'
import { useState } from 'react'

const focusAreas = [
  {
    icon: GraduationCap,
    title: 'Learn',
    number: '01',
    description: 'Discover knowledge, develop skills and embrace lifelong learning.',
    color: '#008F8C',
    background: '#E5F4F2',
  },
  {
    icon: Users,
    title: 'Lead',
    number: '02',
    description: 'Build confidence, leadership qualities and teamwork.',
    color: '#B87900',
    background: '#FFF4D9',
  },
  {
    icon: Lightbulb,
    title: 'Innovate',
    number: '03',
    description: 'Turn creative ideas into meaningful solutions.',
    color: '#F07800',
    background: '#FFF0E5',
  },
  {
    icon: HeartHandshake,
    title: 'Serve',
    number: '04',
    description: 'Make a positive difference through community service.',
    color: '#E84020',
    background: '#FCEBE7',
  },
]

const navigation = [
  ['Home', './home'],
  ['About', './about'],
  ['Initiatives', './initiatives'],
  ['Projects', './projects'],
  ['Events', './events'],
  ['Contact', './contact'],
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mousePosition, setMousePosition] = useState({
    x: -1000,
    y: -1000,
  })

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#263735]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#173B3A]/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">

          <a href="#home" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="Ignite Youth Community"
              className="h-14 w-auto object-contain"
            />

            <div>
              <p className="text-lg font-black leading-tight tracking-tight text-[#173B3A]">
                IGNITE <span className="text-[#008F8C]">YOUTH</span>
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[3px] text-[#596563]">
                COMMUNITY
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            {navigation.map(([name, link]) => (
              <a
                key={name}
                href={link}
                className="text-sm font-semibold text-[#596563] transition-colors duration-200 hover:text-[#008F8C]"
              >
                {name}
              </a>
            ))}
          </nav>

          <a
            href="#contact"
            className="hidden items-center rounded-full bg-[#008F8C] px-6 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#007B78] hover:shadow-lg lg:inline-flex"
          >
            Join IYC <ArrowRight size={16} className="ml-2" />
          </a>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl p-2 text-[#173B3A] transition hover:bg-[#E5F4F2] lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#173B3A]/10 bg-white px-6 py-5 shadow-lg lg:hidden">
            {navigation.map(([name, link]) => (
              <a
                key={name}
                href={link}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-slate-100 py-3 font-semibold text-[#173B3A] transition hover:text-[#008F8C]"
              >
                {name}
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-5 flex items-center justify-center rounded-full bg-[#008F8C] px-5 py-3 font-bold text-white"
            >
              Join IYC <ArrowRight size={17} className="ml-2" />
            </a>
          </nav>
        )}
      </header>

      <main>

        {/* HERO */}
        <section
          id="home"
          onMouseMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect()

            setMousePosition({
              x: event.clientX - bounds.left,
              y: event.clientY - bounds.top,
            })
          }}
          onMouseLeave={() =>
            setMousePosition({ x: -1000, y: -1000 })
          }
          className="relative isolate overflow-hidden bg-[#F7F8F5]"
        >

          {/* Mouse spotlight */}
          <div
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              background: `radial-gradient(500px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(0,143,140,0.10), transparent 75%)`,
            }}
          />

          {/* Decorative background circles - no column colour difference */}
          <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full border border-[#F0A000]/15" />

          <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full border border-[#008F8C]/10" />

          {/* Bottom brand accent */}
          <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#008F8C] via-[#F0A000] to-[#E84020]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-[1.15fr_0.85fr] md:gap-8 md:py-24 lg:px-8 lg:py-28">

            {/* LEFT COLUMN: HERO TEXT */}
            <div className="relative z-10">

              <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#008F8C]/15 bg-white/80 px-4 py-2.5 shadow-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F07800]" />

                <span className="text-[11px] font-bold uppercase tracking-[2px] text-[#008F8C]">
                  A Unit of Sreshta Foundation
                </span>
              </div>

              <h1 className="max-w-2xl font-normal text-4xl leading-[1.12] tracking-[-0.5px] text-[#173B3A] sm:text-5xl lg:text-[4.25rem]">
                Ignite Your
                <span className="block text-[#008F8C]">
                  Potential.
                </span>
                Inspire
                <span className="block text-[#F07800]">
                  Change.
                </span>
              </h1>

              <div className="mt-7 h-1 w-20 rounded-full bg-gradient-to-r from-[#008F8C] to-[#F0A000]" />

              <p className="mt-7 max-w-xl text-base leading-8 text-[#596563] sm:text-lg">
                Empowering young minds to learn, lead, innovate and serve.
                Together, let's build a brighter tomorrow.
              </p>

              {/* Action buttons */}
              <div className="mt-9 flex flex-col gap-4 sm:flex-row">

                <a
                  href="#about"
                  className="inline-flex items-center justify-center rounded-full bg-[#008F8C] px-8 py-4 font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#007B78] hover:shadow-xl"
                >
                  Discover IYC
                  <ArrowRight size={18} className="ml-2" />
                </a>

                <a
                  href="#initiatives"
                  className="inline-flex items-center justify-center rounded-full border border-[#173B3A]/20 bg-white px-8 py-4 font-semibold text-[#173B3A] transition-all duration-300 hover:-translate-y-1 hover:border-[#F07800] hover:text-[#F07800]"
                >
                  Explore Initiatives
                </a>

              </div>

              {/* Tagline */}
              <div className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-bold tracking-[2px] text-[#173B3A] sm:text-xs">
                <span>LEARN</span>
                <span className="text-[#008F8C]">•</span>
                <span>LEAD</span>
                <span className="text-[#F0A000]">•</span>
                <span>INNOVATE</span>
                <span className="text-[#F07800]">•</span>
                <span>SERVE</span>
              </div>
            </div>

            {/* RIGHT COLUMN: LOGO VISUAL */}
            <div className="relative flex min-h-[340px] items-center justify-center md:min-h-[490px]">

              {/* Outer circle */}
              <div className="absolute h-[290px] w-[290px] rounded-full border border-[#008F8C]/20 sm:h-[370px] sm:w-[370px] lg:h-[430px] lg:w-[430px]" />

              {/* Inner circle */}
              <div className="absolute h-[245px] w-[245px] rounded-full border border-dashed border-[#F0A000]/40 sm:h-[315px] sm:w-[315px] lg:h-[365px] lg:w-[365px]" />

              {/* Logo */}
              <div className="relative z-10 flex h-[235px] w-[235px] items-center justify-center rounded-full bg-white p-5 shadow-[0_25px_80px_rgba(23,59,58,0.12)] transition-transform duration-500 hover:scale-105 sm:h-[300px] sm:w-[300px] sm:p-7 lg:h-[340px] lg:w-[340px]">
                <img
                  src="/images/iyc-logo.webp"
                  alt="Ignite Youth Community Logo"
                  className="h-full w-full object-contain"
                />
              </div>

              {/* Belief card */}
              <div className="absolute bottom-2 left-0 z-20 rounded-2xl border border-[#173B3A]/10 bg-white px-4 py-3 shadow-lg sm:bottom-8 sm:left-[-5px]">
                <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#008F8C]">
                  Our Belief
                </p>

                <p className="mt-1 font-semibold text-[#173B3A]">
                  Youth. Purpose. Impact.
                </p>
              </div>

              {/* Think Beyond card */}
              <div className="absolute right-0 top-2 z-20 rounded-2xl border border-[#F0A000]/25 bg-white px-4 py-3 shadow-lg sm:right-[-5px] sm:top-12">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} className="text-[#F07800]" />

                  <p className="font-semibold text-[#173B3A]">
                    Think Beyond.
                  </p>
                </div>
              </div>

              {/* Decorative accents */}
              <div className="absolute right-8 bottom-12 h-5 w-5 rounded-full bg-[#F0A000]/80 blur-[1px]" />

              <div className="absolute left-10 top-12 h-3 w-3 rounded-full bg-[#E84020]/70" />

            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section
          id="about"
          className="scroll-mt-24 bg-white px-6 py-20 md:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-[1.05fr_0.95fr] lg:gap-20">

            {/* About content */}
            <div>
              <p className="mb-5 text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
                Who We Are
              </p>

              <h2 className="max-w-xl font-normal text-4xl leading-[1.15] tracking-tight text-[#173B3A] md:text-5xl">
                A Community That
                <span className="block text-[#008F8C]">
                  Ignites Possibilities.
                </span>
              </h2>

              <div className="mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-[#008F8C] to-[#F0A000]" />

              <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#596563]">
                Ignite Youth Community is a youth-driven initiative of
                Sreshta Foundation, committed to empowering young people
                through leadership, learning, innovation and service.
              </p>

              <p className="mt-4 max-w-xl text-[15px] leading-8 text-[#596563]">
                We believe that every young person has the potential to
                become a responsible leader and a positive force for change.
              </p>

              <a
                href="#initiatives"
                className="mt-7 inline-flex items-center font-semibold text-[#008F8C] transition-all duration-300 hover:text-[#F07800]"
              >
                Explore what we do
                <ArrowRight size={18} className="ml-2" />
              </a>
            </div>

            {/* Mission and Vision */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 sm:gap-5">

                {/* Mission */}
                <div className="group rounded-3xl border border-[#008F8C]/10 bg-[#E5F4F2] p-5 transition-all duration-300 hover:-translate-y-2 hover:shadow-lg sm:p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white">
                    <Target size={25} className="text-[#008F8C]" />
                  </div>

                  <h3 className="mt-7 font-normal text-2xl text-[#173B3A]">
                    Our Mission
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#596563]">
                    Empower youth to create meaningful change.
                  </p>

                  <div className="mt-6 h-1 w-9 rounded-full bg-[#008F8C] transition-all duration-300 group-hover:w-16" />
                </div>

                {/* Vision */}
                <div className="group mt-10 rounded-3xl border border-[#F0A000]/15 bg-[#FFF4D9] p-5 transition-all duration-300 hover:-translate-y-2 hover:shadow-lg sm:mt-14 sm:p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white">
                    <Globe2 size={25} className="text-[#B87900]" />
                  </div>

                  <h3 className="mt-7 font-normal text-2xl text-[#173B3A]">
                    Our Vision
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#596563]">
                    Build a generation of responsible changemakers.
                  </p>

                  <div className="mt-6 h-1 w-9 rounded-full bg-[#F0A000] transition-all duration-300 group-hover:w-16" />
                </div>

              </div>

              <div className="pointer-events-none absolute -bottom-5 -left-5 -z-10 h-24 w-24 rounded-full bg-[#E5F4F2]" />
            </div>
          </div>
        </section>

        
        {/* FOUR PILLARS */}
        <section
          id="initiatives"
          className="scroll-mt-24 bg-[#F7F8F5] px-6 py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl">

            {/* Section heading */}
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
                Our Foundation
              </p>

              <h2 className="mt-4 font-normal text-4xl leading-tight text-[#173B3A] md:text-5xl">
                Four Pillars.
                <span className="block text-[#008F8C]">
                  One Purpose.
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-8 text-[#596563]">
                Four guiding values that empower young people to discover
                their potential, develop leadership and create meaningful change.
              </p>
            </div>

            {/* Pillar cards */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {focusAreas.map((area) => {
                const Icon = area.icon

                return (
                  <div
                    key={area.title}
                    className="group relative flex min-h-[290px] flex-col overflow-hidden rounded-3xl border border-[#173B3A]/5 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl md:p-8"
                  >
                    {/* Number */}
                    <span className="absolute right-7 top-7 text-sm font-semibold tracking-widest text-[#C5D0CB]">
                      {area.number}
                    </span>

                    {/* Icon */}
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: area.background,
                        color: area.color,
                      }}
                    >
                      <Icon size={27} strokeWidth={1.8} />
                    </div>

                    {/* Content */}
                    <h3 className="mt-8 font-normal text-3xl text-[#173B3A]">
                      {area.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#596563]">
                      {area.description}
                    </p>

                    {/* Bottom accent */}
                    <div
                      className="mt-auto pt-7"
                    >
                      <div
                        className="h-1 w-10 rounded-full transition-all duration-500 group-hover:w-full"
                        style={{ backgroundColor: area.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Closing statement */}
            <p className="mt-12 text-center font-normal text-lg text-[#173B3A]">
              Learn with curiosity. Lead with courage. Innovate with purpose.
              <span className="text-[#008F8C]"> Serve with compassion.</span>
            </p>

          </div>
        </section>


        
        {/* PROJECTS & INITIATIVES */}
        <section
          id="projects"
          className="scroll-mt-24 bg-white px-6 py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl">

            {/* Heading */}
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[3px] text-[#F07800]">
                  Turning Ideas Into Action
                </p>

                <h2 className="mt-4 font-normal text-4xl leading-tight text-[#173B3A] md:text-5xl">
                  Projects &
                  <span className="text-[#008F8C]"> Initiatives.</span>
                </h2>

                <p className="mt-5 max-w-xl text-[15px] leading-8 text-[#596563]">
                  Creating opportunities for young minds to learn, collaborate,
                  lead and contribute towards a better tomorrow.
                </p>
              </div>

              <a
                href="#events"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#008F8C] transition hover:gap-4"
              >
                Explore our activities
                <ArrowRight size={18} />
              </a>
            </div>

            {/* Project cards */}
            <div className="grid gap-6 md:grid-cols-3">

              {/* Learning */}
              <div className="group overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-[#F7F8F5] transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#DDF0EC]">
                  <div className="absolute h-44 w-44 rounded-full border border-[#008F8C]/20 transition-transform duration-500 group-hover:scale-125" />
                  <div className="absolute h-32 w-32 rounded-full border border-[#008F8C]/30" />
                  <GraduationCap
                    size={76}
                    strokeWidth={1.2}
                    className="relative text-[#008F8C] transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="absolute left-6 top-6 text-xs font-bold tracking-[2px] text-[#008F8C]">
                    01 / LEARN
                  </span>
                </div>

                <div className="p-7">
                  <h3 className="font-normal text-2xl text-[#173B3A]">
                    Learning & Growth
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#596563]">
                    Encouraging knowledge, creativity and continuous learning
                    through educational opportunities and meaningful experiences.
                  </p>
                </div>
              </div>

              {/* Leadership */}
              <div className="group overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-[#F7F8F5] transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#FCEBD7]">
                  <div className="absolute h-44 w-44 rounded-full border border-[#F07800]/20 transition-transform duration-500 group-hover:scale-125" />
                  <div className="absolute h-32 w-32 rounded-full border border-[#F07800]/30" />
                  <Users
                    size={76}
                    strokeWidth={1.2}
                    className="relative text-[#F07800] transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="absolute left-6 top-6 text-xs font-bold tracking-[2px] text-[#F07800]">
                    02 / LEAD
                  </span>
                </div>

                <div className="p-7">
                  <h3 className="font-normal text-2xl text-[#173B3A]">
                    Youth Leadership
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#596563]">
                    Building confidence, responsibility and teamwork by
                    empowering young people to take initiative and lead.
                  </p>
                </div>
              </div>

              {/* Community */}
              <div className="group overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-[#F7F8F5] transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#F9E3DE]">
                  <div className="absolute h-44 w-44 rounded-full border border-[#E84020]/20 transition-transform duration-500 group-hover:scale-125" />
                  <div className="absolute h-32 w-32 rounded-full border border-[#E84020]/30" />
                  <HeartHandshake
                    size={76}
                    strokeWidth={1.2}
                    className="relative text-[#E84020] transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="absolute left-6 top-6 text-xs font-bold tracking-[2px] text-[#E84020]">
                    03 / SERVE
                  </span>
                </div>

                <div className="p-7">
                  <h3 className="font-normal text-2xl text-[#173B3A]">
                    Community Impact
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#596563]">
                    Inspiring social responsibility, collaboration and
                    meaningful contributions to communities.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>


        
        {/* EVENTS & COMPETITIONS */}
        <section
          id="events"
          className="scroll-mt-24 bg-[#F7F8F5] px-6 py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-12 text-center">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#F07800]">
                Participate. Experience. Grow.
              </p>

              <h2 className="mt-4 font-normal text-4xl text-[#173B3A] md:text-5xl">
                Events & <span className="text-[#008F8C]">Competitions.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#596563]">
                A platform for young minds to express ideas, discover talents,
                challenge themselves and make their voices heard.
              </p>
            </div>

            {/* Featured event */}
            <div className="relative overflow-hidden rounded-[2rem] bg-[#173B3A] p-8 text-white md:p-12">
              <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
              <div className="absolute -right-10 -top-14 h-60 w-60 rounded-full border border-white/10" />

              <div className="relative grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <span className="inline-flex rounded-full bg-[#F0A000] px-4 py-2 text-[10px] font-bold uppercase tracking-[2px] text-[#173B3A]">
                    Featured Initiative
                  </span>

                  <h3 className="mt-7 font-normal text-4xl leading-tight md:text-5xl">
                    Your Ideas.
                    <span className="block text-[#F0A000]">
                      Your Voice.
                    </span>
                    Your Impact.
                  </h3>

                  <p className="mt-5 max-w-lg text-sm leading-8 text-white/75">
                    From creative competitions to learning experiences,
                    discover opportunities to participate, express yourself
                    and contribute to change.
                  </p>

                  <a
                    href="#contact"
                    className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#173B3A] transition hover:bg-[#F0A000]"
                  >
                    Get Involved
                    <ArrowRight size={17} />
                  </a>
                </div>

                <div className="relative flex min-h-64 items-center justify-center">
                  <div className="absolute h-64 w-64 rounded-full border border-[#F0A000]/40" />
                  <div className="absolute h-48 w-48 rounded-full border border-white/20" />

                  <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-[#F0A000] text-[#173B3A] shadow-2xl">
                    <Sparkles size={66} strokeWidth={1.2} />
                  </div>
                </div>
              </div>
            </div>

            {/* Event categories */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {[
                {
                  icon: Lightbulb,
                  title: 'Competitions',
                  description: 'Showcase your ideas and talents.',
                  color: '#008F8C',
                  bg: '#E1F1EE',
                },
                {
                  icon: GraduationCap,
                  title: 'Workshops',
                  description: 'Learn skills and explore new interests.',
                  color: '#B87900',
                  bg: '#FFF2D6',
                },
                {
                  icon: Users,
                  title: 'Conferences',
                  description: 'Connect, collaborate and exchange ideas.',
                  color: '#F07800',
                  bg: '#FFF0E5',
                },
                {
                  icon: Globe2,
                  title: 'Community Events',
                  description: 'Come together to create positive change.',
                  color: '#E84020',
                  bg: '#FCEBE7',
                },
              ].map((event) => {
                const Icon = event.icon

                return (
                  <div
                    key={event.title}
                    className="rounded-2xl border border-[#173B3A]/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div
                      className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{ backgroundColor: event.bg, color: event.color }}
                    >
                      <Icon size={23} />
                    </div>

                    <h4 className="font-normal text-xl text-[#173B3A]">
                      {event.title}
                    </h4>

                    <p className="mt-2 text-sm leading-7 text-[#596563]">
                      {event.description}
                    </p>
                  </div>
                )
              })}
            </div>

          </div>
        </section>


        
        {/* CONTACT / JOIN CTA */}
        <section
          id="contact"
          className="scroll-mt-24 bg-white px-6 py-20 md:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#173B3A] px-8 py-16 text-center text-white md:px-16">
              <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-white/10" />

              <div className="relative mx-auto max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[3px] text-[#F0A000]">
                  Be Part of the Change
                </p>

                <h2 className="mt-5 font-normal text-4xl leading-tight md:text-6xl">
                  Your Journey.
                  <span className="block text-[#F0A000]">
                    Your Impact.
                  </span>
                </h2>

                <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/75">
                  Have an idea, a passion or a desire to make a difference?
                  Connect with Ignite Youth Community and be part of something meaningful.
                </p>

                <div className="mt-9 flex flex-wrap justify-center gap-4">
                  <a
                    href="mailto:igniteyouthcommunitysf@gmail.com"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F0A000] px-7 py-3.5 text-sm font-bold text-[#173B3A] transition hover:bg-white"
                  >
                    Get in Touch
                    <ArrowRight size={17} />
                  </a>

                  <a
                    href="https://www.instagram.com/igniteyouthcommunity/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Follow Our Journey
                    <Camera size={17} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-[#F7F8F5] px-6 pb-8 pt-14">
          <div className="mx-auto max-w-7xl">

            <div className="grid gap-12 border-b border-[#173B3A]/10 pb-12 md:grid-cols-[1.4fr_0.8fr_0.8fr]">

              {/* Brand */}
              <div>
                <div className="flex items-center gap-3">
                  <img
                    src="/images/iyc-logo.webp"
                    alt="Ignite Youth Community"
                    className="h-16 w-16 object-contain"
                  />

                  <div>
                    <h3 className="font-normal text-2xl text-[#173B3A]">
                      Ignite Youth Community
                    </h3>
                    <p className="mt-1 text-xs text-[#596563]">
                      A Unit of Sreshta Foundation
                    </p>
                  </div>
                </div>

                <p className="mt-5 max-w-sm text-sm leading-7 text-[#596563]">
                  Igniting Potential. Inspiring Change. Building Tomorrow.
                  Empowering young minds to learn, lead, innovate and serve.
                </p>
              </div>

              {/* Quick links */}
              <div>
                <h4 className="mb-5 text-sm font-bold text-[#173B3A]">
                  Quick Links
                </h4>

                <div className="flex flex-col gap-3 text-sm text-[#596563]">
                  <a href="#home" className="transition hover:text-[#008F8C]">Home</a>
                  <a href="#about" className="transition hover:text-[#008F8C]">About Us</a>
                  <a href="#initiatives" className="transition hover:text-[#008F8C]">Our Pillars</a>
                  <a href="#projects" className="transition hover:text-[#008F8C]">Projects</a>
                  <a href="#events" className="transition hover:text-[#008F8C]">Events</a>
                </div>
              </div>

              {/* Connect */}
              <div>
                <h4 className="mb-5 text-sm font-bold text-[#173B3A]">
                  Connect With Us
                </h4>

                <div className="flex flex-col gap-4 text-sm text-[#596563]">
                  <a
                    href="mailto:igniteyouthcommunitysf@gmail.com"
                    className="flex items-center gap-3 transition hover:text-[#008F8C]"
                  >
                    <Mail size={17} />
                    Email Us
                  </a>

                  <a
                    href="https://www.instagram.com/igniteyouthcommunity/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 transition hover:text-[#008F8C]"
                  >
                    <Camera size={17} />
                    Instagram
                  </a>

                  <a
                    href="https://www.youtube.com/@igniteyouthcommunity-2026"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 transition hover:text-[#008F8C]"
                  >
                    <Video size={17} />
                    YouTube
                  </a>
                </div>
              </div>

            </div>

            <div className="flex flex-col justify-between gap-3 pt-7 text-xs text-[#596563] sm:flex-row">
              <p>© {new Date().getFullYear()} Ignite Youth Community. All rights reserved.</p>
              <p>Learn • Lead • Innovate • Serve</p>
            </div>

          </div>
        
        </footer>
      </main>
    </div>
  )
}

export default App
