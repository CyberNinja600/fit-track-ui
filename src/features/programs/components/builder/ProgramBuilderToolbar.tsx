import { Icon } from '../../../../components/Icon'

interface ProgramBuilderToolbarProps {
  onSaveDraft: () => void
  onDeploy: () => void
}

export const ProgramBuilderToolbar = ({ onSaveDraft, onDeploy }: ProgramBuilderToolbarProps) => (
  <section className="h-20 border-b border-default flex items-center justify-between px-4 md:px-6 bg-surface">
    <div>
      <h1 className="font-semibold text-xl  flex items-center gap-3">
        Program Builder
        <span className="text-secondary tabular-nums text-sm border border-default px-2 py-0.5 rounded">
          ID: BK-772
        </span>
      </h1>
      <p className="text-secondary text-[13px] font-medium">Hypertrophy Block A: Phase 1</p>
    </div>
    <div className="flex gap-3">
      <button
        type="button"
        onClick={onSaveDraft}
        className="flex items-center gap-2 px-4 py-2 border border-default rounded-lg text-[13px] font-bold hover:bg-surface-subtle transition-colors"
      >
        <Icon name="save" />
        Save draft
      </button>
      <button
        type="button"
        onClick={onDeploy}
        className="flex items-center gap-2 px-4 py-2 bg-accent text-inverse rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity"
      >
        <Icon name="arrow-right" />
        Deploy
      </button>
    </div>
  </section>
)
