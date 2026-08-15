import { ROUTES } from '../constants'
import { useState, useEffect } from 'react'
import { Layout } from '../components/Layout'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { usePermissions } from '../lib/usePermissions'
import { programsApi, type Program } from '../features/programs/api/programs'
import { Icon } from '../components/Icon'
import { Btn, Field, Notice, PageHeader, Panel, TextField } from '../components/ui'

export const ProgramDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { managePrograms } = usePermissions()
  const [program, setProgram] = useState<Program | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Edit modal state
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    const fetchProgram = async () => {
      try {
        const res = await programsApi.getById(Number(id))
        setProgram(res.data)
        setName(res.data.name)
        setDescription(res.data.description || '')
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to load program details.')
      } finally {
        setLoading(false)
      }
    }
    fetchProgram()
  }, [id])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSaving(true)
    setError(null)
    try {
      const res = await programsApi.update({
        id: Number(id),
        name,
        description,
      })
      setProgram(res.data)
      setIsEditing(false)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update program.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this program?')) return
    try {
      await programsApi.delete(Number(id))
      navigate(ROUTES.PROGRAMS)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete program.')
    }
  }

  if (loading) {
    return (
      <Layout pageTitle={id ? `Program #${id}` : 'Program'}>
        <p className="py-24 text-center text-[13px] text-muted">Loading program details…</p>
      </Layout>
    )
  }

  return (
    <Layout pageTitle={program?.name ?? (id ? `Program #${id}` : 'Program')}>
      <div className="mx-auto max-w-4xl space-y-4">
        <Link to={ROUTES.PROGRAMS} className="inline-flex items-center gap-1.5 text-[13px] text-link">
          <Icon name="arrow-left" /> Programs
        </Link>
        <PageHeader title={program?.name ?? 'Program'} subtitle={`Program #${id}`}>
          {managePrograms && (
            <div className="flex gap-2">
              <Btn onClick={() => setIsEditing(!isEditing)}>
                <Icon name="edit" /> {isEditing ? 'Cancel edit' : 'Edit program'}
              </Btn>
              <Btn tone="danger" onClick={handleDelete}>
                <Icon name="trash" /> Delete
              </Btn>
            </div>
          )}
        </PageHeader>
        <Notice error={error ? { message: error } : undefined} />

        {isEditing ? (
          <Panel title="Edit program details">
            <form onSubmit={handleUpdate} className="space-y-4">
              <Field label="Program name" required value={name} onChange={(e) => setName(e.target.value)} />
              <TextField label="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
              <div className="flex justify-end">
                <Btn type="submit" tone="primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Btn>
              </div>
            </form>
          </Panel>
        ) : (
          <Panel title="Overview">
            <p className="text-[13px] leading-relaxed text-secondary">{program?.description || 'No description provided.'}</p>
            <dl className="mt-4 grid grid-cols-2 gap-4 border-t pt-4 tabular-nums">
              <div>
                <dt className="text-xs text-muted">Enrollment code</dt>
                <dd className="mt-1 text-[13px] font-medium">{program?.enrollment_code}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Created by admin</dt>
                <dd className="mt-1 text-[13px] font-medium">ID: {program?.created_by}</dd>
              </div>
            </dl>
          </Panel>
        )}
      </div>
    </Layout>
  )
}
