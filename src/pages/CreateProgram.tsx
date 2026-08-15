import { useState } from 'react'
import { Layout } from '../components/Layout'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useAuthStore } from '../store/authStore'
import { programsApi } from '../features/programs/api/programs'
import { Icon } from '../components/Icon'
import { Btn, Field, Notice, PageHeader, Panel, TextField } from '../components/ui'

export const CreateProgram = () => {
  const navigate = useNavigate()
  const isFtrackFtk = useAuthStore((s) => s.isFitTrackAdminUser())
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Program name is required.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await programsApi.create({ name, description })
      const createdId = res.data?.id
      if (createdId) {
        navigate(`${ROUTES.PROGRAMS}/${createdId}`)
      } else {
        navigate(ROUTES.PROGRAMS)
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create program.')
    } finally {
      setLoading(false)
    }
  }

  if (isFtrackFtk) {
    return (
      <Layout>
        <Notice error={{ message: 'Programs cannot be created under the FitTrack Admin Provider (FTRACK-FTK).' }} />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-4">
        <PageHeader title="Create training program" subtitle="Start a new program for your gym" />
        <Panel>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Notice error={error ? { message: error } : undefined} />
            <Field label="Program name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Advanced Hypertrophy 2026" />
            <TextField label="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Program overview and training goals…" />
            <div className="flex justify-end gap-2">
              <Btn onClick={() => navigate(ROUTES.PROGRAMS)}>Cancel</Btn>
              <Btn type="submit" tone="primary" disabled={loading}>
                <Icon name="plus" /> {loading ? 'Creating…' : 'Create program'}
              </Btn>
            </div>
          </form>
        </Panel>
      </div>
    </Layout>
  )
}
