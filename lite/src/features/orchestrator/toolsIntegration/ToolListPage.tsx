/**
 * Orchestrator > Tools Integration list: Tool Name, Request Type, API Type, Script Type, Store
 * Alert; search, sort, add / edit / delete (Modified By / On and actions from CrudListPage).
 */
import { Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CrudListPage } from '@/components/common/CrudListPage';
import { ROUTES } from '@/config/routes';
import { toolHooks } from './tool.api';
import type { Tool } from './tool.schema';

const COLUMNS: ColumnsType<Tool> = [
  {
    title: 'Tool Name',
    dataIndex: 'toolName',
    sorter: (a, b) => a.toolName.localeCompare(b.toolName),
  },
  { title: 'Request Type', dataIndex: 'requestMechanism' },
  { title: 'API Type', dataIndex: 'apiType' },
  { title: 'Script Type', dataIndex: 'scriptType', render: (t: string) => <Tag>{t}</Tag> },
  {
    title: 'Store Alert',
    dataIndex: 'storeAlert',
    render: (on: boolean) => (on ? <Tag color="blue">Yes</Tag> : <Tag>No</Tag>),
  },
];

const nameOf = (row: Tool) => row.toolName;
const searchValues = (row: Tool) => [row.toolName, row.requestMechanism, row.scriptType];

export default function ToolListPage() {
  return (
    <CrudListPage
      title="Tools Integration"
      description="Monitoring tools OneEngine reads alerts from, with their script and column mapping."
      entityLabel="Tools Integration"
      listPath={ROUTES.toolsIntegration}
      hooks={toolHooks}
      columns={COLUMNS}
      nameOf={nameOf}
      searchValues={searchValues}
    />
  );
}
