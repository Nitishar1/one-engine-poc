/**
 * Orchestrator > Runbook Logs: past runs of a runbook between two dates.
 *
 * Functionality:
 * - logsFilterSchema: Runbook Name, Start Date and End Date are required, End >= Start.
 * - RunbookLog: one run (start / end, status, who ran it, result message).
 */
import dayjs from 'dayjs';
import { z } from 'zod';

export const logsFilterSchema = z
  .object({
    runbookId: z.string().min(1, 'Runbook Name is required'),
    /** YYYY-MM-DD */
    fromDate: z.string().min(1, 'Start Date is required'),
    toDate: z.string().min(1, 'End Date is required'),
  })
  .refine((f) => !f.fromDate || !f.toDate || !dayjs(f.toDate).isBefore(f.fromDate), {
    path: ['toDate'],
    message: 'End Date must be on or after Start Date',
  });

export type LogsFilterValues = z.infer<typeof logsFilterSchema>;

export type RunStatus = 'Success' | 'Failed' | 'Running';

export interface RunbookLog {
  logId: string;
  runbookId: string;
  runbookName: string;
  startedOn: string;
  /** null while running. */
  endedOn: string | null;
  status: RunStatus;
  executedBy: string;
  message: string;
}
