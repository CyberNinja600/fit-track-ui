import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Icon } from '../components/Icon'
import { Btn, Notice, PageHeader, Panel } from '../components/ui'
import { apiClient } from '../api/client'
import { API_ENDPOINTS, FITTRACK_ROLES, ROUTES } from '../constants'
import { useAuthStore } from '../store/authStore'
import type { User } from '../types'

const ROLE_LABELS: Record<(typeof FITTRACK_ROLES)[number], { description: string }> = {
  'Super Admin': {
    description: 'Supersedes all actions by non-admin users; can create FitTrack users, assign any role including Super Admin, lock or unlock users, and manage service providers. Non-admin users cannot change Super Admin details or password.',
  },
  User: {
    description: 'Can create FitTrack Admin Provider users and assign non-Super Admin roles within the FitTrack Admin Provider.',
  },
  'Service Provider Admin': {
    description: 'Can read regular service providers, create new regular service providers, and enable or disable billing and diet services.',
  },
  'Master Login': {
    description: 'Can log in to any unlocked non-Super Admin user account by providing the service provider code and username.',
  },
}

export const AssignUserRoles = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { hasRole, isFitTrackAdminUser } = useAuthStore()
  const isFtrackAdmin = isFitTrackAdminUser()
  const isSuperAdmin = hasRole('Super Admin')
  const canAssignRoles = isFtrackAdmin && (isSuperAdmin || hasRole('User'))

  const [targetUser, setTargetUser] = useState<User | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [originallySuperAdmin, setOriginallySuperAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!canAssignRoles || !id) {
      setLoading(false)
      return
    }

    const fetchUser = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await apiClient.get(`${API_ENDPOINTS.FITTRACK_USERS}/${id}`)
        const user: User | undefined = res.data?.data
        if (!user) {
          setError('User not found.')
          setTargetUser(null)
          return
        }
        const roles = Array.isArray(user.roles) ? user.roles : []
        setTargetUser({ ...user, roles })
        setSelectedRoles(roles)
        setOriginallySuperAdmin(roles.includes('Super Admin'))
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load user details.')
        setTargetUser(null)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [canAssignRoles, id])

  const rowLocked = originallySuperAdmin && !isSuperAdmin

  const handleToggleRole = (role: string) => {
    if (rowLocked) return
    if (role === 'Super Admin' && !isSuperAdmin) return

    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    )
  }

  const handleSave = async () => {
    if (!targetUser || rowLocked) return
    setSaving(true)
    setError(null)
    try {
      await apiClient.put(`${API_ENDPOINTS.FITTRACK_USERS}/${targetUser.id}`, {
        roles: selectedRoles,
      })
      navigate(ROUTES.ASSIGN_ROLES, {
        state: { message: `Updated roles for ${targetUser.name}.` },
      })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to update roles.')
    } finally {
      setSaving(false)
    }
  }

  if (!canAssignRoles) {
    return (
      <Layout>
        <Notice error={{ message: 'Unauthorized. Only FitTrack Admin users with the Super Admin or User role can assign roles.' }} />
      </Layout>
    )
  }

  return (
    <Layout pageTitle={targetUser?.name ?? (id ? `User #${id}` : 'Assign roles')}>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link to={ROUTES.ASSIGN_ROLES} className="inline-flex items-center gap-1.5 text-[13px] text-link">
          <Icon name="arrow-left" /> Back to users
        </Link>
        <PageHeader
          title={targetUser ? `Assign roles: ${targetUser.name}` : 'Assign roles'}
          subtitle={targetUser ? `${targetUser.username} · ${targetUser.email}` : undefined}
        />
        <Notice error={error ? { message: error } : undefined} />

        {loading ? (
          <p className="text-[13px] text-muted">Loading user roles…</p>
        ) : targetUser ? (
          <Panel>
            {rowLocked && (
              <p className="mb-3 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-[13px] text-warning">
                Non-admin users cannot modify a Super Admin&apos;s roles.
              </p>
            )}

            <div className="divide-y divide-[var(--border-default)]">
              {FITTRACK_ROLES.map((role) => {
                const disabled = rowLocked || (role === 'Super Admin' && !isSuperAdmin)

                return (
                  <label key={role} className={`flex items-start gap-3 py-3 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={selectedRoles.includes(role)}
                      disabled={disabled}
                      onChange={() => handleToggleRole(role)}
                    />
                    <span>
                      <span className="block text-[13px] font-medium">{role}</span>
                      <span className="block text-xs text-muted">{ROLE_LABELS[role].description}</span>
                    </span>
                  </label>
                )
              })}
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <Btn onClick={() => navigate(ROUTES.ASSIGN_ROLES)} disabled={saving}>Cancel</Btn>
              <Btn tone="primary" onClick={handleSave} disabled={rowLocked || saving}>
                <Icon name="save" /> {saving ? 'Saving…' : 'Save'}
              </Btn>
            </div>
          </Panel>
        ) : null}
      </div>
    </Layout>
  )
}
