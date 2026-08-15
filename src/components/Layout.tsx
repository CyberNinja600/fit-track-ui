import { buttonClass } from '../lib/styles'
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { usePermissions } from '../lib/usePermissions'
import { cn } from '../lib/utils'
import { useAuthStore } from '../store/authStore'
import { CommandPalette } from './CommandPalette'
import { Icon } from './Icon'
import { useNavGroups } from './navigation'
import { SidebarNav } from './SidebarNav'
import { Avatar } from './ui'

const COLLAPSED_KEY = 'sidebarCollapsed'
const iconButton = 'rounded-md p-1.5 text-muted hover:bg-surface-subtle hover:text-primary'

const formatAge = (updatedAt: number, now: number) => {
  const seconds = Math.max(0, Math.floor((now - updatedAt) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

const SyncStatus = () => {
  const queryClient = useQueryClient()
  const isFetching = useIsFetching()
  const [lastUpdated, setLastUpdated] = useState(() =>
    queryClient.getQueryCache().getAll().reduce((max, q) => Math.max(max, q.state.dataUpdatedAt), 0),
  )
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.query.state.dataUpdatedAt) {
        const updatedAt = event.query.state.dataUpdatedAt
        setLastUpdated((prev) => (updatedAt > prev ? updatedAt : prev))
        setNow(Date.now())
      }
    })
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => {
      unsubscribe()
      window.clearInterval(timer)
    }
  }, [queryClient])

  const label = isFetching > 0
    ? lastUpdated ? `Syncing · Updated ${formatAge(lastUpdated, now)}` : 'Syncing…'
    : lastUpdated ? `Synced · Updated ${formatAge(lastUpdated, now)}` : 'Synced'

  return (
    <p className="flex items-center gap-1 text-[11px] leading-tight text-muted tabular-nums">
      <Icon name="refresh" className={cn('h-3 w-3 text-success', isFetching > 0 && 'motion-safe:animate-spin')} />
      <span className="truncate">{label}</span>
    </p>
  )
}

export const Layout = ({ children, pageTitle }: { children: ReactNode; pageTitle?: string }) => {
  const { user, logout } = useAuthStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const groups = useNavGroups()
  const can = usePermissions()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleSidebar = () => {
    // Small screens show the sidebar as a drawer; large ones collapse it to icons.
    if (!window.matchMedia('(min-width: 1024px)').matches) return setMobileOpen((open) => !open)
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }

  const isActive = (path: string) => (path === ROUTES.DASHBOARD ? pathname === path : pathname.startsWith(path))
  const activeGroup = groups.find((g) => g.items.some((item) => isActive(item.to)))
  const current = activeGroup?.items.find((item) => isActive(item.to))
  const normalized = pathname.replace(/\/+$/, '') || '/'
  const isSubRoute = !!current && normalized !== current.to
  const breadcrumbs: { label: string; to?: string }[] = []
  if (activeGroup?.label) {
    breadcrumbs.push({ label: activeGroup.label })
  } else if (current) {
    breadcrumbs.push({ label: 'FitTrack', to: current.to === ROUTES.DASHBOARD ? undefined : ROUTES.DASHBOARD })
  }
  if (current) {
    breadcrumbs.push({ label: current.label, to: isSubRoute ? current.to : undefined })
  } else {
    breadcrumbs.push({ label: 'FitTrack' })
  }
  if (isSubRoute) {
    breadcrumbs.push({ label: pageTitle ?? (normalized === ROUTES.CREATE_PROGRAM ? 'Create program' : 'Details') })
  }
  const compact = collapsed && !mobileOpen
  const hidden = compact && 'lg:hidden'

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      {mobileOpen && <div className="fixed inset-0 z-30 bg-overlay lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r bg-sidebar lg:static',
          !mobileOpen && 'max-lg:hidden',
          compact && 'lg:w-14',
        )}
      >
        <div className={cn('flex h-14 items-center gap-2 px-3', compact && 'lg:justify-center lg:px-0')}>
          <Link to={ROUTES.DASHBOARD} className={cn('flex min-w-0 flex-1 items-center gap-2', hidden)}>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-semibold text-inverse">F</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold leading-tight">FitTrack</span>
              <span className="block truncate text-[11px] leading-tight text-muted">{user?.service_provider?.name ?? 'No provider'}</span>
            </span>
          </Link>
          <button type="button" aria-label="Search" className={cn(iconButton, hidden)} onClick={() => setPaletteOpen(true)}>
            <Icon name="search" />
          </button>
          <button type="button" aria-label="Toggle sidebar" aria-expanded={!collapsed} className={iconButton} onClick={toggleSidebar}>
            <Icon name="panel" />
          </button>
        </div>

        <div className="px-3 pb-2">
          <button
            type="button"
            aria-label="Quick actions"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg border bg-surface px-2.5 py-1.5 text-[13px] text-muted hover:border-strong',
              compact && 'lg:justify-center lg:px-0',
            )}
          >
            <Icon name="terminal" />
            <span className={cn('flex-1 text-left', hidden)}>Quick actions</span>
            <kbd className={cn('rounded border bg-surface-subtle px-1 font-sans text-[10px]', hidden)}>⌘K</kbd>
          </button>
        </div>

        <SidebarNav groups={groups} isActive={isActive} compact={compact} onNavigate={() => setMobileOpen(false)} />

        <div className={cn('flex items-center gap-2 border-t p-3', compact && 'lg:flex-col')}>
          <Avatar name={user?.name} />
          <div className={cn('min-w-0 flex-1', hidden)}>
            <p className="truncate text-[13px] font-medium leading-tight">{user?.name ?? 'User'}</p>
            <p className="truncate text-[11px] leading-tight text-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            aria-label="Logout"
            title="Logout"
            className={iconButton}
            onClick={() => {
              logout()
              navigate(ROUTES.LOGIN)
            }}
          >
            <Icon name="log-out" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-canvas px-4 md:px-6">
          <button type="button" aria-label="Open menu" className={cn(iconButton, 'lg:hidden')} onClick={toggleSidebar}>
            <Icon name="panel" />
          </button>
          <div className="min-w-0 flex-1 space-y-0.5">
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] leading-tight">
              {breadcrumbs.map((crumb, index) => {
                const last = index === breadcrumbs.length - 1
                return (
                  <Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 && <span aria-hidden="true" className="text-muted">/</span>}
                    {crumb.to && !last ? (
                      <Link to={crumb.to} className="truncate text-muted hover:text-primary">{crumb.label}</Link>
                    ) : (
                      <span
                        aria-current={last ? 'page' : undefined}
                        className={cn('truncate', last ? 'font-medium text-primary' : 'text-muted')}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </Fragment>
                )
              })}
            </nav>
            <SyncStatus />
          </div>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden w-56 items-center gap-2 rounded-lg border border-transparent bg-surface-subtle px-2.5 py-1.5 text-[13px] text-muted hover:border-strong md:flex"
          >
            <Icon name="search" /> Search…
          </button>
          {can.masterLogin && (
            <Link to={ROUTES.MASTER_LOGIN} className={buttonClass('default', 'max-sm:hidden')}>
              <Icon name="key" /> Master login
            </Link>
          )}
          {can.managePrograms && (
            <Link to={ROUTES.CREATE_PROGRAM} className={buttonClass('primary')}>
              <Icon name="plus" /> New program
            </Link>
          )}
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto min-h-full max-w-[1280px] px-4 py-6 md:px-6">{children}</div>
        </main>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </div>
  )
}
