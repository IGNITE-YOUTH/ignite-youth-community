
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Flame,
  Lightbulb,
  FileText,
  Share2,
  Code2,
  GraduationCap,
  CalendarDays,
  Globe2,
  Palette,
  Rocket,
  BookOpen,
  BriefcaseBusiness,
  Landmark,
  Leaf,
  Scale,
  Sparkles,
} from 'lucide-react'

const wings = [
  {
    number: '01',
    name: 'Ideation',
    motto: 'Think. Create. Innovate.',
    why: 'Be the architect of new ideas and shape the future through creativity.',
    about: 'Brainstorming sessions, innovation challenges, and creative problem-solving.',
    requirements: 'Creative mindset, willingness to think outside the box, and passion for innovation.',
    question: 'Do I need prior experience?',
    answer: 'No, just a curious mind!',
    icon: Lightbulb,
  },
  {
    number: '02',
    name: 'Documentation',
    motto: 'Preserve. Record. Inspire.',
    why: 'Master the art of storytelling and preserve the legacy of IYC.',
    about: 'Writing, content creation, documentation, and archival work.',
    requirements: 'Good writing skills, attention to detail, and passion for documentation.',
    question: 'What kind of documentation work?',
    answer: 'Reports, newsletters, social media content, and archival.',
    icon: FileText,
  },
  {
    number: '03',
    name: 'Social Media',
    motto: 'Connect. Engage. Inspire.',
    why: 'Amplify the IYC voice and build a digital community of changemakers.',
    about: 'Content creation, social media management, campaigns, and digital outreach.',
    requirements: 'Creativity, basic knowledge of social media platforms, and passion for digital storytelling.',
    question: 'Do I need to know graphic design?',
    answer: 'Not mandatory, but willingness to learn is a plus!',
    icon: Share2,
  },
  {
    number: '04',
    name: 'Information Technology',
    motto: 'Innovate. Code. Transform.',
    why: 'Build the digital backbone of IYC and drive technological innovation.',
    about: 'Website development, app creation, tech support, and digital solutions.',
    requirements: 'Basic coding knowledge (HTML/CSS/JS), problem-solving skills, and tech enthusiasm.',
    question: 'What programming languages?',
    answer: 'HTML, CSS, JavaScript, and we also explore Python!',
    icon: Code2,
  },
  {
    number: '05',
    name: 'Skill Development',
    motto: 'Empower. Equip. Elevate.',
    why: 'Help others discover their potential and build essential life skills.',
    about: 'Workshops, training sessions, skill-based programs, and personal development.',
    requirements: 'Passion for teaching, good communication skills, and leadership mindset.',
    question: 'What skills do we teach?',
    answer: 'Communication, leadership, public speaking, and more!',
    icon: GraduationCap,
  },
  {
    number: '06',
    name: 'Events',
    motto: 'Plan. Execute. Celebrate.',
    why: 'Create unforgettable experiences and bring the IYC community together.',
    about: 'Event planning, coordination, logistics, and community engagement activities.',
    requirements: 'Organizational skills, creativity, and ability to work in a team.',
    question: 'What types of events?',
    answer: 'Workshops, seminars, cultural events, and community outreach.',
    icon: CalendarDays,
  },
  {
    number: '07',
    name: 'Model United Nations',
    motto: 'Think. Debate. Diplomacy.',
    why: 'Develop diplomatic skills and represent Bharat on global platforms.',
    about: 'MUN conferences, diplomacy training, debate sessions, and global affairs discussions.',
    requirements: 'Interest in international relations, debating skills, and research mindset.',
    question: 'Do I need MUN experience?',
    answer: 'No, we train you from the ground up!',
    icon: Globe2,
  },
  {
    number: '08',
    name: 'Fine Arts',
    motto: 'Create. Express. Inspire.',
    why: 'Unleash your creativity and bring beauty to the IYC community.',
    about: 'Painting, sculpture, digital art, exhibitions, and artistic expression.',
    requirements: 'Passion for art, creativity, and willingness to experiment with different mediums.',
    question: 'Do I need professional training?',
    answer: 'No, we welcome artists of all levels!',
    icon: Palette,
  },
  {
    number: '09',
    name: 'Innovation',
    motto: 'Dream. Build. Disrupt.',
    why: 'Transform ideas into reality and shape the future through innovation.',
    about: 'Prototyping, hackathons, innovation challenges, and product development.',
    requirements: 'Creative thinking, problem-solving skills, and passion for building things.',
    question: 'What kind of projects?',
    answer: 'Tech solutions, social innovations, and creative products.',
    icon: Rocket,
  },
  {
    number: '10',
    name: 'Literary',
    motto: 'Write. Read. Inspire.',
    why: 'Express your thoughts and build a literary culture in IYC.',
    about: 'Creative writing, poetry, book reviews, literary events, and publications.',
    requirements: 'Love for words, reading habits, and passion for creative expression.',
    question: 'Do I need to be a writer?',
    answer: 'Just a love for literature is enough!',
    icon: BookOpen,
  },
  {
    number: '11',
    name: 'Commerce',
    motto: 'Learn. Grow. Trade.',
    why: 'Develop business acumen and financial literacy for the future.',
    about: 'Business studies, financial literacy, economics discussions, and entrepreneurship.',
    requirements: 'Interest in commerce, business, and financial literacy.',
    question: 'Do I need a commerce background?',
    answer: 'No, just curiosity about business and finance!',
    icon: BriefcaseBusiness,
  },
  {
    number: '12',
    name: 'Humanities',
    motto: 'Question. Understand. Connect.',
    why: 'Explore human society, culture, and the world around us.',
    about: 'Social studies, philosophy, history, psychology, and cultural discussions.',
    requirements: 'Curiosity about society, critical thinking, and love for learning.',
    question: 'What topics do we cover?',
    answer: 'Philosophy, sociology, history, and contemporary issues.',
    icon: Landmark,
  },
  {
    number: '13',
    name: 'Environmental Wellness',
    motto: 'Protect. Sustain. Thrive.',
    why: 'Be a guardian of our planet and promote environmental awareness.',
    about: 'Sustainability, environmental awareness, green initiatives, and wellness.',
    requirements: 'Passion for environment, sustainability mindset, and action-oriented approach.',
    question: 'What kind of activities?',
    answer: 'Plantation drives, cleanups, awareness campaigns, and more.',
    icon: Leaf,
  },
  {
    number: '14',
    name: 'Legal',
    motto: 'Know. Protect. Lead.',
    why: 'Understand the law and become a voice for justice in society.',
    about: 'Legal awareness, constitutional values, rights and duties, and legal advocacy.',
    requirements: 'Interest in law, justice, and social advocacy.',
    question: 'Do I need a law degree?',
    answer: 'No, just passion for justice and legal awareness!',
    icon: Scale,
  },
]

