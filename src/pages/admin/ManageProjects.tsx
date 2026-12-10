
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Image as ImageIcon,
  RefreshCw,
  FolderOpen,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

const wings = [
  'Ideation',
  'Documentation',
  'Social Media',
  'Information Technology',
  'Skill Development',
  'Events',
  'Model United Nations',
  'Fine Arts',
  'Innovation',
  'Literary',
  'Commerce',
  'Humanities',
  'Environmental Wellness',
  'Legal',
]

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

type ProjectForm = {
  title: string
  description: string
  objectives: string
  outcomes: string
  wing: string
  status: 'upcoming' | 'ongoing' | 'completed'
  cover_image_url: string
  start_date: string
  end_date: string
  is_published: boolean
}

const emptyForm: ProjectForm = {
  title: '',
  description: '',
  objectives: '',
  outcomes: '',
  wing: wings[0],
  status: 'upcoming',
  cover_image_url: '',
  start_date: '',
  end_date: '',
  is_published: false,
}

function ManageProjects() {
  const navigate = useNavigate()

  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<ProjectForm>(emptyForm)

  const checkAdmin = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      navigate('/admin', { replace: true })
      return false
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError || !admin) {
      await supabase.auth.signOut()
      navigate('/admin', { replace: true })
      return false
    }

    return true
  }, [navigate])

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const allowed = await checkAdmin()
      if (!allowed) return

      const { data, error: queryError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (queryError) throw queryError

      setProjects((data || []) as Project[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load projects.')
    } finally {
      setLoading(false)
    }
  }, [checkAdmin])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  function updateField<K extends keyof ProjectForm>(
    field: K,
    value: ProjectForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function openNewProject() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setSuccess('')
    setFormOpen(true)
  }

  function openEditProject(project: Project) {
    setEditingId(project.id)
    setForm({
      title: project.title,
      description: project.description,
      objectives: project.objectives || '',
      outcomes: project.outcomes || '',
      wing: project.wing,
      status: project.status,
      cover_image_url: project.cover_image_url || '',
      start_date: project.start_date || '',
      end_date: project.end_date || '',
      is_published: project.is_published,
    })
    setError('')
    setSuccess('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.title.trim() || !form.description.trim()) {
      setError('Please enter a project title and description.')
      return
    }

    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError('The end date cannot be before the start date.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        objectives: form.objectives.trim() || null,
        outcomes: form.outcomes.trim() || null,
        wing: form.wing,
        status: form.status,
        cover_image_url: form.cover_image_url.trim() || null,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      }

      const result = editingId
        ? await supabase
            .from('projects')
            .update(payload)
            .eq('id', editingId)
        : await supabase.from('projects').insert(payload)

      if (result.error) throw result.error

      closeForm()
      setSuccess(editingId ? 'Project updated successfully.' : 'Project created successfully.')
      await loadProjects()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This cannot be undone.`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setSuccess('Project deleted successfully.')
    await loadProjects()
  }

  async function togglePublish(project: Project) {
    setError('')
    setSuccess('')

    const { error: updateError } = await supabase
      .from('projects')
      .update({
        is_published: !project.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq('id', project.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setSuccess(
      project.is_published
        ? 'Project moved to drafts.'
        : 'Project published successfully.',
    )

    await loadProjects()
  }

  function statusStyle(status: Project['status']) {
    if (status === 'ongoing') return 'bg-blue-100 text-blue-700'
    if (status === 'completed') return 'bg-green-100 text-green-700'
    return 'bg-amber-100 text-amber-700'
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] px-4 py-8 text-[#173B3A] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-[#596563] transition hover:text-[#008F8C]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#008F8C]">
              <FolderOpen size={16} />
              PROJECT MANAGEMENT
            </div>
            <h1 className="text-3xl font-bold">Manage Projects</h1>
            <p className="mt-2 text-sm text-[#596563]">
              Create, organise and publish IYC projects.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadProjects}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#173B3A]/15 bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={openNewProject}
              className="flex items-center gap-2 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#007B78]"
            >
              <Plus size={18} />
              Add Project
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mb-9 rounded-2xl border border-[#173B3A]/10 bg-white p-5 shadow-sm sm:p-8"
          >
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? 'Edit Project' : 'Create New Project'}
                </h2>
                <p className="mt-1 text-xs text-[#7B8984]">
                  Enter the project information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Project Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Enter project title"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the project..."
                  className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Responsible Wing *</label>
                <select
                  value={form.wing}
                  onChange={(e) => updateField('wing', e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                >
                  {wings.map((wing) => (
                    <option key={wing} value={wing}>{wing}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Project Status *</label>
                <select
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value as ProjectForm['status'])}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Objectives</label>
                <textarea
                  rows={3}
                  value={form.objectives}
                  onChange={(e) => updateField('objectives', e.target.value)}
                  placeholder="What does this project aim to achieve?"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">Outcomes</label>
                <textarea
                  rows={3}
                  value={form.outcomes}
                  onChange={(e) => updateField('outcomes', e.target.value)}
                  placeholder="What were or will be the expected results?"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <ImageIcon size={16} />
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={form.cover_image_url}
                  onChange={(e) => updateField('cover_image_url', e.target.value)}
                  placeholder="https://example.com/project-image.jpg"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
                {form.cover_image_url && (
                  <img
                    src={form.cover_image_url}
                    alt="Project preview"
                    className="mt-4 h-40 w-full rounded-xl border border-gray-200 object-cover sm:max-w-sm"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => updateField('start_date', e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => updateField('end_date', e.target.value)}
                  min={form.start_date || undefined}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#008F8C]"
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#F7F8F5] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => updateField('is_published', e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#008F8C]"
                />
                <span>
                  <span className="block text-sm font-bold">Publish this project</span>
                  <span className="mt-1 block text-xs leading-5 text-[#7B8984]">
                    Published projects will be visible on the public IYC website.
                    Leave unchecked to save as a draft.
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#008F8C] px-6 py-3 text-sm font-bold text-white hover:bg-[#007B78] disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Total Projects', value: projects.length },
            { label: 'Published', value: projects.filter((p) => p.is_published).length },
            { label: 'Ongoing', value: projects.filter((p) => p.status === 'ongoing').length },
            { label: 'Completed', value: projects.filter((p) => p.status === 'completed').length },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[#173B3A]/10 bg-white p-5">
              <p className="text-xs text-[#7B8984]">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center rounded-2xl border border-gray-200 bg-white py-20 text-[#008F8C]">
            <RefreshCw className="mr-3 animate-spin" size={20} />
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-20 text-center">
            <FolderOpen className="mx-auto mb-4 text-[#008F8C]" size={38} />
            <h3 className="font-bold">No projects yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Create your first IYC project to get started.
            </p>
            <button
              onClick={openNewProject}
              className="mt-5 rounded-xl bg-[#008F8C] px-5 py-3 text-sm font-bold text-white"
            >
              <Plus size={16} className="mr-1 inline" />
              Add First Project
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-[#173B3A]/10 bg-white shadow-sm"
              >
                {project.cover_image_url ? (
                  <img
                    src={project.cover_image_url}
                    alt={project.title}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-[#E5F3EF] text-[#008F8C]">
                    <FolderOpen size={42} />
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle(project.status)}`}>
                      {project.status}
                    </span>
                    <span className="rounded-full bg-[#E5F3EF] px-3 py-1 text-xs font-semibold text-[#008F8C]">
                      {project.wing}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold">{project.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#596563]">
                    {project.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold">
                    {project.is_published ? (
                      <span className="flex items-center gap-1 text-green-700">
                        <Eye size={15} /> Published
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-500">
                        <EyeOff size={15} /> Draft
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => openEditProject(project)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E5F3EF] px-3 py-2.5 text-xs font-bold text-[#008F8C] hover:bg-[#d5ebe4]"
                    >
                      <Pencil size={14} /> Edit
                    </button>

                    <button
                      onClick={() => togglePublish(project)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50"
                    >
                      {project.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      {project.is_published ? 'Unpublish' : 'Publish'}
                    </button>

                    <button
                      onClick={() => deleteProject(project)}
                      className="flex items-center justify-center rounded-lg border border-red-100 px-3 py-2.5 text-red-600 hover:bg-red-50"
                      title="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ManageProjects
