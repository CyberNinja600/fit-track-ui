import { ROUTES } from '../../../constants'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/authStore'
import { apiClient } from '../../../api/client'
import { API_ENDPOINTS } from '../../../constants'
import { Btn, Field, Notice, Panel } from '../../../components/ui'

export const MasterLoginForm = () => {
  const [providerCode, setProviderCode] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { setTokens, setUser } = useAuthStore()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const response = await apiClient.post(API_ENDPOINTS.MASTER_LOGIN, {
        service_provider_code: providerCode,
        username: username,
      })
      // Replace the whole session: the app now acts as the target user.
      const { accessToken, refreshToken, user } = response.data.data
      setTokens(accessToken, refreshToken)
      setUser(user)
      queryClient.clear()

      navigate(ROUTES.DASHBOARD)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Master login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Panel title="Master access">
      <p className="mb-4 text-xs text-muted">Sign in as another user. To get back, log out and sign in again.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Notice error={error ? { message: error } : undefined} />
        <Field label="Service provider code" required value={providerCode} onChange={(e) => setProviderCode(e.target.value)} />
        <Field label="Username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        <Btn type="submit" tone="primary" disabled={isLoading} className="w-full py-2">
          {isLoading ? 'Signing in…' : 'Initiate master session'}
        </Btn>
      </form>
    </Panel>
  )
}
