/**
 * ITAssistant > Tab Items ("View Tab Item(s)"): Tab Name and Tab Type (from the item's tab), Help
 * With, Execution Mode, Action Type, Status; search, sort, Language (opens the Tab Item Language page),
 * add / edit / delete (Modified By / On
 * and actions from CrudListPage).
 */
import { useCallback, useMemo } from 'react';
import { Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { CrudListPage } from '@/components/common/CrudListPage';
import { StatusTag } from '@/components/common/StatusTag';
import { languagesPath, ROUTES } from '@/config/routes';
import { tabHooks } from '../tabs/tab.api';
import { tabItemHooks } from './tabItem.api';
import type { TabItem } from './tabItem.schema';

export default function TabItemListPage() {
  const navigate = useNavigate();
  const languageAction = useCallback(
    (row: TabItem) => [
      {
        label: 'Language',
        icon: <Languages size={15} />,
        onClick: () => navigate(languagesPath(ROUTES.itTabItems, row.id)),
      },
    ],
    [navigate],
  );
  const tabs = tabHooks.useList();
  const tabOf = useMemo(() => {
    const byId = new Map((tabs.data ?? []).map((t) => [t.id, t]));
    return (row: TabItem) => byId.get(row.tabId);
  }, [tabs.data]);

  const columns = useMemo<ColumnsType<TabItem>>(
    () => [
      {
        title: 'Tab Name',
        key: 'tabName',
        sorter: (a, b) => (tabOf(a)?.tabName ?? '').localeCompare(tabOf(b)?.tabName ?? ''),
        render: (_, row) => tabOf(row)?.tabName ?? '-',
      },
      { title: 'Tab Type', key: 'tabType', render: (_, row) => tabOf(row)?.tabType ?? '-' },
      { title: 'Help With', dataIndex: 'helpWith', ellipsis: true },
      { title: 'Execution Mode', dataIndex: 'executionMode' },
      {
        title: 'Action Type',
        dataIndex: 'actionType',
        render: (a: string, row) => (
          <span className="flex flex-wrap gap-1">
            <Tag>{a}</Tag>
            {row.scriptType && <Tag color="blue">{row.scriptType}</Tag>}
          </span>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'isActive',
        render: (active: boolean) => <StatusTag status={active ? 'Active' : 'Inactive'} />,
      },
    ],
    [tabOf],
  );

  const searchValues = useMemo(
    () => (row: TabItem) => [tabOf(row)?.tabName, row.helpWith, row.executionMode, row.actionType],
    [tabOf],
  );

  const nameOf = useMemo(
    () => (row: TabItem) => `${tabOf(row)?.tabName ?? 'Tab'} - ${row.helpWith}`,
    [tabOf],
  );

  return (
    <CrudListPage
      title="Tab Configuration"
      description="The actions shown inside each ITAssistant tab."
      entityLabel="Tab Item"
      listPath={ROUTES.itTabItems}
      hooks={tabItemHooks}
      columns={columns}
      nameOf={nameOf}
      searchValues={searchValues}
      rowActions={languageAction}
      rowActionCount={1}
    />
  );
}
