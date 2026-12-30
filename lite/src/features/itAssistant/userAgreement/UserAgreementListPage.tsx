/**
 * ITAssistant > User Agreement ("View Agreement"): search, sort, Language (opens the User Agreement Language
 * page), add / edit / delete, and a
 * view pop-up with the full text (Modified By / On and actions come from CrudListPage).
 */
import { useCallback, useState } from 'react';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { AppModal } from '@/components/common/AppModal';
import { CrudListPage } from '@/components/common/CrudListPage';
import { languagesPath, ROUTES } from '@/config/routes';
import { formatDateTime } from '@/utils/formatters';
import { userAgreementHooks } from './userAgreement.api';
import type { UserAgreement } from './userAgreement.schema';

const COLUMNS: ColumnsType<UserAgreement> = [
  {
    title: 'Agreement Content',
    dataIndex: 'agreementContent',
    ellipsis: true,
    sorter: (a, b) => a.agreementContent.localeCompare(b.agreementContent),
  },
];

const nameOf = (row: UserAgreement) =>
  row.agreementContent.length > 40
    ? `${row.agreementContent.slice(0, 40)}...`
    : row.agreementContent;
const searchValues = (row: UserAgreement) => [row.agreementContent, row.modifiedBy];

export default function UserAgreementListPage() {
  const navigate = useNavigate();
  const languageAction = useCallback(
    (row: UserAgreement) => [
      {
        label: 'Language',
        icon: <Languages size={15} />,
        onClick: () => navigate(languagesPath(ROUTES.userAgreement, row.id)),
      },
    ],
    [navigate],
  );
  const [viewing, setViewing] = useState<UserAgreement>();
  return (
    <CrudListPage
      title="User Agreement"
      description="The agreement users accept before ITAssistant runs anything on their PC."
      entityLabel="Agreement"
      listPath={ROUTES.userAgreement}
      hooks={userAgreementHooks}
      columns={COLUMNS}
      nameOf={nameOf}
      searchValues={searchValues}
      rowActions={languageAction}
      rowActionCount={1}
      onView={setViewing}
    >
      <AppModal
        title="User Agreement"
        open={Boolean(viewing)}
        onCancel={() => setViewing(undefined)}
        footer={null}
        width={680}
      >
        {viewing && (
          <>
            <p className="m-0 whitespace-pre-line text-[14px] leading-relaxed text-fg-secondary">
              {viewing.agreementContent}
            </p>
            <p className="m-0 mt-4 text-[12px] text-fg-muted">
              {viewing.modifiedBy} · {formatDateTime(viewing.modifiedOn)}
            </p>
          </>
        )}
      </AppModal>
    </CrudListPage>
  );
}
