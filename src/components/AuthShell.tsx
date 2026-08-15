import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants'

export const AuthShell = ({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) => (
  <main className="flex min-h-screen items-center justify-center bg-sidebar px-4 py-10">
    <div className="w-full max-w-sm">
      <Link to={ROUTES.LANDING} className="mb-5 flex items-center justify-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-inverse">F</span>
        <span className="text-sm font-semibold">FitTrack</span>
      </Link>
      <div className="rounded-xl border bg-surface p-6">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mb-5 mt-1 text-[13px] text-muted">{subtitle}</p>
        {children}
      </div>
      <p className="mt-4 text-center text-[13px] text-muted">{footer}</p>
    </div>
  </main>
)
