/**
 * Orchestrator > Connections list: search, sort, add / edit / delete (Modified By / On and the
 * actions are added by CrudListPage).
 */
import { Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CrudListPage } from '@/components/common/CrudListPage';
import { ROUTES } from '@/config/routes';
import { connectionHooks } from './connection.api';
import type { Connection } from './connection.schema';

const COLUMNS: ColumnsType<Connection> = [
  {
    title: 'Connection Name',
    dataIndex: 'connectionName',
    ellipsis: true,
    sorter: (a, b) => a.connectionName.localeCompare(b.connectionName),
  },
  { title: 'Connection Type', dataIndex: 'connectionType', render: (t: string) => <Tag>{t}</Tag> },
  { title: 'User Name', dataIndex: 'userName' },
  {
    title: 'Key Authentication',
    dataIndex: 'keyAuthentication',
    render: (on: boolean) => (on ? <Tag color="blue">Yes</Tag> : <Tag>No</Tag>),
  },
];

const nameOf = (row: Connection) => row.connectionName;
const searchValues = (row: Connection) => [row.connectionName, row.connectionType, row.userName];

export default function ConnectionListPage() {
  return (
    <CrudListPage
      title="Connections"
      description="Credentials runbooks use to connect to servers, databases and devices."
      entityLabel="Connection"
      listPath={ROUTES.connections}
      hooks={connectionHooks}
      columns={COLUMNS}
      nameOf={nameOf}
      searchValues={searchValues}
    />
  );
}
