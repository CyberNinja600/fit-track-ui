export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/home',
  PROGRAMS: '/home/programs',
  PROGRAM_DETAIL: '/home/programs/:id',
  CREATE_PROGRAM: '/home/programs/create',
  EDIT_PROGRAM: '/home/programs/:id/edit',
  ASSIGN_ROLES: '/home/assign-roles',
  ASSIGN_USER_ROLES: '/home/assign-roles/:id',
  PROFILE: '/home/profile',
  MASTER_LOGIN: '/home/master-login',
  SERVICE_PROVIDERS: '/home/service-providers',
  STAFF: '/home/staff',
  MEMBERS: '/home/members',
  ROLE_TEMPLATES: '/home/role-templates',
  PROVIDER_SETTINGS: '/home/provider-settings',
  NOT_FOUND: '*',
}

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  LOGIN_LOOKUP: '/auth/lookup',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  ME: '/auth/user',

  // Master Login
  MASTER_LOGIN: '/master-login',

  // Programs
  PROGRAMS: '/program',
  PROGRAM_DETAILS: '/program-details',

  // Service Providers
  SERVICE_PROVIDERS: '/service-providers',

  // FitTrack Users
  FITTRACK_USERS: '/fittrack-users',

  // Staff
  STAFF: '/staff',

  // Provider Config
  PROVIDER_CONFIG: (id: string) => `/provider-config/${id}`,

  // Members
  MEMBERS: '/members',
  ADD_TO_PROVIDER: '/members/add-to-provider',
  REMOVE_FROM_PROVIDER: '/members/remove-from-provider',
  ASSIGN_TRAINER: '/members/assign-trainer',

  // Trainer
  ASSIGN_PROGRAM: '/trainer/assign-program',
  ASSIGN_SUB_TRAINER: '/trainer/assign-sub-trainer',

  // Lists
  PROGRAM_LIST: '/programs',
  ENROLLMENTS: '/program-details/list',
  TRAINERS: '/trainers',

  // Role Templates
  ROLE_TEMPLATES: '/role-templates',
}

/** Roles assignable to service provider staff. Mirrors Role::REGULAR_ROLES in the API. */
export const STAFF_ROLES = [
  'Provider Admin',
  'Create Staff',
  'Assign User Role',
  'Role Template',
  'Reset User Password',
  'Lock Unlock User',
  'Provider Config',
  'Member Admin',
  'Create Member',
  'Add Member',
  'Remove Member',
  'Assign Trainer',
  'Trainer',
  'Assign Program',
  'Assign Sub Trainer',
  'Program',
] as const

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
}

export const FITTRACK_ROLES = [
  'Super Admin',
  'User',
  'Service Provider Admin',
  'Master Login',
] as const

/** Display names for account types; the raw values are never shown. */
export const USER_TYPE_LABELS = {
  fittrack_user: 'FitTrack User',
  staff: 'Staff',
  member: 'Member',
} as const
