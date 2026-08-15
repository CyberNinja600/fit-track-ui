import { cn } from './utils'

/** Button styling, shared with links that look like buttons. */
export const buttonClass = (tone: 'default' | 'primary' | 'danger' = 'default', className?: string) =>
  cn(
    'inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    tone === 'primary' && 'border-accent bg-accent text-inverse hover:bg-accent-hover',
    tone === 'danger' && 'border-danger-border bg-surface text-danger hover:bg-danger-bg',
    tone === 'default' && 'border-default bg-surface text-primary hover:border-strong hover:bg-surface-subtle',
    className,
  )
