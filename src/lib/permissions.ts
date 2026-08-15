import type { User } from '../types'

/**
 * What the signed-in user may see and do. Mirrors the API rules (User::canActOnProvider and the
 * controller role lists). The API enforces them; this only decides what to render.
 */
export function getPermissions(user: User | null) {
  const roles = user?.roles ?? []
  const has = (...names: string[]) => names.some((name) => roles.includes(name))

  const isFitTrack = user?.user_type === 'fittrack_user'
  const isSuperAdmin = isFitTrack && has('Super Admin')
  const isMember = user?.user_type === 'member'
  const isStaff = user?.user_type === 'staff'
  // Super Admin may act on any provider; staff only with a matching role.
  const can = (...names: string[]) => isSuperAdmin || (isStaff && has(...names))
  // For gym users only. FTRACK-FTK has no members, so FitTrack users never get these.
  const gym = (...names: string[]) => isStaff && has(...names)

  return {
    isFitTrack,
    isSuperAdmin,
    isMember,

    fitTrackUsers: isSuperAdmin || (isFitTrack && has('User')),
    serviceProviders: isSuperAdmin || (isFitTrack && has('Service Provider Admin')),
    masterLogin: isSuperAdmin || (isFitTrack && has('Master Login')),

    staff: can('Provider Admin', 'Create Staff', 'Assign User Role', 'Reset User Password', 'Lock Unlock User'),
    createStaff: can('Provider Admin', 'Create Staff'),
    assignRoles: can('Provider Admin', 'Assign User Role'),
    resetPassword: can('Provider Admin', 'Reset User Password'),
    lockStaff: can('Provider Admin', 'Lock Unlock User'),
    deleteStaff: can('Provider Admin'),
    roleTemplates: gym('Provider Admin', 'Role Template'),
    providerSettings: can('Provider Config'),

    members: gym(
      'Member Admin', 'Create Member', 'Add Member', 'Remove Member',
      'Assign Trainer', 'Trainer', 'Assign Program', 'Assign Sub Trainer',
    ),
    createMember: gym('Member Admin', 'Create Member'),
    addMember: gym('Member Admin', 'Add Member'),
    removeMember: gym('Member Admin', 'Remove Member'),
    deleteMember: gym('Member Admin'),
    assignTrainer: gym('Member Admin', 'Assign Trainer'),
    assignSubTrainer: gym('Trainer', 'Assign Sub Trainer'),

    // Programs are disabled for every FitTrack user, Super Admin included.
    programs: isMember || (isStaff && has('Program', 'Trainer', 'Assign Program')),
    managePrograms: isStaff && has('Program'),
    enrollMembers: isStaff && has('Program', 'Trainer', 'Assign Program'),
    assignProgram: isStaff && has('Trainer', 'Assign Program'),
  }
}

export type Permissions = ReturnType<typeof getPermissions>