function Wings() {
  const [search, setSearch] = useState('')

  const filteredWings = wings.filter((wing) =>
    `${wing.name} ${wing.motto} ${wing.about}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#173B3A]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/iyc-logo.webp"
              alt="Ignite Youth Community"
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="font-bold">Ignite Youth Community</p>
              <p className="text-[10px] uppercase tracking-widest text-[#008F8C]">
                Learn. Lead. Innovate. Serve.
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            <Link to="/" className="hover:text-[#008F8C]">Home</Link>
            <Link to="/about" className="hover:text-[#008F8C]">About</Link>
            <Link to="/wings" className="font-bold text-[#008F8C]">Wings</Link>
            <Link to="/projects" className="hover:text-[#008F8C]">Projects</Link>
            <Link to="/events" className="hover:text-[#008F8C]">Events</Link>
            <Link
              to="/membership"
              className="rounded-full bg-[#008F8C] px-5 py-2.5 text-white transition hover:bg-[#007B78]"
            >
              Join IYC <ArrowUpRight className="ml-1 inline" size={15} />
            </Link>
          </nav>

          <Link
            to="/membership"
            className="rounded-full bg-[#008F8C] px-4 py-2 text-xs font-bold text-white md:hidden"
          >
            Join IYC
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#173B3A] px-5 py-20 text-white md:py-28">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[50px] border-white/[0.04]" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[50px] border-[#F0A000]/10" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#F0A000]">
            <Flame size={15} />
            Discover your potential
          </div>

          <h1 className="max-w-3xl text-5xl font-normal leading-tight md:text-7xl">
            One Community.
            <span className="block text-[#F0A000]">Fourteen Wings.</span>
            Endless Possibilities.
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 md:text-lg">
            Every individual has a unique spark. Our wings provide the
            opportunities, teams and platforms to turn that spark into
            meaningful action.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#explore-wings"
              className="rounded-full bg-[#F0A000] px-7 py-3.5 text-sm font-bold text-[#173B3A] transition hover:bg-[#ffc044]"
            >
              Explore Our Wings <ArrowRight className="ml-2 inline" size={17} />
            </a>
            <span className="text-sm text-white/60">
              14 opportunities to learn, lead and grow
            </span>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
              The IYC Structure
            </p>
            <h2 className="mt-4 text-3xl leading-tight md:text-4xl">
              Find your place.
              <span className="text-[#008F8C]"> Make your impact.</span>
            </h2>
          </div>
          <p className="text-sm leading-8 text-[#596563] md:text-base">
            Each wing is designed to nurture specific talents and skills,
            creating well-rounded leaders for tomorrow's Bharat. Whether
            your interests lie in technology, arts, diplomacy, business
            or social impact, there is a place to contribute and grow.
          </p>
        </div>
      </section>

      {/* Wings */}
      <section id="explore-wings" className="bg-white px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
                Explore the community
              </p>
              <h2 className="mt-3 text-3xl md:text-4xl">Discover Our Wings</h2>
              <p className="mt-3 text-sm text-[#596563]">
                Find the team that matches your interests and aspirations.
              </p>
            </div>

            <div className="w-full md:max-w-xs">
              <label htmlFor="wing-search" className="mb-2 block text-xs font-semibold text-[#596563]">
                Find a wing
              </label>
              <input
                id="wing-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search wings..."
                className="w-full rounded-xl border border-[#173B3A]/15 bg-[#F7F8F5] px-4 py-3 text-sm outline-none transition focus:border-[#008F8C]"
              />
            </div>
          </div>

          <div className="mb-7 flex items-center justify-between text-xs text-[#7B8984]">
            <span>Showing {filteredWings.length} of 14 wings</span>
            <span>01 — 14</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWings.map((wing) => {
              const Icon = wing.icon

              return (
                <article
                  key={wing.number}
                  className="group flex flex-col rounded-2xl border border-[#173B3A]/10 bg-[#F7F8F5] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#008F8C]/40 hover:shadow-xl"
                >
                  <div className="mb-7 flex items-center justify-between">
                    <span className="text-sm font-bold tracking-widest text-[#AAB4B0]">
                      {wing.number}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5F3EF] text-[#008F8C] transition group-hover:bg-[#008F8C] group-hover:text-white">
                      <Icon size={23} />
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold">{wing.name}</h3>
                  <p className="mt-2 text-sm font-semibold text-[#008F8C]">
                    {wing.motto}
                  </p>
                  <p className="mt-4 flex-1 text-sm leading-7 text-[#596563]">
                    {wing.why}
                  </p>

                  <details className="mt-6 border-t border-[#173B3A]/10 pt-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-[#173B3A]">
                      Explore this wing
                      <ChevronDown size={18} className="text-[#008F8C] transition-transform" />
                    </summary>

                    <div className="mt-5 space-y-5">
                      <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#008F8C]">
                          What it's about
                        </p>
                        <p className="text-sm leading-7 text-[#596563]">
                          {wing.about}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#008F8C]">
                          Requirements
                        </p>
                        <p className="text-sm leading-7 text-[#596563]">
                          {wing.requirements}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white p-4">
                        <p className="text-xs font-bold text-[#173B3A]">
                          Frequently Asked Question
                        </p>
                        <p className="mt-3 text-sm font-semibold text-[#596563]">
                          Q: {wing.question}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#596563]">
                          A: {wing.answer}
                        </p>
                      </div>
                    </div>
                  </details>
                </article>
              )
            })}
          </div>

          {filteredWings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#173B3A]/20 py-16 text-center">
              <Sparkles className="mx-auto mb-4 text-[#008F8C]" size={30} />
              <h3 className="font-semibold">No wings found</h3>
              <p className="mt-2 text-sm text-[#596563]">
                Try searching with another name or keyword.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Join CTA */}
      <section className="px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#173B3A] p-8 text-center text-white md:p-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#F0A000]">
            <Flame size={29} />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[3px] text-[#F0A000]">
            Your journey starts here
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl leading-tight md:text-5xl">
            Your Passion. Your Wing. Your Opportunity.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-white/65">
            Bring your ideas, discover your strengths and become part of a
            community that learns, leads, innovates and serves.
          </p>

          <Link
            to="/membership"
            className="mt-9 inline-flex items-center rounded-full bg-[#F0A000] px-8 py-4 text-sm font-bold text-[#173B3A] transition hover:bg-[#ffc044]"
          >
            Explore Membership <ArrowRight className="ml-2" size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#173B3A]/10 bg-white px-5 py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <img src="/images/iyc-logo.webp" alt="IYC" className="h-11 w-11 object-contain" />
            <div>
              <p className="font-bold">Ignite Youth Community</p>
              <p className="text-xs text-[#7B8984]">Learn. Lead. Innovate. Serve.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#596563]">
            <Link to="/" className="hover:text-[#008F8C]">Home</Link>
            <Link to="/about" className="hover:text-[#008F8C]">About</Link>
            <Link to="/wings" className="hover:text-[#008F8C]">Wings</Link>
            <Link to="/projects" className="hover:text-[#008F8C]">Projects</Link>
            <Link to="/events" className="hover:text-[#008F8C]">Events</Link>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-[#173B3A]/10 pt-6 text-center text-xs text-[#7B8984]">
          © 2026 Ignite Youth Community · A unit of SRESHTA Foundation.
        </div>
      </footer>
    </div>
  )
}

export default Wings
