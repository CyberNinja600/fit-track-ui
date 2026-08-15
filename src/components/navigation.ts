import { ROUTES } from '../constants'
import { usePermissions } from '../lib/usePermissions'
import type { IconName } from './Icon'

export interface NavItem {
  label: string
  to: string
  icon: IconName
}

export interface NavGroup {
  /** Empty for pages shown at the top level. */
  label: string
  icon?: IconName
  items: NavItem[]
}

/** Sidebar sections and command palette entries, filtered by permission. */
export const useNavGroups = (): NavGroup[] => {
  const can = usePermissions()
  const only = (items: (NavItem & { show?: boolean })[]) => items.filter((item) => item.show !== false)

  const workspace = only([
    { label: 'Providers', to: ROUTES.SERVICE_PROVIDERS, icon: 'building', show: can.serviceProviders },
    { label: 'Role Templates', to: ROUTES.ROLE_TEMPLATES, icon: 'list-checks', show: can.roleTemplates },
    { label: 'Gym Settings', to: ROUTES.PROVIDER_SETTINGS, icon: 'settings', show: can.providerSettings },
    { label: 'Master Login', to: ROUTES.MASTER_LOGIN, icon: 'key', show: can.masterLogin },
  ])
  const staff = only([{ label: 'Staff', to: ROUTES.STAFF, icon: 'users', show: can.staff }])

  const groups: NavGroup[] = [
    {
      label: '',
      items: only([
        { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: 'home' },
        { label: 'Programs', to: ROUTES.PROGRAMS, icon: 'dumbbell', show: can.programs },
      ]),
    },
    {
      label: 'People',
      icon: 'users',
      items: only([
        { label: 'FitTrack Users', to: ROUTES.ASSIGN_ROLES, icon: 'shield', show: can.fitTrackUsers },
        { label: 'Members', to: ROUTES.MEMBERS, icon: 'user', show: can.members },
      ]),
    },
    // Only FitTrack users see the "FitTrack Admin" heading; for gym staff those pages are provider administration.
    { label: 'FitTrack Admin', icon: 'shield', items: can.isFitTrack ? workspace : [] },
    { label: 'Provider Admin', icon: 'building', items: can.isFitTrack ? staff : can.isMember ? [] : [...staff, ...workspace] },
  ]

  return groups.filter((group) => group.items.length)
}
