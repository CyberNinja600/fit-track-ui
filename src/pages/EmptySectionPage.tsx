import { ROUTES } from '../constants'
import { Layout } from '../components/Layout'
import { Icon } from '../components/Icon'
import { Btn } from '../components/ui'
import { useNavigate } from 'react-router-dom'

interface EmptySectionPageProps {
  title: string
  description?: string
  actionLabel?: string
  actionRoute?: string
  showAction?: boolean
}

export const EmptySectionPage = ({
  title,
  description = 'This section is currently empty.',
  actionLabel,
  actionRoute = ROUTES.CREATE_PROGRAM,
  showAction = false,
}: EmptySectionPageProps) => {
  const navigate = useNavigate()

  return (
    <Layout>
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-md rounded-xl border bg-surface p-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-[13px] text-muted">{description}</p>
          {showAction && actionLabel && (
            <Btn tone="primary" onClick={() => navigate(actionRoute)} className="mt-4">
              <Icon name="plus" /> {actionLabel}
            </Btn>
          )}
        </div>
      </div>
    </Layout>
  )
}
