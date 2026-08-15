import { buttonClass } from '../lib/styles'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { Layout } from '../components/Layout'
import { Badge, Badges, Panel } from '../components/ui'
import { API_ENDPOINTS, ROUTES, USER_TYPE_LABELS } from '../constants'
import { useList } from '../lib/useApi'
import { usePermissions } from '../lib/usePermissions'
import { useAuthStore } from '../store/authStore'
import type { Program, ProgramDetails } from '../features/programs/api/programs'
import type { Member, ServiceProvider, User } from '../types'

interface Metric {
  label: string
  value: number | string
  note?: string
  tone?: string
}

export const Dashboard = () => {
  const user = useAuthStore((s) => s.user)
  const can = usePermissions()
  const params = { service_provider_id: user?.service_provider_id }

  // Each request only runs for users the API would let make it.
  const programs = useList<Program>(API_ENDPOINTS.PROGRAM_LIST, undefined, can.programs)
  const enrollments = useList<ProgramDetails>(API_ENDPOINTS.ENROLLMENTS, undefined, can.isMember)
  const members = useList<Member>(API_ENDPOINTS.MEMBERS, params, can.members)
  const staff = useList<User>(API_ENDPOINTS.STAFF, can.isSuperAdmin ? undefined : params, can.staff)
  const fitTrackUsers = useList<User>(API_ENDPOINTS.FITTRACK_USERS, undefined, can.fitTrackUsers)
  const providers = useList<ServiceProvider>(API_ENDPOINTS.SERVICE_PROVIDERS, undefined, can.serviceProviders)

  const locked = (list?: User[]) => list?.filter((u) => u.is_locked).length ?? 0
  const lockNote = (list?: User[]) => ({ note: `${locked(list)} locked`, tone: locked(list) ? 'text-danger' : 'text-muted' })
  const unassigned = members.data?.filter((m) => !m.trainers.length) ?? []
  const progress = enrollments.data?.length
    ? Math.round(enrollments.data.reduce((sum, e) => sum + Number(e.completion_status ?? 0), 0) / enrollments.data.length)
    : 0

  const metrics: Metric[] = [
    can.serviceProviders && { label: 'Service providers', value: providers.data?.length ?? '–' },
    can.fitTrackUsers && { label: 'FitTrack users', value: fitTrackUsers.data?.length ?? '–', ...lockNote(fitTrackUsers.data) },
    can.staff && { label: 'Staff', value: staff.data?.length ?? '–', ...lockNote(staff.data) },
    can.members && {
      label: 'Members',
      value: members.data?.length ?? '–',
      note: `${unassigned.length} without trainer`,
      tone: unassigned.length ? 'text-warning' : 'text-success',
    },
    can.programs && { label: 'Programs', value: programs.data?.length ?? '–' },
    can.isMember && { label: 'Average progress', value: `${progress}%` },
    { label: 'Your roles', value: user?.roles.length ?? 0 },
  ]
    .filter((m): m is Metric => Boolean(m))
    .slice(0, 5)

  const actions: { label: string; hint: string; to: string; icon: IconName; show: boolean }[] = [
    { label: 'Assign Roles', hint: 'Manage FitTrack Admin user roles', to: ROUTES.ASSIGN_ROLES, icon: 'shield', show: can.fitTrackUsers },
    { label: 'Master Login', hint: 'Login to any user via provider code and username', to: ROUTES.MASTER_LOGIN, icon: 'key', show: can.masterLogin },
    { label: 'Programs & Workouts', hint: 'View training programs', to: ROUTES.PROGRAMS, icon: 'dumbbell', show: can.programs },
    { label: 'Create New Program', hint: 'Initialize a new training program', to: ROUTES.CREATE_PROGRAM, icon: 'plus', show: can.managePrograms },
    { label: 'Staff', hint: 'Accounts, roles and access', to: ROUTES.STAFF, icon: 'users', show: can.staff },
    { label: 'Members', hint: 'Trainers and program assignment', to: ROUTES.MEMBERS, icon: 'user', show: can.members },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const provider = user?.service_provider

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{greeting}, {user?.name ?? 'there'}</h1>
            <p className="mt-1 text-[13px] text-muted">{user?.email}{user && ` · ${USER_TYPE_LABELS[user.user_type]}`}</p>
          </div>
          <Badge tone="success">● {can.isSuperAdmin ? 'Super Admin active' : 'System connected'}</Badge>
        </div>

        {/* One container split by hairlines: the 1px gap shows the border colour behind the cells. */}
        <dl className="flex flex-wrap gap-px overflow-hidden rounded-xl border bg-[var(--border-default)]">
          {metrics.map((metric) => (
            <div key={metric.label} className="min-w-40 flex-1 bg-surface p-4">
              <dt className="text-xs text-secondary">{metric.label}</dt>
              <dd className="mt-1.5 flex items-baseline justify-between gap-2 tabular-nums">
                <span className="text-xl font-semibold">{metric.value}</span>
                {metric.note && <span className={`text-[11px] ${metric.tone}`}>{metric.note}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <section>
              <h2 className="mb-2 text-xs font-medium text-muted">Quick actions</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {actions.filter((a) => a.show).map((action) => (
                  <Link key={action.label} to={action.to} className="flex items-center gap-3 rounded-xl border bg-surface p-4 hover:border-strong">
                    <span className="rounded-lg bg-surface-subtle p-2 text-secondary"><Icon name={action.icon} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{action.label}</span>
                      <span className="block text-xs text-muted">{action.hint}</span>
                    </span>
                    <Icon name="arrow-right" className="text-muted" />
                  </Link>
                ))}
                {!actions.some((a) => a.show) && <p className="text-[13px] text-muted">No actions for your roles yet.</p>}
              </div>
            </section>

            {can.programs && (
              <Panel title="Recent programs" aside={<Link to={ROUTES.PROGRAMS} className="text-xs text-link">View all</Link>}>
                <ul className="divide-y divide-[var(--border-default)]">
                  {programs.data?.slice(0, 5).map((program) => (
                    <li key={program.id}>
                      <Link to={`${ROUTES.PROGRAMS}/${program.id}`} className="flex items-center justify-between gap-3 py-2 text-[13px] hover:text-link">
                        <span className="truncate">{program.name}</span>
                        <Icon name="chevron-right" className="text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
                {programs.data?.length === 0 && <p className="text-[13px] text-muted">No programs yet.</p>}
              </Panel>
            )}

            {can.assignTrainer && unassigned.length > 0 && (
              <div className="flex items-center gap-3 rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-[13px]">
                <Icon name="activity" className="text-warning" />
                <p className="flex-1">{unassigned.length} member{unassigned.length > 1 ? 's have' : ' has'} no trainer yet.</p>
                <Link to={ROUTES.MEMBERS} className={buttonClass()}>Assign</Link>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <Panel title="Service provider">
              <p className="text-[13px] font-medium">{provider ? `${provider.name} (${provider.code})` : 'Unassigned'}</p>
              <p className="mt-1 text-xs text-muted">Tenant identifier and operational configuration.</p>
              <div className="mt-3 flex gap-1">
                <Badge tone={provider ? 'success' : 'neutral'}>{provider ? 'Tenant active' : 'No tenant'}</Badge>
                {provider?.is_diet_enabled && <Badge>Diet</Badge>}
                {provider?.is_billing_enabled && <Badge>Billing</Badge>}
              </div>
            </Panel>
            <Panel title="My assigned roles">
              {user?.roles.length ? <Badges items={user.roles} /> : <p className="text-[13px] text-muted">No special roles assigned.</p>}
            </Panel>
            <Panel title="Master login">
              <p className="text-xs text-muted">Cross-provider proxy login for administrative support.</p>
              <div className="mt-3 flex items-center justify-between">
                <Badge tone={can.masterLogin ? 'success' : 'neutral'}>{can.masterLogin ? 'Authorized' : 'Restricted'}</Badge>
                {can.masterLogin ? (
                  <Link to={ROUTES.MASTER_LOGIN} className="text-xs text-link">Open terminal</Link>
                ) : (
                  <span className="text-xs text-muted">Requires Master Login role</span>
                )}
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </Layout>
  )
}
