import { Fragment, useState, type FormEvent } from 'react'
import { Layout } from '../components/Layout'
import { useProviderScope } from '../components/ProviderScope'
import { Badge, Badges, Btn, Field, Notice, PageHeader, Panel, RoleChecklist, Select, Table } from '../components/ui'
import { API_ENDPOINTS, STAFF_ROLES } from '../constants'
import { useAction, useList } from '../lib/useApi'
import { usePermissions } from '../lib/usePermissions'
import { useAuthStore } from '../store/authStore'
import type { RoleTemplate, User } from '../types'

const EMPTY = { name: '', username: '', email: '', password: '' }

const StaffManager = ({ providerId, staff }: { providerId: number; staff: ReturnType<typeof useList<User>> }) => {
  const can = usePermissions()
  const me = useAuthStore((s) => s.user)
  const params = { service_provider_id: providerId }
  const templates = useList<RoleTemplate>(API_ENDPOINTS.ROLE_TEMPLATES, params, can.assignRoles)
  const action = useAction()

  const [form, setForm] = useState(EMPTY)
  const [newRoles, setNewRoles] = useState<string[]>([])
  const [editing, setEditing] = useState<{ id: string; roles: string[]; password: string } | null>(null)

  const create = (e: FormEvent) => {
    e.preventDefault()
    action.mutate(
      {
        method: 'post',
        url: API_ENDPOINTS.STAFF,
        data: { ...form, service_provider_id: providerId, ...(newRoles.length ? { roles: newRoles } : {}) },
      },
      {
        onSuccess: () => {
          setForm(EMPTY)
          setNewRoles([])
        },
      },
    )
  }

  const templateSelect = (apply: (roles: string[]) => void) =>
    !!templates.data?.length && (
      <Select
        label="Apply role template"
        value=""
        onChange={(e) => {
          const template = templates.data?.find((t) => String(t.id) === e.target.value)
          if (template) apply(template.roles)
        }}
      >
        <option value="">Choose…</option>
        {templates.data.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </Select>
    )

  return (
      <div className="space-y-6">
        <Notice error={staff.error ?? action.error} message={action.data?.message} />

        {can.createStaff && (
          <Panel title="New staff">
            <form onSubmit={create} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-4">
                <Field label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Field label="Username" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
                <Field label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Field label="Password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              {can.assignRoles && (
                <>
                  {templateSelect(setNewRoles)}
                  <RoleChecklist roles={STAFF_ROLES} selected={newRoles} onChange={setNewRoles} />
                </>
              )}
              <Btn type="submit" tone="primary" disabled={action.isPending}>Create staff</Btn>
            </form>
          </Panel>
        )}

          <Table head={['Name', 'Username', 'Roles', 'Status', '']} empty={staff.isLoading ? 'Loading…' : !staff.data?.length && 'No staff yet.'}>
            {staff.data?.map((user) => {
              const isMe = user.id === me?.id
              const url = `${API_ENDPOINTS.STAFF}/${user.id}`
              return (
                <Fragment key={user.id}>
                  <tr>
                    <td>{user.name}</td>
                    <td>{user.username}</td>
                    <td><Badges items={user.roles} /></td>
                    <td><Badge tone={user.is_locked ? 'danger' : 'success'}>{user.is_locked ? 'Locked' : 'Active'}</Badge></td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {(can.assignRoles || can.resetPassword) && (
                          <Btn onClick={() => setEditing(editing?.id === user.id ? null : { id: user.id, roles: user.roles, password: '' })}>
                            Manage
                          </Btn>
                        )}
                        {can.lockStaff && !isMe && (
                          <Btn onClick={() => action.mutate({ method: 'post', url: `${url}/${user.is_locked ? 'unlock' : 'lock'}` })}>
                            {user.is_locked ? 'Unlock' : 'Lock'}
                          </Btn>
                        )}
                        {can.deleteStaff && !isMe && (
                          <Btn tone="danger" onClick={() => window.confirm(`Delete ${user.name}?`) && action.mutate({ method: 'delete', url })}>
                            Delete
                          </Btn>
                        )}
                      </div>
                    </td>
                  </tr>
                  {editing?.id === user.id && (
                    <tr>
                      <td colSpan={5} className="space-y-4">
                        {can.assignRoles && !isMe && (
                          <>
                            {templateSelect((roles) => setEditing({ ...editing, roles }))}
                            <RoleChecklist roles={STAFF_ROLES} selected={editing.roles} onChange={(roles) => setEditing({ ...editing, roles })} />
                            <Btn tone="primary" onClick={() => action.mutate({ method: 'put', url, data: { roles: editing.roles } })}>
                              Save roles
                            </Btn>
                          </>
                        )}
                        {can.resetPassword && (
                          <form
                            className="flex items-end gap-3"
                            onSubmit={(e) => {
                              e.preventDefault()
                              action.mutate(
                                { method: 'post', url: `${url}/reset-password`, data: { password: editing.password } },
                                { onSuccess: () => setEditing(null) },
                              )
                            }}
                          >
                            <Field label="New password" type="password" required minLength={6} value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} />
                            <Btn type="submit">Reset password</Btn>
                          </form>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </Table>
      </div>
  )
}

export const Staff = () => {
  const { providerId, picker } = useProviderScope({ gymsOnly: true })
  const staff = useList<User>(API_ENDPOINTS.STAFF, { service_provider_id: providerId }, !!providerId)

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader
          title="Staff"
          subtitle="Staff accounts, roles and access"
          badge={staff.data ? `${staff.data.length} staff` : undefined}
        />
        {picker}
        {/* Keyed so form input and messages never carry over to another provider. */}
        {providerId && <StaffManager key={providerId} providerId={providerId} staff={staff} />}
      </div>
    </Layout>
  )
}
