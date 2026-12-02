import { useQuery } from '@tanstack/react-query';
import { http } from '@/services/api/axiosInstance';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import type { LogsFilterValues, RunbookLog } from './runbookLogs.schema';

/** GET /orchestrator/runbook-logs?runbookId=&fromDate=&toDate= . Loads only after the button. */
export const useRunbookLogs = (filter?: LogsFilterValues) =>
  useQuery({
    queryKey: ['orchestrator', 'runbook-logs', filter],
    queryFn: ({ signal }) => http.get<RunbookLog[]>(API_ENDPOINTS.runbookLogs, filter, { signal }),
    enabled: Boolean(filter),
  });
