import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Plus, Pencil, Trash2, X, Save, Image as ImageIcon,
  RefreshCw, Eye, EyeOff, Upload, AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type GalleryImage = {
  id: string
  title: string
  description: string | null
  category: string
  image_path: string
  image_url: string
  event_date: string | null
  display_order: number
  is_published: boolean
  created_at: string
}

type GalleryForm = {
  title: string
  description: string
  category: string
  event_date: string
  display_order: number
  is_published: boolean
}

const emptyForm: GalleryForm = {
  title: '',
  description: '',
  category: 'events',
  event_date: '',
  display_order: 0,
  is_published: false,
}

const bucket = 'gallery-images'
const maxFileSize = 10 * 1024 * 1024
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

function ManageGallery() {
  const navigate = useNavigate()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<GalleryForm>(emptyForm)
  const [file, setFile] = useState<File | null>(null)

  const checkAdmin = useCallback(async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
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

  const loadImages = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      if (!(await checkAdmin())) return

      const { data, error: queryError } = await supabase
        .from('gallery_images')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (queryError) throw queryError
      setImages((data || []) as GalleryImage[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load Gallery.')
    } finally {
      setLoading(false)
    }
  }, [checkAdmin])

  useEffect(() => {
    loadImages()
  }, [loadImages])

  function updateField<K extends keyof GalleryForm>(field: K, value: GalleryForm[K]) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function openNew() {
    setEditingId(null)
    setForm(emptyForm)
    setFile(null)
    setError('')
    setSuccess('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openEdit(item: GalleryImage) {
    setEditingId(item.id)
    setForm({
      title: item.title,
      description: item.description || '',
      category: item.category,
      event_date: item.event_date || '',
      display_order: item.display_order,
      is_published: item.is_published,
    })
    setFile(null)
    setError('')
    setSuccess('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm)
    setFile(null)
  }

  async function uploadImage(selectedFile: File) {
    if (!allowedTypes.includes(selectedFile.type)) {
      throw new Error('Choose a JPEG, PNG or WebP image.')
    }
    if (selectedFile.size > maxFileSize) {
      throw new Error('Image must be 10 MB or smaller.')
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) throw new Error('Your session has expired.')

    const extension = selectedFile.type === 'image/jpeg'
      ? 'jpg'
      : selectedFile.type === 'image/png' ? 'png' : 'webp'

    const path = `${user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, selectedFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: selectedFile.type,
      })

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return { path, url: data.publicUrl }
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.title.trim()) {
      setError('Please enter an image title.')
      return
    }

    if (!editingId && !file) {
      setError('Please select an image to upload.')
      return
    }

    setSaving(true)
    let uploadedPath: string | null = null

    try {
      let imagePath = ''
      let imageUrl = ''

      if (editingId) {
        const existing = images.find((item) => item.id === editingId)
        if (!existing) throw new Error('Gallery record not found.')
        imagePath = existing.image_path
        imageUrl = existing.image_url
      }

      if (file) {
        const uploaded = await uploadImage(file)
        uploadedPath = uploaded.path
        imagePath = uploaded.path
        imageUrl = uploaded.url
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category,
        event_date: form.event_date || null,
        display_order: Number(form.display_order) || 0,
        is_published: form.is_published,
        image_path: imagePath,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      }

      const result = editingId
        ? await supabase.from('gallery_images').update(payload).eq('id', editingId)
        : await supabase.from('gallery_images').insert(payload)

      if (result.error) throw result.error

      if (editingId && file) {
        const previous = images.find((item) => item.id === editingId)
        if (previous?.image_path) {
          const { error: cleanupError } = await supabase.storage
            .from(bucket).remove([previous.image_path])
          if (cleanupError) {
            setSuccess('Gallery saved, but the previous image could not be removed from Storage.')
          }
        }
      }

      if (uploadedPath) uploadedPath = null
      closeForm()
      await loadImages()
      setSuccess((current) => current || (editingId ? 'Gallery image updated.' : 'Gallery image uploaded.'))
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage.from(bucket).remove([uploadedPath])
      }
      setError(err instanceof Error ? err.message : 'Could not save Gallery image.')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(item: GalleryImage) {
    setError('')
    setSuccess('')

    const { error: updateError } = await supabase
      .from('gallery_images')
      .update({
        is_published: !item.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq('id', item.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setSuccess(item.is_published ? 'Image unpublished.' : 'Image published.')
    await loadImages()
  }

  async function deleteImage(item: GalleryImage) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return

    setError('')
    setSuccess('')

    const { error: deleteError } = await supabase
      .from('gallery_images')
      .delete()
      .eq('id', item.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    const { error: storageError } = await supabase.storage
      .from(bucket)
      .remove([item.image_path])

    await loadImages()

    if (storageError) {
      setError(`Record deleted, but Storage cleanup failed: ${storageError.message}`)
    } else {
      setSuccess('Gallery image deleted.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#173B3A]">
      <header className="border-b border-[#173B3A]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center gap-2 text-sm font-semibold text-[#596563] hover:text-[#008F8C]"
          >
            <ArrowLeft size={18} /> Dashboard
          </button>
          <span className="text-sm font-bold">IYC Admin · Gallery</span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#008F8C]">
              CONTENT MANAGEMENT
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">Gallery Manager</h1>
            <p className="mt-2 text-sm text-[#7B8984]">
              Upload, organise and publish IYC photographs.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadImages}
              disabled={loading}
              className="flex items-center gap-2 rounded-full border border-[#173B3A]/15 bg-white px-4 py-3 text-sm font-semibold hover:bg-[#F7F8F5]"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={openNew}
              className="flex items-center gap-2 rounded-full bg-[#008F8C] px-5 py-3 text-sm font-bold text-white hover:bg-[#007773]"
            >
              <Plus size={17} /> Add Image
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {formOpen && (
          <form onSubmit={handleSave} className="mb-10 rounded-3xl border border-[#173B3A]/10 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {editingId ? 'Edit Gallery Image' : 'Upload Gallery Image'}
              </h2>
              <button type="button" onClick={closeForm} aria-label="Close form">
                <X />
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="text-sm font-semibold">
                Image title *
                <input
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  maxLength={150}
                  className="mt-2 w-full rounded-xl border border-[#173B3A]/15 px-4 py-3 font-normal outline-none focus:border-[#008F8C]"
                  placeholder="Enter image title"
                />
              </label>

              <label className="text-sm font-semibold">
                Category *
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#173B3A]/15 bg-white px-4 py-3 font-normal"
                >
                  <option value="events">Events</option>
                  <option value="initiatives">Initiatives</option>
                  <option value="projects">Projects</option>
                  <option value="community">Community</option>
                </select>
              </label>

              <label className="text-sm font-semibold md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className="mt-2 w-full rounded-xl border border-[#173B3A]/15 px-4 py-3 font-normal"
                  placeholder="Add a short description"
                />
              </label>

              <label className="text-sm font-semibold">
                Event / Photo date
                <input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => updateField('event_date', e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#173B3A]/15 px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold">
                Display order
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(e) => updateField('display_order', Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-[#173B3A]/15 px-4 py-3 font-normal"
                />
              </label>

              <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => updateField('is_published', e.target.checked)}
                  className="h-4 w-4 accent-[#008F8C]"
                />
                Publish image on public Gallery
              </label>

              <label className="text-sm font-semibold md:col-span-2">
                Image file {editingId ? '(optional — select to replace)' : '*'}
                <span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#008F8C]/40 bg-[#F7F8F5] p-5 text-sm font-normal">
                  <Upload className="text-[#008F8C]" />
                  <span>{file ? file.name : 'Choose JPEG, PNG or WebP · Maximum 10 MB'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required={!editingId}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </span>
              </label>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
              >
                <Save size={17} /> {saving ? 'Saving...' : 'Save Image'}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-full border border-[#173B3A]/15 px-6 py-3 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">All Gallery Images</h2>
          <span className="text-sm text-[#7B8984]">{images.length} images</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-[#7B8984]">Loading Gallery...</div>
        ) : images.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#173B3A]/20 bg-white px-6 py-20 text-center">
            <ImageIcon size={42} className="mx-auto text-[#008F8C]/50" />
            <h3 className="mt-4 text-xl font-semibold">No images yet</h3>
            <p className="mt-2 text-sm text-[#7B8984]">Upload your first Gallery image to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-[#173B3A]/10 bg-white shadow-sm">
                <div className="relative aspect-[4/3] bg-[#F0F3F1]">
                  <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
                  <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold ${item.is_published ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {item.is_published ? 'PUBLISHED' : 'DRAFT'}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">{item.title}</h3>
                      <p className="mt-1 text-xs capitalize text-[#008F8C]">{item.category}</p>
                    </div>
                    <span className="text-xs text-[#7B8984]">#{item.display_order}</span>
                  </div>
                  {item.description && (
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#7B8984]">{item.description}</p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-[#173B3A]/10 pt-4">
                    <button onClick={() => openEdit(item)} className="flex items-center gap-1.5 rounded-lg bg-[#E5F3EF] px-3 py-2 text-xs font-bold text-[#008F8C]">
                      <Pencil size={14} /> Edit
                    </button>
                    <button onClick={() => togglePublish(item)} className="flex items-center gap-1.5 rounded-lg bg-[#F7F8F5] px-3 py-2 text-xs font-bold text-[#596563]">
                      {item.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      {item.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button onClick={() => deleteImage(item)} className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default ManageGallery
