import { Layout } from '../components/Layout'
import { MasterLoginForm } from '../features/auth/components/MasterLoginForm'

export const MasterLogin = () => (
  <Layout>
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md">
        <MasterLoginForm />
      </div>
    </div>
  </Layout>
)
