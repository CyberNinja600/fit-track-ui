import type { ReactNode } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { useAuthStore } from './store/authStore'
import { ROUTES } from './constants'

// Pages
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { MasterLogin } from './pages/MasterLogin'
import { Dashboard } from './pages/Dashboard'
import { Programs } from './pages/Programs'
import { ProgramDetail } from './pages/ProgramDetail'
import { CreateProgram } from './pages/CreateProgram'
import { EditProgram } from './pages/EditProgram'
import { AssignRoles } from './pages/AssignRoles'
import { AssignUserRoles } from './pages/AssignUserRoles'
import { ServiceProviders } from './pages/ServiceProviders'
import { Staff } from './pages/Staff'
import { Members } from './pages/Members'
import { RoleTemplates } from './pages/RoleTemplates'
import { ProviderSettings } from './pages/ProviderSettings'
import { RequireAccess } from './components/RequireAccess'
import type { Permissions } from './lib/permissions'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
    },
  },
})

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path={ROUTES.LANDING} element={<Landing />} />
          {/* Auth Routes */}
          <Route path={ROUTES.LOGIN} element={!isAuthenticated ? <Login /> : <Navigate to={ROUTES.DASHBOARD} />} />
          <Route path={ROUTES.REGISTER} element={!isAuthenticated ? <Register /> : <Navigate to={ROUTES.DASHBOARD} />} />
          {/* Protected Routes */}
          {(
            [
              [ROUTES.DASHBOARD, <Dashboard />],
              [ROUTES.PROGRAMS, <Programs />, 'programs'],
              [ROUTES.CREATE_PROGRAM, <CreateProgram />, 'managePrograms'],
              [ROUTES.PROGRAM_DETAIL, <ProgramDetail />, 'programs'],
              [ROUTES.EDIT_PROGRAM, <EditProgram />, 'managePrograms'],
              [ROUTES.ASSIGN_ROLES, <AssignRoles />, 'fitTrackUsers'],
              [ROUTES.ASSIGN_USER_ROLES, <AssignUserRoles />, 'fitTrackUsers'],
              [ROUTES.SERVICE_PROVIDERS, <ServiceProviders />, 'serviceProviders'],
              [ROUTES.STAFF, <Staff />, 'staff'],
              [ROUTES.MEMBERS, <Members />, 'members'],
              [ROUTES.ROLE_TEMPLATES, <RoleTemplates />, 'roleTemplates'],
              [ROUTES.PROVIDER_SETTINGS, <ProviderSettings />, 'providerSettings'],
              [ROUTES.MASTER_LOGIN, <MasterLogin />, 'masterLogin'],
            ] as [string, ReactNode, (keyof Permissions)?][]
          ).map(([path, page, permission]) => (
            <Route key={path} path={path} element={<RequireAccess permission={permission}>{page}</RequireAccess>} />
          ))}

          {/* Fallback */}
          <Route path={ROUTES.NOT_FOUND} element={<Navigate to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LANDING} />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  )
}

export default App
