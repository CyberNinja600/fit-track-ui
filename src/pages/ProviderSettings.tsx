import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import { Layout } from '../components/Layout'
import { useProviderScope } from '../components/ProviderScope'
import { Btn, Field, Notice, PageHeader, Panel } from '../components/ui'
import { API_ENDPOINTS } from '../constants'
import { useAction } from '../lib/useApi'
import type { ServiceProvider } from '../types'

const SettingsForm = ({ provider }: { provider: ServiceProvider }) => {
  const action = useAction()
  const [form, setForm] = useState({
    name: provider.name,
    location: provider.location ?? '',
    description: provider.description ?? '',
  })
  const isAdminProvider = provider.type === 'fittrack_admin'

  const save = (e: FormEvent) => {
    e.preventDefault()
    action.mutate({ method: 'put', url: API_ENDPOINTS.PROVIDER_CONFIG(String(provider.id)), data: form })
  }

  return (
    <Panel title={provider.code}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Gym name" required disabled={isAdminProvider} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Field label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <Field label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <Notice error={action.error} message={action.data?.message} />
        <Btn type="submit" tone="primary" disabled={action.isPending}>Save</Btn>
      </form>
    </Panel>
  )
}

export const ProviderSettings = () => {
  const { providerId, picker } = useProviderScope()
  const url = API_ENDPOINTS.PROVIDER_CONFIG(String(providerId))
  const provider = useQuery({
    queryKey: [url],
    queryFn: async () => (await apiClient.get<{ data: ServiceProvider }>(url)).data.data,
    enabled: !!providerId,
    retry: false,
  })

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader title="Gym Settings" subtitle="Name, location and description" />
        {picker}
        <Notice error={provider.error} />
        {provider.data && <SettingsForm key={provider.data.id} provider={provider.data} />}
      </div>
    </Layout>
  )
}
