import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { apiClient } from '../api/client'
import { API_ENDPOINTS, FITTRACK_ROLES, ROUTES } from '../constants'
import { useAuthStore } from '../store/authStore'
import type { ServiceProvider, User } from '../types'
import { useAction, useList } from '../lib/useApi'
import { usePermissions } from '../lib/usePermissions'
import { buttonClass } from '../lib/styles'
import { cn } from '../lib/utils'
import { Icon } from '../components/Icon'
import { Avatar, Btn, Field, Notice, PageHeader, Panel, Select } from '../components/ui'

interface LocationState {
  message?: string
}

type DirectoryTab = 'all' | 'admins' | 'inactive'
type SortKey = 'name' | 'username' | 'email'

const EMPTY_USER = { name: '', username: '', email: '', password: '' }
const isAdmin = (u: User) => u.roles.includes('Super Admin') || u.roles.includes('Service Provider Admin')

const csvCell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export const AssignRoles = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user: me, hasRole, isFitTrackAdminUser } = useAuthStore()
  const isFtrackAdmin = isFitTrackAdminUser()
  const isSuperAdmin = hasRole('Super Admin')
  const canAssignRoles = isFtrackAdmin && (isSuperAdmin || hasRole('User'))

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(
    (location.state as LocationState | null)?.message ?? null
  )

  const can = usePermissions()
  const providers = useList<ServiceProvider>(API_ENDPOINTS.SERVICE_PROVIDERS, undefined, can.serviceProviders)
  const action = useAction()
  const [form, setForm] = useState(EMPTY_USER)
  const [showPassword, setShowPassword] = useState(false)
  const [tab, setTab] = useState<DirectoryTab>('all')
  const [filterOpen, setFilterOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' })
  const [reload, setReload] = useState(0)

  const run = (config: Parameters<typeof action.mutate>[0], onDone?: () => void) => {
    setSuccess(null) // drop the message carried over from the role editor
    action.mutate(config, {
      onSuccess: () => {
        setReload((n) => n + 1)
        onDone?.()
      },
    })
  }

  useEffect(() => {
    if ((location.state as LocationState | null)?.message) {
      navigate(ROUTES.ASSIGN_ROLES, { replace: true, state: null })
    }
  }, [location.state, navigate])

  useEffect(() => {
    if (!canAssignRoles) return

    const fetchUsers = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await apiClient.get(API_ENDPOINTS.FITTRACK_USERS)
        const data: User[] = Array.isArray(res.data?.data) ? res.data.data : []
        setUsers(
          data.map((u) => ({
            ...u,
            roles: Array.isArray(u.roles) ? u.roles : [],
          }))
        )
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load users.')
        setUsers([])
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [canAssignRoles, reload])

  if (!canAssignRoles) {
    return (
      <Layout>
        <Notice error={{ message: 'Unauthorized. Only FitTrack Admin users with the Super Admin or User role can assign roles.' }} />
      </Layout>
    )
  }

  const superAdminCount = users.filter((u) => u.roles.includes('Super Admin')).length
  const adminUsers = users.filter(isAdmin)
  const inactiveUsers = users.filter((u) => u.is_locked)
  const activePct = users.length
    ? `${Math.round((users.filter((u) => !u.is_locked).length / users.length) * 100)}%`
    : '–'
  const stats = [
    { label: 'Total Users', value: loading || error ? '–' : users.length, icon: 'users' as const, iconClass: 'text-link' },
    { label: 'Super Admins', value: loading || error ? '–' : superAdminCount, icon: 'shield' as const, iconClass: 'text-secondary' },
    { label: 'Service Providers', value: can.serviceProviders && providers.data ? providers.data.length : '–', icon: 'building' as const, iconClass: 'text-link' },
    { label: 'Active Status', value: loading || error ? '–' : activePct, icon: 'check-circle' as const, iconClass: 'text-success' },
  ]

  const tabs: { key: DirectoryTab; label: string; count: number }[] = [
    { key: 'all', label: 'All Users', count: users.length },
    { key: 'admins', label: 'Admins', count: adminUsers.length },
    { key: 'inactive', label: 'Inactive', count: inactiveUsers.length },
  ]

  const byTab = tab === 'admins' ? adminUsers : tab === 'inactive' ? inactiveUsers : users
  const search = query.trim().toLowerCase()
  const visibleUsers = byTab
    .filter((u) => {
      if (roleFilter && !u.roles.includes(roleFilter)) return false
      if (!search) return true
      return (
        u.name.toLowerCase().includes(search) ||
        u.username.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
      )
    })
    .sort((a, b) => {
      const cmp = a[sort.key].localeCompare(b[sort.key], undefined, { numeric: true, sensitivity: 'base' })
      return sort.dir === 'asc' ? cmp : -cmp
    })

  const hasFilters = Boolean(query.trim() || roleFilter)

  const toggleSort = (key: SortKey) =>
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }))

  const exportCsv = () => {
    const rows = [
      ['Name', 'Username', 'Email', 'Roles', 'Status'],
      ...visibleUsers.map((u) => [
        u.name,
        u.username,
        u.email,
        u.roles.join('; '),
        u.is_locked ? 'Locked' : 'Active',
      ]),
    ]
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'fittrack-users.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const sortHeader = (key: SortKey, label: string) => (
    <th aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-2.5 font-medium">
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className={cn('inline-flex items-center gap-1 hover:text-primary', sort.key === key && 'text-primary')}
      >
        {label}
        <Icon name="expand" className="h-3.5 w-3.5 opacity-70" />
      </button>
    </th>
  )

  return (
    <Layout>
      <div className="space-y-5">
        <PageHeader
          title="FitTrack Users"
          subtitle="Manage access, assign administrative roles, and audit member accounts."
          badge={!loading && !error ? `${users.length} ${users.length === 1 ? 'user' : 'users'}` : undefined}
        />
        <Notice error={error ? { message: error } : action.error} message={action.data?.message ?? success ?? undefined} />

        <dl className="grid grid-cols-2 gap-y-4 rounded-xl border bg-surface px-5 py-4 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-[var(--border-default)]">
          {stats.map((stat, index) => (
            <div key={stat.label} className={index === 0 ? 'md:pr-5' : index === stats.length - 1 ? 'md:pl-5' : 'md:px-5'}>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-secondary">
                <Icon name={stat.icon} className={`h-3.5 w-3.5 ${stat.iconClass}`} />
                {stat.label}
              </dt>
              <dd className="mt-1.5 text-lg font-semibold leading-tight text-primary tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <Panel title="New FitTrack user" subtitle="Create credentials and assign initial platform permissions">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              run({ method: 'post', url: API_ENDPOINTS.FITTRACK_USERS, data: form }, () => setForm(EMPTY_USER))
            }}
            className="grid gap-3 md:grid-cols-4"
          >
            <Field
              label="Name"
              icon="user"
              placeholder="Full name (e.g., Khan Abrar Shams)"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Field
              label="Username"
              icon="at"
              placeholder="username"
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
            <Field
              label="Email"
              icon="mail"
              type="email"
              placeholder="email@fittrack.com"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Field
              label="Password"
              icon="lock"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              trailing={
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="rounded p-1 text-muted hover:text-primary"
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} />
                </button>
              }
            />
            <Btn type="submit" tone="primary" disabled={action.isPending} className="md:col-start-4">Create user</Btn>
          </form>
        </Panel>

        <section className="overflow-hidden rounded-xl border bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
            <h2 className="text-[15px] font-semibold text-primary">Users Directory</h2>
            <div className="flex items-center gap-2">
              <Btn
                onClick={() => setFilterOpen((open) => !open)}
                className={cn((filterOpen || hasFilters) && 'border-strong bg-surface-subtle')}
              >
                <Icon name="filter" className="h-3.5 w-3.5" /> Filter
              </Btn>
              <Btn onClick={exportCsv} disabled={!visibleUsers.length}>
                <Icon name="download" className="h-3.5 w-3.5" /> Export CSV
              </Btn>
            </div>
          </div>

          <div role="tablist" aria-label="Filter users" className="flex gap-5 border-b px-5">
            {tabs.map((item) => {
              const selected = tab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.key)}
                  className={cn(
                    '-mb-px border-b-2 pb-2.5 text-[13px] font-medium whitespace-nowrap tabular-nums transition-colors',
                    selected ? 'border-link text-link' : 'border-transparent text-muted hover:text-primary',
                  )}
                >
                  {item.label} ({item.count})
                </button>
              )
            })}
          </div>

          {filterOpen && (
            <div className="flex flex-col gap-3 border-b bg-sidebar px-5 py-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Field
                  label="Search"
                  icon="search"
                  placeholder="Name, username, or email…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="sm:w-56">
                <Select label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                  <option value="">All roles</option>
                  {FITTRACK_ROLES.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </Select>
              </div>
              {hasFilters && (
                <Btn
                  onClick={() => {
                    setQuery('')
                    setRoleFilter('')
                  }}
                >
                  Clear
                </Btn>
              )}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] text-secondary">
              <thead className="border-b bg-sidebar text-xs text-muted">
                <tr>
                  {sortHeader('name', 'Name')}
                  {sortHeader('username', 'Username')}
                  {sortHeader('email', 'Email')}
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] [&_td]:px-4 [&_td]:py-3">
                {loading || !visibleUsers.length ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted">
                      {loading ? 'Loading users…' : hasFilters ? 'No users match the current filter.' : 'No users found.'}
                    </td>
                  </tr>
                ) : (
                  visibleUsers.map((user) => {
                    const canManageAccount = isSuperAdmin && String(user.id) !== String(me?.id)
                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <Avatar name={user.name} />
                            <span className="font-medium text-primary whitespace-nowrap">{user.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">@{user.username}</td>
                        <td className="whitespace-nowrap">{user.email}</td>
                        <td>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                              user.is_locked
                                ? 'border-danger-border bg-danger-bg text-danger'
                                : 'border-success-border bg-success-bg text-success',
                            )}
                          >
                            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                            {user.is_locked ? 'Locked' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-2">
                            {canManageAccount && (
                              <>
                                <Btn
                                  className="whitespace-nowrap"
                                  onClick={() =>
                                    run({
                                      method: 'post',
                                      url: `${API_ENDPOINTS.FITTRACK_USERS}/${user.id}/${user.is_locked ? 'unlock' : 'lock'}`,
                                    })
                                  }
                                >
                                  <Icon name={user.is_locked ? 'lock-open' : 'lock'} className="h-3.5 w-3.5" />
                                  {user.is_locked ? 'Unlock' : 'Lock'}
                                </Btn>
                                <Btn
                                  tone="danger"
                                  className="whitespace-nowrap"
                                  onClick={() =>
                                    window.confirm(`Delete ${user.name}?`) &&
                                    run({ method: 'delete', url: `${API_ENDPOINTS.FITTRACK_USERS}/${user.id}` })
                                  }
                                >
                                  <Icon name="trash" className="h-3.5 w-3.5" />
                                  Delete
                                </Btn>
                              </>
                            )}
                            <Link to={`${ROUTES.ASSIGN_ROLES}/${user.id}`} className={buttonClass('default', 'whitespace-nowrap')}>
                              Manage roles
                              {!canManageAccount && <Icon name="chevron-right" className="h-3.5 w-3.5 text-muted" />}
                            </Link>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Layout>
  )
}
