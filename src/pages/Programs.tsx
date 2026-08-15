import { buttonClass } from '../lib/styles'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Icon } from '../components/Icon'
import { Notice, PageHeader, Table } from '../components/ui'
import { API_ENDPOINTS, ROUTES } from '../constants'
import { useList } from '../lib/useApi'
import { usePermissions } from '../lib/usePermissions'
import type { Program } from '../features/programs/api/programs'

export const Programs = () => {
  const { managePrograms, isMember } = usePermissions()
  const programs = useList<Program>(API_ENDPOINTS.PROGRAM_LIST)

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader title="Programs & Training" subtitle={isMember ? 'Programs assigned to you' : "Your provider's programs"}>
          {managePrograms && (
            <Link
              to={ROUTES.CREATE_PROGRAM}
              className={buttonClass('primary')}
            >
              <Icon name="plus" /> Create Program
            </Link>
          )}
        </PageHeader>
        <Notice error={programs.error} />

        <Table head={['Name', 'Description', 'Enrollment code', '']} empty={programs.isLoading ? 'Loading…' : !programs.data?.length && 'No programs yet.'}>
          {programs.data?.map((program) => (
            <tr key={program.id}>
              <td>{program.name}</td>
              <td>{program.description || '—'}</td>
              <td className="tabular-nums">{program.enrollment_code}</td>
              <td className="text-right">
                <Link to={`${ROUTES.PROGRAMS}/${program.id}`} className="text-link hover:underline">
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </Layout>
  )
}
