import { useState, type FormEvent } from 'react'
import { Layout } from '../components/Layout'
import { Btn, Field, Notice, PageHeader, Panel, Table } from '../components/ui'
import { API_ENDPOINTS } from '../constants'
import { useAction, useList } from '../lib/useApi'
import { usePermissions } from '../lib/usePermissions'
import type { ServiceProvider } from '../types'

const EMPTY = { name: '', code: '', location: '', description: '' }
const SERVICES = [
  ['is_diet_enabled', 'Diet'],
  ['is_billing_enabled', 'Billing'],
] as const

export const ServiceProviders = () => {
  const { isSuperAdmin } = usePermissions()
  const providers = useList<ServiceProvider>(API_ENDPOINTS.SERVICE_PROVIDERS)
  const action = useAction()
  const [form, setForm] = useState(EMPTY)

  const create = (e: FormEvent) => {
    e.preventDefault()
    action.mutate(
      { method: 'post', url: API_ENDPOINTS.SERVICE_PROVIDERS, data: form },
      { onSuccess: () => setForm(EMPTY) },
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader title="Service Providers" subtitle="Create providers and enable their services" />
        <Notice error={providers.error ?? action.error} message={action.data?.message} />

        <Panel title="New provider">
          <form onSubmit={create} className="grid gap-4 md:grid-cols-4">
            <Field label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Field label="Code" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            <Field label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Field label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Btn type="submit" tone="primary" disabled={action.isPending} className="md:col-start-4">Create provider</Btn>
          </form>
        </Panel>

        <Table head={['Name', 'Code', 'Location', 'Services', '']} empty={providers.isLoading && 'Loading…'}>
          {providers.data?.map((provider) => (
            <tr key={provider.id}>
              <td>{provider.name}</td>
              <td>{provider.code}</td>
              <td>{provider.location}</td>
              <td>
                {provider.type === 'fittrack_admin' ? (
                  'Not available'
                ) : (
                  <div className="flex gap-4">
                    {SERVICES.map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                                                    checked={provider[key]}
                          disabled={action.isPending}
                          onChange={() =>
                            action.mutate({
                              method: 'put',
                              url: `${API_ENDPOINTS.SERVICE_PROVIDERS}/${provider.id}`,
                              data: { [key]: !provider[key] },
                            })
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                )}
              </td>
              <td className="text-right">
                {isSuperAdmin && provider.type !== 'fittrack_admin' && (
                  <Btn
                    tone="danger"
                    onClick={() =>
                      window.confirm(`Delete ${provider.name} and all of its users?`) &&
                      action.mutate({ method: 'delete', url: `${API_ENDPOINTS.SERVICE_PROVIDERS}/${provider.id}` })
                    }
                  >
                    Delete
                  </Btn>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </Layout>
  )
}
