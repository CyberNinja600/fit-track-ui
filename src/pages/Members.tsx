import { Fragment, useState, type FormEvent } from 'react'
import { Layout } from '../components/Layout'
import { Badges, Btn, Field, Notice, PageHeader, Panel, Select, Table } from '../components/ui'
import { API_ENDPOINTS } from '../constants'
import { useAction, useList } from '../lib/useApi'
import { useAuthStore } from '../store/authStore'
import { usePermissions } from '../lib/usePermissions'
import type { Program } from '../features/programs/api/programs'
import type { Member, Trainer } from '../types'

const EMPTY = { name: '', username: '', email: '', password: '' }

export const Members = () => {
  const can = usePermissions()
  const providerId = useAuthStore((s) => s.user?.service_provider_id)
  const params = { service_provider_id: providerId }
  const members = useList<Member>(API_ENDPOINTS.MEMBERS, params, !!providerId)
  const canPickTrainer = can.assignTrainer || can.assignSubTrainer
  const trainers = useList<Trainer>(API_ENDPOINTS.TRAINERS, params, !!providerId && canPickTrainer)
  const programs = useList<Program>(API_ENDPOINTS.PROGRAM_LIST, undefined, can.assignProgram)
  const action = useAction()

  const [form, setForm] = useState(EMPTY)
  const [identifier, setIdentifier] = useState('')
  const [managing, setManaging] = useState<string | null>(null)

  const create = (e: FormEvent) => {
    e.preventDefault()
    action.mutate(
      { method: 'post', url: API_ENDPOINTS.MEMBERS, data: { ...form, service_provider_id: providerId } },
      { onSuccess: () => setForm(EMPTY) },
    )
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    action.mutate(
      { method: 'post', url: API_ENDPOINTS.ADD_TO_PROVIDER, data: { identifier, service_provider_id: providerId } },
      { onSuccess: () => setIdentifier('') },
    )
  }

  /** A dropdown that performs its request as soon as an option is chosen. */
  const assignSelect = (
    label: string,
    options: { id: number | string; name: string }[] | undefined,
    url: string,
    data: (id: number) => object,
  ) => (
    <Select label={label} value="" onChange={(e) => action.mutate({ method: 'post', url, data: data(Number(e.target.value)) })}>
      <option value="">Choose…</option>
      {options?.map((o) => (
        <option key={o.id} value={o.id}>{o.name}</option>
      ))}
    </Select>
  )

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader
          title="Members"
          subtitle="Members, trainers and program assignment"
          badge={members.data ? `${members.data.length} ${members.data.length === 1 ? 'member' : 'members'}` : undefined}
        />
        <Notice error={members.error ?? action.error} message={action.data?.message} />

        {providerId && can.createMember && (
          <Panel title="New member">
            <form onSubmit={create} className="grid gap-4 md:grid-cols-4">
              <Field label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Field label="Username" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
              <Field label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Field label="Password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <Btn type="submit" tone="primary" disabled={action.isPending} className="md:col-start-4">Create member</Btn>
            </form>
          </Panel>
        )}

        {providerId && can.addMember && (
          <Panel title="Add an existing member">
            <form onSubmit={add} className="flex items-end gap-3">
              <div className="flex-1">
                <Field label="Username or email" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
              </div>
              <Btn type="submit" disabled={action.isPending}>Add member</Btn>
            </form>
          </Panel>
        )}

        {providerId && (
          <Table head={['Name', 'Username', 'Trainers', 'Services', '']} empty={members.isLoading ? 'Loading…' : !members.data?.length && 'No members yet.'}>
            {members.data?.map((member) => {
              const memberId = Number(member.id)
              return (
                <Fragment key={member.id}>
                  <tr>
                    <td>{member.name}</td>
                    <td>{member.username}</td>
                    <td>
                      {member.trainers.map((t) => (t.is_primary ? t.name : `${t.name} (sub)`)).join(', ') || '—'}
                    </td>
                    <td><Badges items={member.roles} /></td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {(canPickTrainer || can.assignProgram) && (
                          <Btn onClick={() => setManaging(managing === member.id ? null : member.id)}>Assign</Btn>
                        )}
                        {can.removeMember && (
                          <Btn
                            onClick={() =>
                              window.confirm(`Remove ${member.name} from this provider?`) &&
                              action.mutate({ method: 'post', url: API_ENDPOINTS.REMOVE_FROM_PROVIDER, data: { user_id: memberId } })
                            }
                          >
                            Remove
                          </Btn>
                        )}
                        {can.deleteMember && (
                          <Btn
                            tone="danger"
                            onClick={() =>
                              window.confirm(`Permanently delete ${member.name}'s account?`) &&
                              action.mutate({ method: 'delete', url: `${API_ENDPOINTS.MEMBERS}/${member.id}` })
                            }
                          >
                            Delete
                          </Btn>
                        )}
                      </div>
                    </td>
                  </tr>
                  {managing === member.id && (
                    <tr>
                      <td colSpan={5}>
                        <div className="grid gap-4 md:grid-cols-3">
                          {can.assignTrainer &&
                            assignSelect('Primary trainer', trainers.data, API_ENDPOINTS.ASSIGN_TRAINER, (id) => ({ member_id: memberId, trainer_id: id }))}
                          {can.assignSubTrainer &&
                            assignSelect('Add sub-trainer', trainers.data, API_ENDPOINTS.ASSIGN_SUB_TRAINER, (id) => ({ member_id: memberId, sub_trainer_id: id }))}
                          {can.assignProgram &&
                            assignSelect('Assign program', programs.data, API_ENDPOINTS.ASSIGN_PROGRAM, (id) => ({ member_id: memberId, program_id: id }))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </Table>
        )}
      </div>
    </Layout>
  )
}
