import { useState } from 'react'
import { Icon } from '../../../../components/Icon'
import type { BuilderDay, BuilderTask, SlotKind } from './programBuilderData'

interface ProgramDayGridProps {
  days: BuilderDay[]
}

const getTaskAccentClassName = (kind: BuilderTask['kind']) => {
  if (kind === 'nutrition') return 'text-warning'
  return 'text-primary'
}

const getTaskBorderClassName = (kind: BuilderTask['kind']) => {
  if (kind === 'nutrition') return 'hover:border-warning'
  return 'hover:border-accent'
}

const TaskCard = ({ task }: { task: BuilderTask }) => {
  const [isDragging, setIsDragging] = useState(false)

  if (task.kind === 'rest') {
    return (
      <div className="bg-sidebar p-3 border border-default border-dashed rounded-lg flex items-center justify-center h-24 ">
        <span className="tabular-nums text-[10px] text-muted">{task.title}</span>
      </div>
    )
  }

  return (
    <div
      className={`bg-surface p-3 border border-default rounded-lg group ${getTaskBorderClassName(
        task.kind,
      )} transition-all cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-50 -rotate-1 scale-[0.98]' : ''}`}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onTouchStart={() => setIsDragging(true)}
      onTouchEnd={() => setIsDragging(false)}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`font-medium uppercase text-[10px] ${getTaskAccentClassName(task.kind)}`}>
          {task.kind === 'nutrition' ? 'Nutrition' : 'Workout'}
        </span>
        <Icon name="chevron-right" className="text-muted" />
      </div>
      <h4 className="font-medium text-sm mb-1">{task.title}</h4>
      <p className="text-secondary text-[11px] tabular-nums">{task.meta}</p>
      {task.tags && (
        <div className="mt-3 flex gap-1">
          {task.tags.map((tag) => (
            <span key={tag} className="px-2 py-0.5 bg-surface-subtle text-[9px] rounded tabular-nums">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const DropSlot = ({ kind }: { kind: SlotKind }) => {
  const isDiet = kind === 'diet'

  return (
    <button
      type="button"
      className={`w-full border-2 border-dashed border-strong rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group ${
        isDiet ? 'hover:border-warning-border hover:bg-warning-bg' : 'hover:border-strong hover:bg-surface-subtle'
      }`}
    >
      <Icon name={isDiet ? 'clipboard' : 'plus'} className="text-muted" />
      <span className={`tabular-nums text-[10px] text-muted ${isDiet ? 'group-hover:text-warning' : 'group-hover:text-primary'}`}>
        {isDiet ? 'Assign diet' : 'Assign task'}
      </span>
    </button>
  )
}

export const ProgramDayGrid = ({ days }: ProgramDayGridProps) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-canvas">
    <div className="flex h-full min-w-max gap-4 overflow-x-auto overflow-y-hidden p-4 ">
      {days.map((day) => (
        <div key={day.id} className={`w-72 flex flex-col h-full ${day.faded ? 'opacity-80' : ''}`}>
          <div className="mb-4 flex items-center justify-between px-2">
            <span className="tabular-nums text-xs font-bold text-secondary tracking-widest uppercase">
              {day.label}
            </span>
            <span
              className={`text-[10px] tabular-nums bg-surface-subtle px-1.5 py-0.5 rounded ${
                day.faded ? 'text-secondary' : 'text-primary'
              }`}
            >
              {day.dayNumber}
            </span>
          </div>
          <div className="flex-1 bg-sidebar border border-default rounded-xl p-3 space-y-3 overflow-y-auto  ">
            {day.tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
            {day.slots.map((slot, index) => (
              <DropSlot key={`${day.id}-${slot}-${index}`} kind={slot} />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
)
