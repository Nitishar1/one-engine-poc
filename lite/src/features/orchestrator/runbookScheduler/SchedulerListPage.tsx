/**
 * Orchestrator > Runbook Scheduler list: Scheduler Name, Runbook, Recurrence, Start, End Date,
 * Repeat (interval and time window), Next Occurrence and Status; search, sort, add / edit /
 * delete (Modified By / On and actions from CrudListPage).
 */
import { useMemo } from 'react';
import type { ColumnsType } from 'antd/es/table';
import { CrudListPage } from '@/components/common/CrudListPage';
import { StatusTag } from '@/components/common/StatusTag';
import { ROUTES } from '@/config/routes';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { useRunbookOptions } from '../runbookOptions.api';
import { schedulerHooks } from './scheduler.api';
import { describeRecurrence, intervalLabel, type RunbookSchedule } from './scheduler.schema';

const nameOf = (row: RunbookSchedule) => row.schedulerName;

export default function SchedulerListPage() {
  const runbooks = useRunbookOptions();
  const runbookName = useMemo(() => {
    const names = new Map((runbooks.data ?? []).map((r) => [r.runbookId, r.runbookName]));
    return (row: RunbookSchedule) => row.runbookName ?? names.get(row.runbookId) ?? '-';
  }, [runbooks.data]);

  const columns = useMemo<ColumnsType<RunbookSchedule>>(
    () => [
      {
        title: 'Scheduler Name',
        dataIndex: 'schedulerName',
        sorter: (a, b) => a.schedulerName.localeCompare(b.schedulerName),
      },
      { title: 'Runbook Name', key: 'runbook', render: (_, row) => runbookName(row) },
      { title: 'Recurrence', key: 'recurrence', render: (_, row) => describeRecurrence(row) },
      {
        title: 'Start',
        key: 'start',
        sorter: (a, b) =>
          `${a.startDate} ${a.startTime}`.localeCompare(`${b.startDate} ${b.startTime}`),
        render: (_, row) => (
          <span className="tabular-nums">
            {formatDate(row.startDate)} {row.startTime}
          </span>
        ),
      },
      {
        title: 'End Date',
        key: 'endDate',
        render: (_, row) => (row.hasEndDate ? formatDate(row.endDate) : 'No end date'),
      },
      {
        title: 'Repeat',
        key: 'repeat',
        render: (_, row) =>
          row.repeat
            ? `Every ${intervalLabel(row.repeatInterval).toLowerCase()}, ${row.startTime} - ${
                row.endTime && row.endTime !== '00:00' ? row.endTime : 'end of day'
              }`
            : '-',
      },
      {
        title: 'Next Occurrence',
        dataIndex: 'nextOccurrence',
        render: (v?: string | null) => (
          <span className="tabular-nums">{v ? formatDateTime(v) : '-'}</span>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        render: (s?: string) => <StatusTag status={s ?? 'Inactive'} />,
      },
    ],
    [runbookName],
  );

  const searchValues = useMemo(
    () => (row: RunbookSchedule) => [
      row.schedulerName,
      runbookName(row),
      row.recurrence,
      row.status,
    ],
    [runbookName],
  );

  return (
    <CrudListPage
      title="Runbook Scheduler"
      description="Schedules that run runbooks automatically: once, daily or weekly, optionally repeating during the day."
      entityLabel="Scheduler"
      listPath={ROUTES.runbookScheduler}
      hooks={schedulerHooks}
      columns={columns}
      nameOf={nameOf}
      searchValues={searchValues}
    />
  );
}
