import { Icon } from '../../../../components/Icon'

interface WeekSelectorProps {
  weeks: string[]
  activeWeek: number
  onWeekChange: (weekIndex: number) => void
  onAddWeek: () => void
}

export const WeekSelector = ({ weeks, activeWeek, onWeekChange, onAddWeek }: WeekSelectorProps) => (
  <aside className="h-full min-h-0 w-16 overflow-y-auto border-r border-default bg-sidebar  md:w-48">
    <div className="space-y-2 p-4">
      {weeks.map((week, index) => {
        const isActive = activeWeek === index

        return (
          <button
            key={week}
            type="button"
            onClick={() => onWeekChange(index)}
            className={
              isActive
                ? 'w-full flex items-center justify-between p-3 rounded-lg border border-accent bg-surface-subtle text-primary group'
                : 'w-full flex items-center justify-between p-3 rounded-lg border border-transparent text-secondary hover:bg-surface-subtle group transition-all'
            }
          >
            <span className="hidden md:inline tabular-nums text-sm">{week}</span>
            <span className="md:hidden tabular-nums text-sm">W{index + 1}</span>
            <Icon name="chevron-right" className="opacity-0 group-hover:opacity-100" />
          </button>
        )
      })}
      <button
        type="button"
        onClick={onAddWeek}
        className="w-full flex items-center justify-center p-3 rounded-lg border border-dashed border-default text-secondary hover:border-accent hover:text-primary transition-all"
      >
        <Icon name="plus" />
      </button>
    </div>
  </aside>
)
