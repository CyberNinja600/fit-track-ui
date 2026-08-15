import { useMemo } from 'react'
import { useAuthStore } from '../store/authStore'
import { getPermissions } from './permissions'

export const usePermissions = () => {
  const user = useAuthStore((s) => s.user)
  return useMemo(() => getPermissions(user), [user])
}
