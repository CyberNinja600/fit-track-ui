import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../lib/utils'
import { Icon } from './Icon'
import { NavPillGroup } from './NavPill'
import type { NavGroup, NavItem } from './navigation'

const OPEN_KEY = 'sidebarSections'

const loadOpen = (): Record<string, boolean> => {
  try {
    return JSON.parse(localStorage.getItem(OPEN_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

const row = 'relative z-[1] flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border px-2 py-2 text-[13px]'
const idleRow = 'border-transparent text-secondary hover:bg-surface-subtle hover:text-primary'
const activeRow = 'nav-selected border-transparent font-medium'

interface SidebarNavProps {
  groups: NavGroup[]
  isActive: (path: string) => boolean
  /** Icon-only rail: sections are flattened and labels hidden on large screens. */
  compact: boolean
  onNavigate: () => void
}

export const SidebarNav = ({ groups, isActive, compact, onNavigate }: SidebarNavProps) => {
  // Remembered across pages, because every page mounts its own Layout.
  const [open, setOpen] = useState(loadOpen)

  const sections = groups.filter((group) => group.label)
  // Until the user opens or closes a section, only the one holding the current page is open.
  const isOpen = (group: NavGroup) => open[group.label] ?? group.items.some((item) => isActive(item.to))
  const anyOpen = sections.some(isOpen)

  const save = (next: Record<string, boolean>) => {
    localStorage.setItem(OPEN_KEY, JSON.stringify(next))
    setOpen(next)
  }

  const link = (item: NavItem, nested: boolean) => {
    const active = isActive(item.to)
    return (
      <div key={item.to} className="relative flex py-px">
        {nested && (
          <span
            aria-hidden="true"
            data-nav-rail=""
            className={cn('absolute inset-y-0 left-4 -z-10 border-l', compact && 'lg:hidden')}
          />
        )}
        <Link
          to={item.to}
          title={compact ? item.label : undefined}
          aria-current={active ? 'page' : undefined}
          data-nav-selected={active ? item.to : undefined}
          onClick={onNavigate}
          className={cn(row, active ? activeRow : idleRow, nested && 'ml-7', compact && 'lg:ml-0 lg:justify-center')}
        >
          {(!nested || compact) && <Icon name={item.icon} />}
          <span className={cn('truncate', compact && 'lg:hidden')}>{item.label}</span>
        </Link>
      </div>
    )
  }

  return (
    <>
      <nav aria-label="Main" className={cn('flex-1 overflow-y-auto py-1 pl-1 pr-3', compact && 'lg:pr-2')}>
        <NavPillGroup>
        {groups.map((group) => {
          // Ungrouped pages sit at the top level.
          if (!group.label) return group.items.map((item) => link(item, false))

          const expanded = isOpen(group)
          const holdsPage = group.items.some((item) => isActive(item.to))
          const listId = `nav-${group.label.replace(/\s+/g, '-')}`

          return (
            <div key={group.label}>
              <div className={cn('relative flex py-px', compact && 'lg:hidden')}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={listId}
                  data-nav-selected={holdsPage && !expanded ? group.label : undefined}
                  onClick={() => save({ ...open, [group.label]: !expanded })}
                  className={cn(row, idleRow, holdsPage && 'font-semibold !text-primary')}
                >
                  <Icon name={group.icon ?? 'list-checks'} />
                  <span className="flex-1 truncate text-left">{group.label}</span>
                  <Icon
                    name="chevron-right"
                    className={cn('text-muted motion-safe:transition-transform motion-safe:duration-150', expanded && 'rotate-90')}
                  />
                </button>
              </div>
              {/* The icon rail has no section headers, so it always lists every page. */}
              <div id={listId} className={cn(!expanded && 'hidden', !expanded && compact && 'lg:block')}>
                {group.items.map((item) => link(item, true))}
              </div>
            </div>
          )
        })}
        </NavPillGroup>
      </nav>

      {sections.length > 0 && (
        <button
          type="button"
          onClick={() => save(Object.fromEntries(sections.map((group) => [group.label, !anyOpen])))}
          className={cn('flex items-center gap-2 border-t px-5 py-2.5 text-xs text-secondary hover:text-primary', compact && 'lg:hidden')}
        >
          <Icon name={anyOpen ? 'collapse' : 'expand'} />
          {anyOpen ? 'Collapse Sections' : 'Expand Sections'}
        </button>
      )}
    </>
  )
}
