import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useMe } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'
import { usePermissions } from '../lib/usePermissions'
import type { Permissions } from '../lib/permissions'
import { Layout } from './Layout'
import { Notice } from './ui'

/** Route guard: requires a session and, optionally, a permission. */
export const RequireAccess = ({ permission, children }: { permission?: keyof Permissions; children: ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const permissions = usePermissions()
  useMe() // keeps roles and provider services current

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />

  if (permission && !permissions[permission]) {
    return (
      <Layout>
        <Notice error={{ message: 'You do not have permission to view this page.' }} />
      </Layout>
    )
  }

  return children
}
