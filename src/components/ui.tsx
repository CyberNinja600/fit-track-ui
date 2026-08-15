import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '../lib/utils'
import { errorMessage } from '../lib/useApi'
import { buttonClass } from '../lib/styles'
import { Icon, type IconName } from './Icon'

const control =
  'w-full rounded-lg border border-default bg-surface px-3 py-2 text-sm font-normal text-primary placeholder:text-muted hover:border-strong focus:border-strong disabled:bg-surface-subtle disabled:text-muted'
const labelClass = 'flex flex-col gap-1.5 text-xs font-medium text-secondary'

export const PageHeader = ({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string
  subtitle?: string
  badge?: ReactNode
  children?: ReactNode
}) => (
  <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">{title}</h1>
        {badge != null && badge !== false && (
          <span className="inline-flex items-center rounded-full border border-default bg-surface px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-muted">
            {badge}
          </span>
        )}
      </div>
      {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
    </div>
    {children}
  </div>
)

export const Panel = ({
  title,
  subtitle,
  aside,
  children,
  className,
}: {
  title?: string
  subtitle?: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}) => (
  <section className={cn('rounded-xl border bg-surface p-4', className)}>
    {title && (
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold text-primary">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {aside}
      </div>
    )}
    {children}
  </section>
)

export const Field = ({
  label,
  icon,
  trailing,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: IconName; trailing?: ReactNode }) => (
  <label className={labelClass}>
    {label}
    {icon || trailing ? (
      <span className="relative flex items-center">
        {icon && <Icon name={icon} className="pointer-events-none absolute left-3 text-muted" />}
        <input {...props} className={cn(control, icon && 'pl-9', trailing && 'pr-9', props.className)} />
        {trailing && <span className="absolute right-2 flex items-center">{trailing}</span>}
      </span>
    ) : (
      <input {...props} className={cn(control, props.className)} />
    )}
  </label>
)

export const TextField = ({ label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) => (
  <label className={labelClass}>
    {label}
    <textarea {...props} className={cn(control, props.className)} />
  </label>
)

export const Select = ({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) => (
  <label className={labelClass}>
    {label}
    <select {...props} className={cn(control, props.className)}>
      {children}
    </select>
  </label>
)

export const Btn = ({
  tone,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'default' | 'primary' | 'danger' }) => (
  <button type="button" {...props} className={buttonClass(tone, className)} />
)

export const Badge = ({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'warning' | 'danger'; children: ReactNode }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium',
      tone === 'neutral' && 'border-neutral-border bg-neutral-bg text-neutral',
      tone === 'success' && 'border-success-border bg-success-bg text-success',
      tone === 'warning' && 'border-warning-border bg-warning-bg text-warning',
      tone === 'danger' && 'border-danger-border bg-danger-bg text-danger',
    )}
  >
    {children}
  </span>
)

export const Badges = ({ items }: { items: string[] }) =>
  items.length ? (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Badge key={item}>{item}</Badge>
      ))}
    </div>
  ) : (
    <span className="text-muted">—</span>
  )

export const Avatar = ({ name }: { name?: string }) => (
  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-surface-subtle text-[11px] font-semibold text-secondary">
    {(name ?? '?').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
  </span>
)

/** Outcome of a request: the error if it failed, otherwise the API's success message. */
export const Notice = ({ error, message }: { error?: unknown; message?: string }) => {
  const failure = errorMessage(error)
  if (!failure && !message) return null

  return (
    <div
      role="status"
      className={cn(
        'rounded-lg border px-3 py-2.5 text-[13px]',
        failure ? 'border-danger-border bg-danger-bg text-danger' : 'border-success-border bg-success-bg text-success',
      )}
    >
      {failure ?? message}
    </div>
  )
}

export const Table = ({ head, empty, children }: { head: string[]; empty: string | false; children: ReactNode }) => (
  <div className="overflow-x-auto rounded-xl border bg-surface">
    <table className="w-full text-left text-[13px] text-secondary">
      <thead className="border-b bg-sidebar text-xs text-muted">
        <tr>
          {head.map((label) => (
            <th key={label} className="px-4 py-2.5 font-medium">{label}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[var(--border-default)] [&_td]:px-4 [&_td]:py-2.5">
        {empty ? (
          <tr>
            <td colSpan={head.length} className="text-center text-muted">{empty}</td>
          </tr>
        ) : (
          children
        )}
      </tbody>
    </table>
  </div>
)

export const RoleChecklist = ({
  roles,
  selected,
  onChange,
  disabled,
}: {
  roles: readonly string[]
  selected: string[]
  onChange: (roles: string[]) => void
  disabled?: boolean
}) => (
  <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
    {roles.map((role) => (
      <label key={role} className="flex items-center gap-2 text-[13px] text-secondary">
        <input
          type="checkbox"
          disabled={disabled}
          checked={selected.includes(role)}
          onChange={() =>
            onChange(selected.includes(role) ? selected.filter((r) => r !== role) : [...selected, role])
          }
        />
        {role}
      </label>
    ))}
  </div>
)
