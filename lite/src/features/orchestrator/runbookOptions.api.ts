/**
 * Runbook names for the Runbook dropdowns of Runbook Scheduler and Runbook Logs
 * (GET /orchestrator/runbooks).
 */
import { useQuery } from '@tanstack/react-query';
import { http } from '@/services/api/axiosInstance';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

export interface RunbookOption {
  runbookId: string;
  runbookName: string;
}

export const useRunbookOptions = () =>
  useQuery({
    queryKey: ['orchestrator', 'runbook-options'],
    queryFn: ({ signal }) =>
      http.get<RunbookOption[]>(API_ENDPOINTS.runbooks, undefined, { signal }),
    staleTime: 5 * 60_000,
  });
