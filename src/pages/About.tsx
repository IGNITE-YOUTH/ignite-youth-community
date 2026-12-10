
import {
  ArrowRight,
  GraduationCap,
  Users,
  Lightbulb,
  HeartHandshake,
  Flame,
  Sparkles,
  Award,
  Quote,
  Menu,
} from 'lucide-react'

const pillars = [
  {
    icon: GraduationCap,
    title: 'Learn',
    number: '01',
    description: 'Knowledge sharing, mentorship and continuous learning.',
    color: '#008F8C',
    light: '#E5F3EF',
  },
  {
    icon: Users,
    title: 'Lead',
    number: '02',
    description: 'Developing responsible, confident and capable leaders.',
    color: '#D18B00',
    light: '#FBF1DA',
  },
  {
    icon: Lightbulb,
    title: 'Innovate',
    number: '03',
    description: 'Turning ideas into meaningful and practical solutions.',
    color: '#E66E18',
    light: '#FCEDE2',
  },
  {
    icon: HeartHandshake,
    title: 'Serve',
    number: '04',
    description: 'Contributing to society through responsibility and service.',
    color: '#D94A32',
    light: '#F9E9E5',
  },
]

function About() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F7F8F5] text-[#263735]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#173B3A]/10 bg-[#F7F8F5]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <a href="/" className="group flex items-center gap-3">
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
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
            <a href="/" className="text-[#596563] transition hover:text-[#008F8C]">Home</a>
            <a href="/about" className="relative text-[#008F8C]">
              About
              <span className="absolute -bottom-2 left-0 h-[2px] w-full rounded-full bg-[#008F8C]" />
            </a>
            <a href="/projects" className="text-[#596563] transition hover:text-[#008F8C]">Projects</a>
            <a href="/events" className="text-[#596563] transition hover:text-[#008F8C]">Events</a>
            <a
              href="/membership"
              className="group inline-flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-white shadow-md shadow-[#008F8C]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#173B3A]"
            >
              Join IYC <ArrowRight size={15} className="transition group-hover:translate-x-1" />
            </a>
          </nav>

          <a href="/membership" className="rounded-full bg-[#008F8C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173B3A] md:hidden">
            Join IYC
          </a>
        </div>
      </header>

      <main>

        {/* HERO */}
        <section className="relative isolate overflow-hidden px-6 pb-16 pt-16 md:pb-20 md:pt-20">

          <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[600px] w-[600px] rounded-full bg-[#008F8C]/10 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-48 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-[#F0A000]/10 blur-[110px]" />

          <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#008F8C]/20 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[2.5px] text-[#008F8C] shadow-sm">
                <Flame size={14} />
                Discover IYC
              </div>

              <h1 className="mt-6 max-w-3xl text-5xl leading-[1.12] tracking-tight text-[#173B3A] sm:text-6xl lg:text-[68px]">
                Igniting Potential.
                <span className="mt-2 block text-[#008F8C]">
                  Inspiring Change.
                </span>
              </h1>

              <div className="mt-7 flex items-center gap-3">
                <div className="h-[3px] w-12 rounded-full bg-[#F0A000]" />
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#596563]">
                  Building Tomorrow
                </p>
              </div>

              <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#596563]">
                Ignite Youth Community is a platform for young people
                to learn, lead, innovate and serve. We believe in the
                potential of youth to create meaningful change and
                contribute towards a better tomorrow.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="/membership"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#008F8C] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#008F8C]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#173B3A]"
                >
                  Become a Member
                  <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                </a>

                <a
                  href="#leadership"
                  className="inline-flex items-center gap-2 rounded-full border border-[#173B3A]/20 bg-white/60 px-7 py-4 text-sm font-semibold text-[#173B3A] transition hover:border-[#008F8C] hover:bg-white hover:text-[#008F8C]"
                >
                  Meet Our Leaders
                </a>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4 border-t border-[#173B3A]/10 pt-7">
                {['Knowledge', 'Leadership', 'Innovation'].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#F0A000]" />
                    <span className="text-xs font-semibold tracking-wide text-[#596563]">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* HERO IMAGE */}
            <div className="relative mx-auto w-full max-w-[440px] lg:mr-5">
              <div className="absolute -right-7 -top-7 h-32 w-32 rounded-full border border-[#F0A000]/50" />
              <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full border border-[#008F8C]/35" />

              <div className="absolute -left-8 top-1/3 h-20 w-20 rounded-full bg-[#F0A000]/10 blur-2xl" />

              <div className="relative rounded-[2rem] border border-white bg-white p-3 shadow-[0_25px_70px_rgba(23,59,58,0.14)]">
                <div className="relative overflow-hidden rounded-[1.5rem] bg-[#E5F0EC]">
                  <img
                    src="/images/president.png"
                    alt="IYC President"
                    className="aspect-[4/5] w-full object-cover object-top transition duration-700 hover:scale-[1.025]"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102E2D]/90 via-[#102E2D]/35 to-transparent px-6 pb-7 pt-20">
                    <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#F0C46A]">
                      Youth Leadership
                    </p>
                    <p className="mt-2 text-2xl text-white">
                      Building Tomorrow.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-5 top-12 rounded-2xl border border-white/80 bg-white px-4 py-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F3EF] text-[#008F8C]">
                    <Award size={17} />
                  </span>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#008F8C]">Our Vision</p>
                    <p className="text-xs font-semibold text-[#173B3A]">Empowered Youth</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* IDENTITY */}
        <section className="relative overflow-hidden bg-[#173B3A] px-6 py-10 text-white">
          <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-10 -top-20 h-52 w-52 rounded-full border border-white/10" />

          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#F0A000]">
                Our Identity
              </p>
              <h2 className="mt-2 text-2xl text-white md:text-3xl">
                A Unit of SRESHTA Foundation
              </h2>
            </div>

            <p className="max-w-xl text-sm leading-7 text-white/65">
              A youth community built around knowledge, leadership,
              innovation and meaningful opportunities for the next generation.
            </p>
          </div>
        </section>

        {/* LEADERSHIP */}
        <section id="leadership" className="scroll-mt-24 px-6 py-16 md:py-20">
          <div className="mx-auto max-w-7xl">

            <div className="mb-9 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-[#F0A000]" />
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
                    The People Behind IYC
                  </p>
                </div>

                <h2 className="mt-5 text-4xl leading-tight tracking-tight text-[#173B3A] md:text-5xl lg:text-6xl">
                  Leadership With
                  <span className="block text-[#008F8C]">Purpose.</span>
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-8 text-[#596563]">
                Every meaningful movement begins with a vision.
                Meet the people guiding the journey of IYC and
                SRESHTA Foundation.
              </p>
            </div>

            {/* PRESIDENT */}
            <article className="relative overflow-hidden rounded-[2rem] border border-[#008F8C]/10 bg-white p-5 shadow-[0_15px_45px_rgba(23,59,58,0.045)] md:p-7 lg:p-8">
              <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#008F8C]/5 blur-3xl" />

              <div className="relative grid items-center lg:gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10">

                {/* PRESIDENT PHOTO */}
                <div className="relative mx-auto w-full max-w-[390px]">
                  <div className="absolute -left-4 -top-4 h-24 w-24 rounded-tl-[2rem] border-l-2 border-t-2 border-[#008F8C]/50" />

                  <div className="relative overflow-hidden rounded-[1.75rem] border border-[#008F8C]/15 bg-[#E8F2ED] p-3 shadow-xl shadow-[#173B3A]/10">
                    <div className="relative flex h-[380px] items-center justify-center overflow-hidden rounded-[1.25rem] bg-white/40 md:h-[430px]">
                      <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#008F8C]/10 blur-3xl" />
                      <img
                        src="/images/president.png"
                        alt="Pranav Suchindran"
                        className="relative z-10 h-full w-full object-contain object-center transition-transform duration-700 hover:scale-[1.025]"
                      />

                      <div className="absolute bottom-4 left-4 z-20 rounded-xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg">
                        <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#008F8C]">
                          Leadership
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                          President · IYC
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full border border-[#F0A000]/50" />
                </div>

                {/* PRESIDENT DETAILS */}
                <div className="relative py-2">
                  <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#008F8C]">
                    President · Ignite Youth Community
                  </p>

                  <h3 className="mt-5 text-4xl leading-[1.1] tracking-tight text-[#173B3A] md:text-5xl">
                    Pranav
                    <span className="block text-[#008F8C]">Suchindran</span>
                  </h3>

                  <p className="mt-5 max-w-xl text-sm font-semibold leading-7 text-[#E66E18]">
                    Diplomatic Authoritative Trail Blazer |
                    National Award Winner | Youth Leader
                  </p>

                  <div className="my-7 flex items-center gap-3">
                    <div className="h-[3px] w-12 rounded-full bg-[#F0A000]" />
                    <div className="h-px flex-1 bg-[#173B3A]/10" />
                  </div>

                  <div className="space-y-3 text-[13px] leading-[2] text-[#596563]">
                    <p>
                      Pranav Suchindran is a young nation-builder,
                      diplomatic thinker, researcher, public speaker,
                      and youth leader whose work is anchored in the
                      timeless ideal of Rashtra Devo Bhava — the
                      Nation as the highest duty.
                    </p>

                    <p>
                      As the President of Ignite Youth Community (IYC),
                      Pranav is shaping a youth movement founded on a
                      simple conviction: an empowered, knowledgeable,
                      and responsible youth is the foundation of a
                      developed nation. His vision centres on knowledge
                      sharing, mentorship, peer-to-peer learning,
                      leadership development, and creating meaningful
                      opportunities for young people to learn from and
                      grow with one another.
                    </p>

                    <p>
                      A National Award Winner for his innovative work
                      through Nyaaya Vaani, Pranav represents a new
                      generation of young leaders who seek to combine
                      innovation with social purpose, diplomacy with
                      conviction, and leadership with service.
                    </p>

                    <p>
                      His distinctive identity as a "Diplomatic
                      Authoritative Trail Blazer" reflects his approach
                      to leadership — strategic in thought, authoritative
                      in purpose, diplomatic in engagement, and
                      pioneering in action.
                    </p>

                    <p>
                      For Pranav, youth leadership is not about creating
                      followers; it is about creating leaders. Through
                      IYC, he strives to build a culture of shared
                      knowledge, peer mentorship, intellectual curiosity,
                      civic responsibility, and collective growth.
                    </p>

                    <p>
                      Every initiative ultimately converges towards one
                      larger national aspiration: Viksit Bharat. Guided
                      by the spirit of Rashtra Devo Bhava and powered by
                      Yuva Shakti, Pranav seeks to inspire young Indians
                      to become not merely witnesses to India's
                      transformation, but active architects of its future.
                    </p>
                  </div>

                  <div className="mt-6 rounded-2xl border border-[#F0A000]/20 bg-[#FBF7ED] p-5">
                    <Quote size={22} className="text-[#D18B00]" />
                    <p className="mt-3 text-base font-semibold leading-8 text-[#173B3A]">
                      Ignite the Youth. Share Knowledge. Build Leaders.
                      Serve the Nation.
                    </p>
                    <p className="mt-2 text-[9px] font-bold uppercase tracking-[2px] text-[#D18B00]">
                      Towards Viksit Bharat
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* LEADERSHIP DIVIDER */}
            <div className="my-8 flex items-center gap-5">
              <div className="h-px flex-1 bg-[#173B3A]/10" />
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F0A000]/40 bg-[#FBF7ED]">
                <Flame size={17} className="text-[#D18B00]" />
              </div>
              <div className="h-px flex-1 bg-[#173B3A]/10" />
            </div>

            {/* FOUNDER */}
            <article className="relative overflow-hidden rounded-[2rem] border border-[#F0A000]/15 bg-[#FFFCF6] p-5 shadow-[0_15px_55px_rgba(120,85,30,0.045)] md:p-7 lg:p-8">
              <div className="pointer-events-none absolute -left-28 -bottom-28 h-80 w-80 rounded-full bg-[#F0A000]/10 blur-3xl" />

              <div className="relative grid items-center lg:gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:gap-10">

                {/* FOUNDER DETAILS */}
                <div className="order-2 py-2 lg:order-1">
                  <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#D18B00]">
                    Founder & Visionary · SRESHTA Foundation
                  </p>

                  <h3 className="mt-5 text-3xl leading-[1.15] tracking-tight text-[#173B3A] md:text-4xl xl:text-5xl">
                    Suchindran Coimbatore
                    <span className="block text-[#D18B00]">
                      Sankararaman
                    </span>
                  </h3>

                  <p className="mt-5 text-sm font-semibold leading-7 text-[#E66E18]">
                    Founder & Visionary | SRESHTA Foundation
                  </p>

                  <div className="my-7 flex items-center gap-3">
                    <div className="h-[3px] w-12 rounded-full bg-[#008F8C]" />
                    <div className="h-px flex-1 bg-[#173B3A]/10" />
                  </div>

                  <div className="space-y-3 text-[13px] leading-[2] text-[#596563]">
                    <p>
                      Suchindran Coimbatore Sankararaman is the Founder
                      and visionary behind SRESHTA Foundation, a
                      purpose-driven Micro, Small and Medium Enterprise
                      (MSME) committed to creating sustainable value
                      through knowledge, innovation, capability
                      development and community empowerment.
                    </p>

                    <p>
                      His vision for SRESHTA Foundation is to build a
                      distinctive institutional platform that brings
                      together professional consulting, education and
                      training, entrepreneurship, sustainable
                      agriculture and environmental initiatives, and
                      youth development — creating meaningful
                      intersections between economic opportunity and
                      social impact.
                    </p>

                    <p>
                      With a strong belief in the transformative power
                      of knowledge, Suchindran advocates an approach
                      in which learning leads to capability, capability
                      leads to enterprise, and enterprise contributes
                      to sustainable development. His efforts are
                      focused on creating accessible avenues for
                      individuals, professionals, entrepreneurs,
                      farmers and young people to acquire relevant
                      knowledge, develop practical competencies and
                      translate their potential into productive
                      outcomes.
                    </p>

                    <p>
                      As an MSME, SRESHTA Foundation reflects his belief
                      that smaller, agile institutions can become
                      powerful catalysts for innovation and grassroots
                      transformation. The Foundation seeks to operate
                      at the intersection of enterprise and purpose,
                      developing initiatives that are professionally
                      structured, practically relevant and socially
                      meaningful.
                    </p>

                    <p>
                      Suchindran's leadership philosophy is anchored
                      in integrity, continuous learning, innovation,
                      sustainability and responsible growth. He
                      envisions SRESHTA Foundation not simply as an
                      organisation delivering programmes and services,
                      but as an evolving ecosystem that enables people
                      to learn, create, lead and contribute.
                    </p>

                    <p>
                      Through SRESHTA Foundation, his larger aspiration
                      is to foster a culture of self-reliance,
                      entrepreneurship and responsible citizenship,
                      while contributing to sustainable livelihoods,
                      knowledge-driven growth and stronger communities.
                    </p>
                  </div>

                  <div className="mt-6 rounded-2xl border border-[#008F8C]/15 bg-white p-5 shadow-sm">
                    <Quote size={22} className="text-[#008F8C]" />
                    <p className="mt-3 text-base font-semibold leading-8 text-[#173B3A]">
                      Building Capability. Creating Opportunity.
                      Advancing Sustainable Growth.
                    </p>
                    <p className="mt-2 text-[13px] leading-7 text-[#596563]">
                      Under Suchindran's leadership, SRESHTA Foundation
                      aspires to grow as a credible MSME institution
                      that transforms ideas into initiatives,
                      knowledge into capability and capability into
                      lasting impact.
                    </p>
                  </div>
                </div>

                {/* FOUNDER PHOTO */}
                <div className="relative order-1 mx-auto w-full max-w-[390px] lg:order-2">
                  <div className="absolute -right-4 -top-4 h-24 w-24 rounded-tr-[2rem] border-r-2 border-t-2 border-[#F07800]/50" />

                  <div className="relative overflow-hidden rounded-[1.75rem] border border-[#F0A000]/20 bg-[#F6EEDC] p-3 shadow-xl shadow-[#78602E]/10">
                    <div className="relative flex h-[380px] items-center justify-center overflow-hidden rounded-[1.25rem] bg-white/40 md:h-[430px]">
                      <div className="absolute -left-12 -top-12 h-48 w-48 rounded-full bg-[#F0A000]/15 blur-3xl" />
                      <img
                        src="/images/founder.png"
                        alt="Suchindran Coimbatore Sankararaman"
                        className="relative z-10 h-full w-full object-contain object-center transition-transform duration-700 hover:scale-[1.025]"
                      />

                      <div className="absolute bottom-4 right-4 z-20 rounded-xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg">
                        <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#D18B00]">
                          SRESHTA Foundation
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#173B3A]">
                          Founder & Visionary
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full border border-[#008F8C]/40" />
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* FOUR PILLARS */}
        <section className="relative overflow-hidden bg-white px-6 py-16 md:py-20">
          <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-[#008F8C]/5 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#F0A000]/5 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-[#F0A000]" />
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#008F8C]">
                    Our Guiding Principles
                  </p>
                </div>

                <h2 className="mt-5 text-4xl leading-tight tracking-tight text-[#173B3A] md:text-5xl">
                  Four Pillars.
                  <span className="block text-[#008F8C]">One Purpose.</span>
                </h2>
              </div>

              <p className="max-w-md text-sm leading-8 text-[#596563]">
                Four fundamental values guide our approach to youth
                development and meaningful community participation.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon

                return (
                  <div
                    key={pillar.title}
                    className="group relative overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-[#F7F8F5] p-7 transition duration-300 hover:-translate-y-2 hover:border-transparent hover:bg-white hover:shadow-[0_20px_45px_rgba(23,59,58,0.10)]"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover:h-1.5"
                      style={{ backgroundColor: pillar.color }}
                    />

                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: pillar.light,
                          color: pillar.color,
                        }}
                      >
                        <Icon size={25} />
                      </div>

                      <span className="text-sm font-bold tracking-[2px] text-[#AAB4B0]">
                        {pillar.number}
                      </span>
                    </div>

                    <h3 className="mt-7 text-2xl font-semibold text-[#173B3A] transition group-hover:translate-x-1">
                      {pillar.title}
                    </h3>

                    <p className="mt-3 min-h-[72px] text-[13px] leading-7 text-[#596563]">
                      {pillar.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between">
                      <div
                        className="h-[3px] w-10 rounded-full transition-all duration-300 group-hover:w-20"
                        style={{ backgroundColor: pillar.color }}
                      />
                      <span
                        className="text-xs font-bold opacity-0 transition duration-300 group-hover:opacity-100"
                        style={{ color: pillar.color }}
                      >
                        {pillar.number}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CLOSING */}
        <section className="relative isolate overflow-hidden bg-[#173B3A] px-6 py-16 text-center text-white md:py-20">

          <div className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[450px] w-[450px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-[300px] w-[300px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -right-20 -z-10 h-96 w-96 rounded-full bg-[#F07800]/20 blur-[100px]" />
          <div className="pointer-events-none absolute right-1/4 top-0 -z-10 h-72 w-72 rounded-full bg-[#008F8C]/20 blur-[100px]" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F0A000]/30 bg-white/5 text-[#F0A000]">
              <Sparkles size={28} />
            </div>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[3px] text-[#F0A000]">
              Be Part of the Change
            </p>

            <h2 className="mt-5 text-4xl leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
              Your Potential.
              <span className="mt-2 block text-[#F0A000]">
                Our Collective Future.
              </span>
            </h2>

            <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/65">
              Join a community that believes in learning together,
              leading responsibly, innovating boldly and serving
              meaningfully.
            </p>

            <a
              href="/membership"
              className="group mt-7 inline-flex items-center gap-3 rounded-full bg-[#F0A000] px-8 py-4 text-sm font-bold text-[#173B3A] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:bg-white"
            >
              Join Ignite Youth Community
              <ArrowRight size={17} className="transition group-hover:translate-x-1" />
            </a>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[2px] text-white/35">
              Learn · Lead · Innovate · Serve
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#102E2D] px-6 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-end">
          <div>
            <a href="/" className="group flex items-center gap-3">
              <img
                src="/images/iyc-logo.webp"
                alt="IYC Logo"
                className="h-14 w-14 object-contain transition group-hover:scale-105"
              />
              <div>
                <p className="font-semibold">Ignite Youth Community</p>
                <p className="mt-1 text-[9px] font-bold tracking-[2px] text-white/45">
                  LEARN • LEAD • INNOVATE • SERVE
                </p>
              </div>
            </a>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/50">
              Igniting Potential. Inspiring Change. Building Tomorrow.
              A unit of SRESHTA Foundation.
            </p>
          </div>

          <div className="flex flex-col gap-5 md:items-end">
            <div className="flex flex-wrap gap-6 text-[13px] font-medium text-white/65">
              <a href="/" className="transition hover:text-[#F0A000]">Home</a>
              <a href="/about" className="transition hover:text-[#F0A000]">About</a>
              <a href="/projects" className="transition hover:text-[#F0A000]">Projects</a>
              <a href="/events" className="transition hover:text-[#F0A000]">Events</a>
              <a href="/membership" className="transition hover:text-[#F0A000]">Join IYC</a>
            </div>

            <p className="text-xs text-white/35">
              © {new Date().getFullYear()} Ignite Youth Community. All rights reserved.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-7 max-w-7xl border-t border-white/10 pt-5">
          <p className="text-center text-[10px] tracking-wider text-white/30">
            IGNITING POTENTIAL. INSPIRING CHANGE. BUILDING TOMORROW.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default About
