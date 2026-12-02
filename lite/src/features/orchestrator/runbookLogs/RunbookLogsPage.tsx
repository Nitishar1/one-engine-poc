/**
 * Orchestrator > Runbook Logs.
 *
 * Functionality:
 * - Filter: Runbook Name, Start Date, End Date (default the last 7 days), then Get Runbook Logs.
 * - Grid of the runs: Started On, Ended On, Duration, Status, Executed By, Message; search, sort
 *   and paging. Nothing loads until the button is pressed.
 */
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { ScrollText } from 'lucide-react';
import { AppButton } from '@/components/common/AppButton';
import { AppCard } from '@/components/common/AppCard';
import { AppDatePicker } from '@/components/common/AppDatePicker';
import { AppSelect } from '@/components/common/AppSelect';
import { AppTable } from '@/components/common/AppTable';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusTag } from '@/components/common/StatusTag';
import { formatDateTime, formatDuration } from '@/utils/formatters';
import { useRunbookOptions } from '../runbookOptions.api';
import { useRunbookLogs } from './runbookLogs.api';
import { logsFilterSchema, type LogsFilterValues, type RunbookLog } from './runbookLogs.schema';

const COLUMNS: ColumnsType<RunbookLog> = [
  {
    title: 'Started On',
    dataIndex: 'startedOn',
    defaultSortOrder: 'descend',
    sorter: (a, b) => a.startedOn.localeCompare(b.startedOn),
    render: (v: string) => <span className="tabular-nums">{formatDateTime(v)}</span>,
  },
  {
    title: 'Ended On',
    dataIndex: 'endedOn',
    render: (v: string | null) => (
      <span className="tabular-nums">{v ? formatDateTime(v) : 'Running...'}</span>
    ),
  },
  {
    title: 'Duration',
    key: 'duration',
    render: (_, row) =>
      row.endedOn ? formatDuration(dayjs(row.endedOn).diff(row.startedOn, 'second')) : '-',
  },
  { title: 'Status', dataIndex: 'status', render: (s: string) => <StatusTag status={s} /> },
  { title: 'Executed By', dataIndex: 'executedBy' },
  {
    title: 'Message',
    dataIndex: 'message',
    ellipsis: { showTitle: false },
    render: (text: string) => (
      <Tooltip title={text} placement="topLeft">
        <span className="text-fg-secondary">{text}</span>
      </Tooltip>
    ),
  },
];

const searchValues = (row: RunbookLog) => [row.status, row.executedBy, row.message];

export default function RunbookLogsPage() {
  const runbooks = useRunbookOptions();
  const [filter, setFilter] = useState<LogsFilterValues>();
  const logs = useRunbookLogs(filter);

  const { control, handleSubmit } = useForm<LogsFilterValues>({
    resolver: zodResolver(logsFilterSchema),
    defaultValues: {
      runbookId: '',
      fromDate: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
      toDate: dayjs().format('YYYY-MM-DD'),
    },
  });

  const onSearch = (f: LogsFilterValues) =>
    JSON.stringify(f) === JSON.stringify(filter) ? void logs.refetch() : setFilter(f);

  const runbookName = useMemo(
    () => runbooks.data?.find((r) => r.runbookId === filter?.runbookId)?.runbookName,
    [runbooks.data, filter],
  );

  return (
    <>
      <PageHeader title="Runbook Logs" description="Past runs of a runbook between two dates." />

      <form onSubmit={handleSubmit(onSearch)} noValidate className="mb-5">
        <AppCard bodyClassName="px-5 py-5">
          <div className="grid grid-cols-1 items-start gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_auto]">
            <AppSelect
              control={control}
              name="runbookId"
              label="Runbook Name"
              required
              placeholder="Select Runbook"
              loading={runbooks.isLoading}
              options={(runbooks.data ?? []).map((r) => ({
                label: r.runbookName,
                value: r.runbookId,
              }))}
            />
            <AppDatePicker control={control} name="fromDate" label="Start Date" required />
            <AppDatePicker control={control} name="toDate" label="End Date" required />
            <AppButton
              htmlType="submit"
              icon={<ScrollText size={15} />}
              loading={logs.isFetching}
              className="xl:mt-[26px]"
            >
              Get Runbook Logs
            </AppButton>
          </div>
        </AppCard>
      </form>

      {!filter ? (
        <AppCard>
          <EmptyState
            icon={ScrollText}
            title="No runbook selected"
            description="Choose a runbook and the dates, then press Get Runbook Logs."
          />
        </AppCard>
      ) : (
        <AppCard
          title={`Runbook Log(s)${runbookName ? ` - ${runbookName}` : ''}`}
          description={`${dayjs(filter.fromDate).format('DD MMM YYYY')} to ${dayjs(
            filter.toDate,
          ).format('DD MMM YYYY')}`}
          bodyClassName="p-4"
        >
          <AppTable<RunbookLog>
            rowKey="logId"
            columns={COLUMNS}
            data={logs.data}
            loading={logs.isFetching}
            error={logs.error}
            onRetry={() => void logs.refetch()}
            searchValues={searchValues}
            searchPlaceholder="Search logs..."
            emptyText="No runs in this date range"
          />
        </AppCard>
      )}
    </>
  );
}
