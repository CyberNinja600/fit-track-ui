import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { usePermissions } from '../lib/usePermissions'
import { Icon } from './Icon'
import { useNavGroups, type NavItem } from './navigation'

/** Search over every page and action the user can reach. A native dialog handles focus and Escape. */
export const CommandPalette = ({ onClose }: { onClose: () => void }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const groups = useNavGroups()
  const { managePrograms } = usePermissions()

  useEffect(() => dialog.current?.showModal(), [])

  const commands: NavItem[] = [
    ...groups.flatMap((group) => group.items),
    ...(managePrograms ? [{ label: 'New program', to: ROUTES.CREATE_PROGRAM, icon: 'plus' } as NavItem] : []),
  ]
  const matches = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))

  const open = (to: string) => {
    onClose()
    navigate(to)
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label="Quick actions"
      className="mt-[15vh] w-[min(32rem,92vw)] rounded-xl border bg-surface p-0 text-primary backdrop:bg-overlay"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (matches[0]) open(matches[0].to)
        }}
        className="flex items-center gap-2 border-b px-4"
      >
        <Icon name="search" className="text-muted" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pages and actions…"
          className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted"
        />
      </form>
      <ul className="max-h-80 overflow-y-auto p-2">
        {matches.map((command) => (
          <li key={command.label}>
            <button
              type="button"
              onClick={() => open(command.to)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-secondary hover:bg-surface-subtle hover:text-primary"
            >
              <Icon name={command.icon} />
              {command.label}
            </button>
          </li>
        ))}
        {!matches.length && <li className="px-2.5 py-2 text-[13px] text-muted">No matches.</li>}
      </ul>
    </dialog>
  )
}
