import { useState } from 'react'
import { API_ENDPOINTS } from '../constants'
import { useAuthStore } from '../store/authStore'
import { usePermissions } from '../lib/usePermissions'
import { useList } from '../lib/useApi'
import type { ServiceProvider } from '../types'
import { Panel, Select } from './ui'

/**
 * Which provider a management page works on: staff are fixed to their own,
 * a Super Admin picks one. Render `picker` and wait for `providerId`.
 * `gymsOnly` leaves out FTRACK-FTK, which has no staff.
 */
export function useProviderScope({ gymsOnly = false } = {}) {
  const user = useAuthStore((s) => s.user)
  const { isSuperAdmin } = usePermissions()
  const [picked, setPicked] = useState<number>()
  const { data: providers = [] } = useList<ServiceProvider>(API_ENDPOINTS.SERVICE_PROVIDERS, undefined, isSuperAdmin)

  const picker = isSuperAdmin ? (
    <Panel>
      <Select label="Service provider" value={picked ?? ''} onChange={(e) => setPicked(Number(e.target.value) || undefined)}>
        <option value="">Select a service provider…</option>
        {providers.filter((p) => !gymsOnly || p.type !== 'fittrack_admin').map((p) => (
          <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
        ))}
      </Select>
    </Panel>
  ) : null

  return { providerId: isSuperAdmin ? picked : user?.service_provider_id, picker }
}
