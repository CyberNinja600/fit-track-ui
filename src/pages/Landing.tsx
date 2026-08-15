import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icon'
import { ROUTES } from '../constants'
import { buttonClass } from '../lib/styles'
import { useAuthStore } from '../store/authStore'

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'dumbbell', title: 'Training programs', text: 'Build programs week by week and enroll members in them.' },
  { icon: 'users', title: 'Members and trainers', text: 'Keep your member list in order and give every member a trainer.' },
  { icon: 'shield', title: 'Staff access', text: 'Decide what each person can do with roles and role templates.' },
]

const STEPS = [
  { title: 'Create a program', text: 'Set it up once, then reuse it for anyone on your gym.' },
  { title: 'Assign it', text: 'Pick a member, a start date and the number of weeks.' },
  { title: 'Follow progress', text: 'See how far each member is through their program.' },
]

// Illustration only: shows the shape of a training week.
const PREVIEW = [
  { day: 'Mon', title: 'Lower body strength', done: true },
  { day: 'Tue', title: 'Conditioning', done: true },
  { day: 'Wed', title: 'Rest and mobility', done: false },
  { day: 'Thu', title: 'Upper body strength', done: false },
]

export const Landing = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-inverse">F</span>
            FitTrack
          </span>
          <nav className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to={ROUTES.DASHBOARD} className={buttonClass('primary')}>Go to app</Link>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} className={buttonClass()}>Sign in</Link>
                <Link to={ROUTES.REGISTER} className={buttonClass('primary')}>Get started</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div className="rise">
            <h1 className="text-4xl font-semibold tracking-tight [text-wrap:balance] md:text-5xl">
              Run your gym&rsquo;s training in one place
            </h1>
            <p className="mt-4 max-w-md text-base text-secondary">
              Plan programs, assign trainers and follow every member&rsquo;s progress.
            </p>
            <div className="mt-8">
              <Link to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN} className={buttonClass('primary', 'px-5 py-2.5')}>
                {isAuthenticated ? 'Go to app' : 'Sign in'} <Icon name="arrow-right" />
              </Link>
            </div>
          </div>

          <div aria-hidden="true" className="rise rounded-xl border bg-sidebar p-4 [animation-delay:80ms]">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">Example week</p>
            <ul className="space-y-2">
              {PREVIEW.map((item) => (
                <li key={item.day} className="flex items-center gap-3 rounded-lg border bg-surface px-3 py-2.5 text-[13px]">
                  <span className="w-8 text-muted">{item.day}</span>
                  <span className="flex-1 font-medium">{item.title}</span>
                  <span className={item.done ? 'h-2 w-2 rounded-full bg-accent' : 'h-2 w-2 rounded-full border border-strong'} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-xl border bg-surface p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-subtle">
                <Icon name={feature.icon} />
              </span>
              <h2 className="mt-4 text-sm font-semibold">{feature.title}</h2>
              <p className="mt-1 text-[13px] text-muted">{feature.text}</p>
            </div>
          ))}
        </section>

        <section className="py-16">
          <h2 className="text-xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t pt-4">
                <span className="text-xs text-muted">Step {index + 1}</span>
                <h3 className="mt-1 text-sm font-semibold">{step.title}</h3>
                <p className="mt-1 text-[13px] text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted">FitTrack</footer>
    </div>
  )
}
