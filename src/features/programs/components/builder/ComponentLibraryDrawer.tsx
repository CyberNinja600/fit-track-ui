import { Icon } from '../../../../components/Icon'
import type { LibraryItem } from './programBuilderData'

interface ComponentLibraryDrawerProps {
  workouts: LibraryItem[]
  nutrition: LibraryItem[]
  isOpen: boolean
  onFilterClick: () => void
}

const LibraryCard = ({ item }: { item: LibraryItem }) => (
  <div
    className={`bg-surface p-3 border border-default rounded cursor-grab transition-all ${
      item.color === 'tertiary' ? 'hover:border-warning' : 'hover:border-accent'
    }`}
  >
    <div className="flex items-center gap-2 mb-2">
      <Icon name="dumbbell" className={item.color === 'tertiary' ? 'text-warning' : 'text-secondary'} />
      <span className="font-medium text-xs">{item.title}</span>
    </div>
    {item.progress && (
      <div className="h-1 bg-surface rounded overflow-hidden">
        <div className={`h-full bg-accent ${item.progress}`} />
      </div>
    )}
    {item.meta && <p className="text-[10px] text-secondary">{item.meta}</p>}
  </div>
)

export const ComponentLibraryDrawer = ({ workouts, nutrition, isOpen, onFilterClick }: ComponentLibraryDrawerProps) => (
  <div
    className={`fixed right-0 top-16 bottom-16 w-80 bg-surface border-l border-default z-40 transform transition-transform duration-300 flex flex-col ${
      isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
    }`}
  >
    <div className="p-6 border-b border-default flex items-center justify-between">
      <h3 className="tabular-nums text-xs font-bold text-primary tracking-widest">Component library</h3>
      <button type="button" aria-label="Filter" onClick={onFilterClick} className="text-muted hover:text-primary">
        <Icon name="list-checks" />
      </button>
    </div>
    <div className="flex-1 overflow-y-auto  p-4 space-y-6">
      <div>
        <span className="text-[10px] tabular-nums text-secondary block mb-3">Workouts</span>
        <div className="grid grid-cols-1 gap-2">
          {workouts.map((item) => (
            <LibraryCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      <div>
        <span className="text-[10px] tabular-nums text-secondary block mb-3">Nutrition profiles</span>
        <div className="grid grid-cols-1 gap-2">
          {nutrition.map((item) => (
            <LibraryCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      <div className="mt-8 border border-default rounded-lg p-4 bg-surface overflow-hidden relative">
        <span className="absolute top-2 right-2 tabular-nums text-[8px] text-secondary">System monitor</span>
        <h4 className="text-[10px] tabular-nums text-secondary mb-4">Volume accumulation</h4>
        <div className="flex items-end gap-1 h-20">
          <div className="flex-1 bg-neutral-border h-[30%] rounded-t-sm" />
          <div className="flex-1 bg-strong h-[45%] rounded-t-sm" />
          <div className="flex-1 bg-[var(--text-muted)] h-[60%] rounded-t-sm" />
          <div className="flex-1 bg-[var(--text-secondary)] h-[85%] rounded-t-sm" />
          <div className="flex-1 bg-accent h-[95%] rounded-t-sm " />
          <div className="flex-1 bg-neutral-border h-[20%] rounded-t-sm" />
          <div className="flex-1 bg-neutral-border h-[10%] rounded-t-sm" />
        </div>
      </div>
    </div>
  </div>
)
