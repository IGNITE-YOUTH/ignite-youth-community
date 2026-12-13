
import { useEffect, useMemo, useState } from 'react'
import Footer from '../components/Footer'
import Header from '../components/Header'
import {
  ArrowRight,
  FolderOpen,
  CalendarDays,
  Clock3,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import AnimatedSection from '../components/AnimatedSection'
import AnimatedCard from '../components/AnimatedCard'

type Project = {
  id: string
  title: string
  description: string
  objectives: string | null
  outcomes: string | null
  wing: string
  status: 'upcoming' | 'ongoing' | 'completed'
  cover_image_url: string | null
  start_date: string | null
  end_date: string | null
  is_published: boolean
  created_at: string
}

const filters = [
  { label: 'All Projects', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Completed', value: 'completed' },
] as const

type FilterValue = (typeof filters)[number]['value']

function formatDate(date: string | null) {
  if (!date) return null

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function statusStyle(status: Project['status']) {
  if (status === 'ongoing') {
    return 'bg-blue-50 text-blue-700 border-blue-100'
  }

  if (status === 'completed') {
    return 'bg-green-50 text-green-700 border-green-100'
  }

  return 'bg-amber-50 text-amber-700 border-amber-100'
}

function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all')

  useEffect(() => {
    async function loadProjects() {
      setLoading(true)
      setError('')

      try {
        const { data, error: queryError } = await supabase
          .from('projects')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })

        if (queryError) throw queryError

        setProjects((data || []) as Project[])
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'We could not load the projects. Please try again.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadProjects()
  }, [])

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return projects

    return projects.filter((project) => project.status === activeFilter)
  }, [projects, activeFilter])

  const projectCounts = useMemo(() => ({
    all: projects.length,
    upcoming: projects.filter((p) => p.status === 'upcoming').length,
    ongoing: projects.filter((p) => p.status === 'ongoing').length,
    completed: projects.filter((p) => p.status === 'completed').length,
  }), [projects])

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#263735]">

      <Header />

      <main className="pt-[76px]">

        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-[#F7F8F5]">
          <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full border border-[#F0A000]/15" />
          <div className="pointer-events-none absolute -right-28 bottom-0 h-80 w-80 rounded-full border border-[#008F8C]/10" />

          <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#008F8C] via-[#F0A000] to-[#E84020]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-6 sm:py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28 lg:px-8">

            <AnimatedSection delay={0.1}>
              <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#008F8C]/15 bg-white/80 px-4 py-2.5 shadow-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F07800]" />
                <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#008F8C]">
                  Ideas Into Action
                </span>
              </div>

              <h1 className="max-w-2xl font-normal text-4xl leading-[1.12] tracking-tight text-[#173B3A] sm:text-5xl md:text-6xl lg:text-7xl">
                Creating
                <span className="block text-[#008F8C]">
                  Meaningful
                </span>
                Change.
              </h1>

              <div className="mt-7 h-1 w-20 rounded-full bg-gradient-to-r from-[#008F8C] to-[#F0A000]" />

              <p className="mt-7 max-w-xl text-[15px] leading-8 text-[#596563] sm:text-lg">
                Every great change begins with an idea. Explore the projects
                and initiatives through which Ignite Youth Community turns
                ideas into action and creates opportunities for impact.
              </p>

              <a
                href="#explore-projects"
                className="mt-9 inline-flex items-center rounded-full bg-[#008F8C] px-7 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#007B78] hover:shadow-xl"
              >
                Explore Our Projects
                <ArrowRight size={18} className="ml-2" />
              </a>
            </AnimatedSection>

            <AnimatedSection
              delay={0.25}
              className="relative hidden min-h-[350px] items-center justify-center md:flex"
            >
              <div className="absolute h-[310px] w-[310px] rounded-full border border-[#008F8C]/20 lg:h-[390px] lg:w-[390px]" />

              <div className="absolute h-[260px] w-[260px] rounded-full border border-dashed border-[#F0A000]/40 lg:h-[330px] lg:w-[330px]" />

              <div className="relative z-10 flex h-56 w-56 items-center justify-center rounded-full bg-white p-12 shadow-[0_25px_80px_rgba(23,59,58,0.12)] transition-transform duration-500 hover:scale-105 lg:h-72 lg:w-72">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#E5F4F2]">
                  <Lightbulb size={100} strokeWidth={1.1} className="text-[#008F8C]" />
                </div>
              </div>

              <div className="absolute bottom-5 left-0 rounded-2xl border border-[#173B3A]/10 bg-white px-5 py-4 shadow-lg">
                <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#008F8C]">
                  Our Approach
                </p>
                <p className="mt-1 font-semibold text-[#173B3A]">
                  Purpose. Action. Impact.
                </p>
              </div>

              <div className="absolute right-0 top-8 rounded-2xl border border-[#F0A000]/25 bg-white px-4 py-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} className="text-[#F07800]" />
                  <p className="font-semibold text-[#173B3A]">
                    Think Beyond.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* PROJECT INTRODUCTION */}
        <section className="bg-white px-5 py-14 sm:px-6 sm:py-20 lg:px-8">
          <AnimatedSection className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
              What We Do
            </p>

            <h2 className="mt-4 font-normal text-3xl leading-tight text-[#173B3A] sm:text-4xl md:text-5xl">
              From Ideas to
              <span className="text-[#008F8C]"> Real Impact.</span>
            </h2>

            <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-[#008F8C] to-[#F0A000]" />

            <p className="mt-6 text-[15px] leading-8 text-[#596563]">
              Our projects bring young people together to explore ideas,
              develop skills, take initiative and contribute to society.
              Each initiative is an opportunity to learn through experience
              and make a meaningful difference.
            </p>
          </AnimatedSection>

          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">

            <AnimatedCard delay={0.05} className="rounded-2xl border border-[#008F8C]/15 bg-[#F7FBFA] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E1F1EE] text-[#008F8C]">
                <Lightbulb size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-[#173B3A]">Innovate</h3>
              <p className="mt-2 text-sm leading-6 text-[#596563]">
                Explore ideas and develop creative solutions.
              </p>
            </AnimatedCard>

            <AnimatedCard delay={0.15} className="rounded-2xl border border-[#F0A000]/20 bg-[#FFFCF5] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF2D6] text-[#B87900]">
                <Sparkles size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-[#173B3A]">Collaborate</h3>
              <p className="mt-2 text-sm leading-6 text-[#596563]">
                Work together and learn from shared experiences.
              </p>
            </AnimatedCard>

            <AnimatedCard delay={0.25} className="rounded-2xl border border-[#E84020]/15 bg-[#FFFAF8] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEBE7] text-[#E84020]">
                <CheckCircle2 size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-[#173B3A]">Make an Impact</h3>
              <p className="mt-2 text-sm leading-6 text-[#596563]">
                Turn meaningful intentions into positive action.
              </p>
            </AnimatedCard>
          </div>
        </section>

        {/* PROJECT LIST */}
        <section
          id="explore-projects"
          className="scroll-mt-24 bg-[#F7F8F5] px-5 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">

            <AnimatedSection className="mb-10 text-center sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#F07800]">
                Explore Our Work
              </p>

              <h2 className="mt-4 font-normal text-3xl leading-tight text-[#173B3A] sm:text-4xl md:text-5xl">
                Our Projects &
                <span className="text-[#008F8C]"> Initiatives.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#596563] sm:text-base">
                Discover what we're working on, the ideas we're bringing to
                life and the impact we're creating together.
              </p>
            </AnimatedSection>

            {/* FILTERS */}
            <div className="mb-9 flex flex-wrap justify-center gap-2">
              {filters.map((filter) => {
                const count = projectCounts[filter.value]
                const active = activeFilter === filter.value

                return (
                  <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`rounded-full border px-5 py-2.5 text-xs font-bold transition-all duration-200 sm:text-sm ${
                      active
                        ? 'border-[#008F8C] bg-[#008F8C] text-white shadow-md'
                        : 'border-[#173B3A]/10 bg-white text-[#596563] hover:border-[#008F8C]/40 hover:text-[#008F8C]'
                    }`}
                  >
                    {filter.label}
                    <span className="ml-2 opacity-75">({count})</span>
                  </button>
                )
              })}
            </div>

            {/* LOADING */}
            {loading && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-[#173B3A]/10 bg-white py-20 text-center">
                <RefreshCw size={30} className="animate-spin text-[#008F8C]" />
                <p className="mt-5 text-sm font-semibold text-[#596563]">
                  Loading our projects...
                </p>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <AlertCircle size={30} className="mx-auto text-red-500" />
                <h3 className="mt-4 font-bold text-red-800">
                  Something went wrong
                </h3>
                <p className="mt-2 text-sm text-red-700">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-5 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-bold text-white"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* EMPTY STATE */}
            {!loading && !error && filteredProjects.length === 0 && (
              <AnimatedSection className="rounded-3xl border border-dashed border-[#173B3A]/20 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5F4F2] text-[#008F8C]">
                  <FolderOpen size={32} />
                </div>

                <h3 className="mt-6 text-xl font-semibold text-[#173B3A]">
                  {projects.length === 0
                    ? 'Our projects are taking shape.'
                    : 'No projects in this category yet.'}
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#596563]">
                  {projects.length === 0
                    ? 'We are working on exciting initiatives. Check back soon to discover what Ignite Youth Community is creating.'
                    : 'Explore another category to discover more of our initiatives.'}
                </p>

                {activeFilter !== 'all' && (
                  <button
                    onClick={() => setActiveFilter('all')}
                    className="mt-6 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#007B78]"
                  >
                    View All Projects
                  </button>
                )}
              </AnimatedSection>
            )}

            {/* PROJECT CARDS */}
            {!loading && !error && filteredProjects.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project, index) => (
                  <AnimatedCard
                    key={project.id}
                    delay={index * 0.1}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#173B3A]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* IMAGE */}
                    <div className="relative h-52 overflow-hidden bg-[#E5F4F2]">
                      {project.cover_image_url ? (
                        <img
                          src={project.cover_image_url}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#008F8C]">
                          <FolderOpen size={55} strokeWidth={1.2} />
                        </div>
                      )}

                      <div className="absolute left-4 top-4">
                        <span className={`inline-flex rounded-full border px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(project.status)}`}>
                          {project.status}
                        </span>
                      </div>
                    </div>

                    {/* CONTENT */}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-4">
                        <span className="inline-flex rounded-full bg-[#E5F4F2] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#008F8C]">
                          {project.wing}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold leading-snug text-[#173B3A] transition-colors group-hover:text-[#008F8C]">
                        {project.title}
                      </h3>

                      <p className="mt-3 line-clamp-4 text-sm leading-7 text-[#596563]">
                        {project.description}
                      </p>

                      {/* DATES */}
                      {(project.start_date || project.end_date) && (
                        <div className="mt-5 space-y-2 border-t border-gray-100 pt-4">
                          {project.start_date && (
                            <div className="flex items-center gap-2 text-xs text-[#596563]">
                              <CalendarDays size={15} className="shrink-0 text-[#008F8C]" />
                              <span>
                                Starts: {formatDate(project.start_date)}
                              </span>
                            </div>
                          )}

                          {project.end_date && (
                            <div className="flex items-center gap-2 text-xs text-[#596563]">
                              <Clock3 size={15} className="shrink-0 text-[#008F8C]" />
                              <span>
                                Ends: {formatDate(project.end_date)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* OBJECTIVES */}
                      {project.objectives && (
                        <div className="mt-5 rounded-xl bg-[#F7F8F5] p-4">
                          <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#008F8C]">
                            Our Objective
                          </p>
                          <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#596563]">
                            {project.objectives}
                          </p>
                        </div>
                      )}

                      {/* OUTCOMES */}
                      {project.outcomes && (
                        <div className="mt-3 rounded-xl border border-[#F0A000]/20 bg-[#FFFCF5] p-4">
                          <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#B87900]">
                            Outcomes
                          </p>
                          <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#596563]">
                            {project.outcomes}
                          </p>
                        </div>
                      )}

                      <div className="mt-auto flex items-center gap-2 border-t border-gray-100 pt-5 mt-5 text-xs font-bold text-[#008F8C]">
                        <CheckCircle2 size={16} />
                        <span className="capitalize">
                          {project.status === 'completed'
                            ? 'Project completed'
                            : project.status === 'ongoing'
                              ? 'Currently in progress'
                              : 'Coming soon'}
                        </span>
                      </div>
                    </div>
                  </AnimatedCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="bg-white px-5 py-14 sm:px-6 sm:py-20 lg:px-8">
          <AnimatedSection className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#173B3A] px-6 py-12 text-center text-white sm:rounded-[2rem] sm:px-10 md:px-16 md:py-16">
              <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full border border-white/10" />

              <div className="relative mx-auto flex max-w-3xl flex-col items-center">
                <p className="text-xs font-bold uppercase tracking-[3px] text-[#F0A000]">
                  Be Part of Something Meaningful
                </p>

                <h2 className="mt-5 text-center font-normal text-3xl leading-tight sm:text-4xl md:text-6xl">
                  Have an Idea?
                  <span className="block text-[#F0A000]">
                    Let's Make It Happen.
                  </span>
                </h2>

                <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-white/75">
                  Have an idea, a passion or a desire to contribute?
                  Connect with Ignite Youth Community and help turn
                  possibilities into meaningful action.
                </p>

                <a
                  href="mailto:igniteyouthcommunitysf@gmail.com"
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F0A000] px-7 py-4 text-sm font-bold text-[#173B3A] transition hover:bg-white"
                >
                  Get in Touch
                  <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </AnimatedSection>
        </section>

                <Footer />
      </main>
    </div>
  )
}

export default Projects
