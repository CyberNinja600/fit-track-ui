import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface PillSpot {
  key: string
  top: number
  height: number
  left: number
  barLeft: number
}

const BAR_HALF = 1.5 // half of .nav-pill::before's 3px width

// Every page mounts its own sidebar, so the last position lives outside React to glide from.
let last: PillSpot | null = null

const move = (group: HTMLElement, track: HTMLElement, pill: HTMLElement) => {
  const target = [...group.querySelectorAll<HTMLElement>('[data-nav-selected]')].find((el) => el.getClientRects().length)
  pill.hidden = !target
  if (!target) return

  const box = group.getBoundingClientRect()
  const rect = target.getBoundingClientRect()
  const subRail = target.parentElement?.querySelector<HTMLElement>('[data-nav-rail]')
  const rail = subRail && subRail.getClientRects().length ? subRail : track
  const railRect = rail.getBoundingClientRect()
  const borderLeft = parseFloat(getComputedStyle(pill).borderLeftWidth) || 0

  const next: PillSpot = {
    key: target.dataset.navSelected!,
    top: rect.top - box.top,
    height: rect.height,
    left: rect.left - box.left,
    barLeft: railRect.left + railRect.width / 2 - rect.left - borderLeft - BAR_HALF,
  }
  const place = (spot: PillSpot) => {
    pill.style.top = `${spot.top}px`
    pill.style.bottom = `${box.height - spot.top - spot.height}px`
    pill.style.left = `${spot.left}px`
    pill.style.setProperty('--nav-bar-left', `${spot.barLeft}px`)
  }

  if (last && last.key !== next.key) {
    // Start from the old spot, then let the leading edge move first.
    pill.className = 'nav-pill'
    place(last)
    void pill.offsetHeight
    pill.className = `nav-pill animate ${next.top > last.top ? 'move-down' : 'move-up'}`
    place(next)
  } else if (
    pill.style.top !== `${next.top}px` ||
    pill.style.bottom !== `${box.height - next.top - next.height}px` ||
    pill.style.left !== `${next.left}px` ||
    pill.style.getPropertyValue('--nav-bar-left') !== `${next.barLeft}px`
  ) {
    // Same item, new layout (or first render): appear in place.
    pill.className = 'nav-pill'
    place(next)
  }
  last = next
}

/** Vertical navigation with one highlight that slides to whichever child has data-nav-selected. */
export const NavPillGroup = ({ children }: { children: ReactNode }) => {
  const group = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLSpanElement>(null)
  const pill = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => move(group.current!, track.current!, pill.current!))

  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => move(group.current!, track.current!, pill.current!))
    observer.observe(group.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={group} className="nav-pill-group">
      <span ref={track} aria-hidden="true" className="nav-guide-track" />
      <span ref={pill} aria-hidden="true" className="nav-pill" />
      {children}
    </div>
  )
}
