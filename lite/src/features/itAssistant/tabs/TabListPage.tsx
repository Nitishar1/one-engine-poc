/**
 * ITAssistant > Tabs ("View Tab(s)"): Tab Name (with icon), Tab Type, Tab Mode, Execution Mode,
 * Width, Status; search, sort, Language (opens the Tab Language page), add / edit / delete (Modified By / On and actions from
 * CrudListPage).
 */
import { useCallback } from 'react';
import { Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { CrudListPage } from '@/components/common/CrudListPage';
import { StatusTag } from '@/components/common/StatusTag';
import { languagesPath, ROUTES } from '@/config/routes';
import { tabHooks } from './tab.api';
import type { ItTab } from './tab.schema';

const COLUMNS: ColumnsType<ItTab> = [
  {
    title: 'Tab Name',
    dataIndex: 'tabName',
    sorter: (a, b) => a.tabName.localeCompare(b.tabName),
    render: (name: string, row) => (
      <span className="flex items-center gap-2">
        {row.icon && <img src={row.icon} alt="" className="h-6 w-6 rounded object-cover" />}
        {name}
      </span>
    ),
  },
  { title: 'Tab Type', dataIndex: 'tabType' },
  { title: 'Tab Mode', dataIndex: 'tabMode', render: (m: string) => <Tag>{m}</Tag> },
  { title: 'Execution Mode', dataIndex: 'executionMode' },
  { title: 'Width', dataIndex: 'tabWidth', render: (w: number) => `${w}%` },
  {
    title: 'Status',
    dataIndex: 'isActive',
    render: (active: boolean) => <StatusTag status={active ? 'Active' : 'Inactive'} />,
  },
];

const nameOf = (row: ItTab) => row.tabName;
const searchValues = (row: ItTab) => [row.tabName, row.tabType, row.tabMode, row.executionMode];

export default function TabListPage() {
  const navigate = useNavigate();
  const languageAction = useCallback(
    (row: ItTab) => [
      {
        label: 'Language',
        icon: <Languages size={15} />,
        onClick: () => navigate(languagesPath(ROUTES.itTabs, row.id)),
      },
    ],
    [navigate],
  );
  return (
    <CrudListPage
      title="Tab(s)"
      description="Tabs shown in the ITAssistant app on users' PCs."
      entityLabel="Tab"
      listPath={ROUTES.itTabs}
      hooks={tabHooks}
      columns={COLUMNS}
      nameOf={nameOf}
      searchValues={searchValues}
      rowActions={languageAction}
      rowActionCount={1}
    />
  );
}
