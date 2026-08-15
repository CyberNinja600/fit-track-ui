import { useState, type FormEvent } from 'react'
import { Layout } from '../components/Layout'
import { Badges, Btn, Field, Notice, PageHeader, Panel, RoleChecklist, Table } from '../components/ui'
import { API_ENDPOINTS, STAFF_ROLES } from '../constants'
import { useAction, useList } from '../lib/useApi'
import { useAuthStore } from '../store/authStore'
import type { RoleTemplate } from '../types'

const EMPTY = { id: undefined as number | undefined, name: '', roles: [] as string[] }

export const RoleTemplates = () => {
  const providerId = useAuthStore((s) => s.user?.service_provider_id)
  const templates = useList<RoleTemplate>(API_ENDPOINTS.ROLE_TEMPLATES, { service_provider_id: providerId }, !!providerId)
  const action = useAction()
  const [form, setForm] = useState(EMPTY)

  const save = (e: FormEvent) => {
    e.preventDefault()
    const { id, name, roles } = form
    action.mutate(
      id
        ? { method: 'put', url: `${API_ENDPOINTS.ROLE_TEMPLATES}/${id}`, data: { name, roles } }
        : { method: 'post', url: API_ENDPOINTS.ROLE_TEMPLATES, data: { name, roles, service_provider_id: providerId } },
      { onSuccess: () => setForm(EMPTY) },
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader title="Role Templates" subtitle="Reusable sets of staff roles" />
        <Notice error={templates.error ?? action.error} message={action.data?.message} />

        {providerId && (
          <>
            <Panel title={form.id ? 'Edit template' : 'New template'}>
              <form onSubmit={save} className="space-y-4">
                <Field label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <RoleChecklist roles={STAFF_ROLES} selected={form.roles} onChange={(roles) => setForm({ ...form, roles })} />
                <div className="flex gap-2">
                  <Btn type="submit" tone="primary" disabled={!form.roles.length || action.isPending}>Save template</Btn>
                  {form.id && <Btn onClick={() => setForm(EMPTY)}>Cancel</Btn>}
                </div>
              </form>
            </Panel>

            <Table head={['Name', 'Roles', '']} empty={templates.isLoading ? 'Loading…' : !templates.data?.length && 'No templates yet.'}>
              {templates.data?.map((template) => (
                <tr key={template.id}>
                  <td>{template.name}</td>
                  <td><Badges items={template.roles} /></td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Btn onClick={() => setForm({ id: template.id, name: template.name, roles: template.roles })}>Edit</Btn>
                      <Btn
                        tone="danger"
                        onClick={() =>
                          window.confirm(`Delete ${template.name}?`) &&
                          action.mutate({ method: 'delete', url: `${API_ENDPOINTS.ROLE_TEMPLATES}/${template.id}` })
                        }
                      >
                        Delete
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </>
        )}
      </div>
    </Layout>
  )
}
