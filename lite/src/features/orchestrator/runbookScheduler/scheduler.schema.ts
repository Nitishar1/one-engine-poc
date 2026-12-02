/**
 * Orchestrator > Runbook Scheduler: when runbooks run automatically.
 *
 * Functionality:
 * - Scheduler Name, Runbook, Recurrence (One Time / Daily / Weekly), Start Date and Time.
 * - Daily: every N days. Weekly: every N weeks on the chosen days.
 * - Repeat Runbook Every: run again every interval (15 minutes ... 12 hours) until End Time
 *   ("00:00" = no end time) on each run day.
 * - End Date (optional) and Make as Active.
 * - The backend works out Next Occurrence and Status (Active / Inactive / Completed).
 */
import dayjs from 'dayjs';
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { identifier } from '@/utils/validators';

export const RECURRENCES = ['One Time', 'Daily', 'Weekly'] as const;
export type Recurrence = (typeof RECURRENCES)[number];

export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/** Repeat interval choices, in minutes. */
export const REPEAT_INTERVALS = [
  { label: '15 Minutes', value: 15 },
  { label: '30 Minutes', value: 30 },
  { label: '1 Hour', value: 60 },
  { label: '2 Hours', value: 120 },
  { label: '4 Hours', value: 240 },
  { label: '6 Hours', value: 360 },
  { label: '12 Hours', value: 720 },
];

export const intervalLabel = (minutes?: number | null) =>
  REPEAT_INTERVALS.find((i) => i.value === minutes)?.label ?? '-';

export type SchedulerStatus = 'Active' | 'Inactive' | 'Completed';

export interface RunbookSchedule extends BaseEntity {
  schedulerName: string;
  runbookId: string;
  recurrence: Recurrence;
  /** YYYY-MM-DD */
  startDate: string;
  /** HH:mm */
  startTime: string;
  /** Every N days (Daily) or weeks (Weekly). */
  recurEvery: number;
  daysOfWeek: string[];
  repeat: boolean;
  /** Minutes; 0 when repeat is off. */
  repeatInterval: number;
  /** HH:mm, '00:00' = no end time. */
  endTime: string;
  hasEndDate: boolean;
  endDate: string;
  isActive: boolean;
  /** Filled by the backend. */
  runbookName?: string;
  nextOccurrence?: string | null;
  status?: SchedulerStatus;
}

export const schedulerSchema = z
  .object({
    schedulerName: identifier('Scheduler Name', 100),
    runbookId: z.string().min(1, 'Runbook Name is required'),
    recurrence: z.enum(RECURRENCES, { error: 'Select a recurrence' }),
    startDate: z.string().min(1, 'Start Date is required'),
    startTime: z.string().min(1, 'Start Time is required'),
    recurEvery: z
      .number({ error: 'Enter a number' })
      .int('Whole numbers only')
      .min(1, 'At least 1')
      .max(365, 'At most 365'),
    daysOfWeek: z.array(z.string()),
    repeat: z.boolean(),
    /** null = not chosen yet. */
    repeatInterval: z.number().nullable(),
    endTime: z.string(),
    hasEndDate: z.boolean(),
    endDate: z.string(),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.recurrence === 'Weekly' && !v.daysOfWeek.length)
      ctx.addIssue({ code: 'custom', path: ['daysOfWeek'], message: 'Select at least one day' });
    if (v.repeat && !v.repeatInterval)
      ctx.addIssue({ code: 'custom', path: ['repeatInterval'], message: 'Select an interval' });
    if (v.repeat && v.endTime && v.endTime !== '00:00' && v.endTime <= v.startTime)
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'End Time must be after Start Time (or 00:00 for no end time)',
      });
    if (v.hasEndDate && !v.endDate)
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End Date is required' });
    if (v.hasEndDate && v.endDate && dayjs(v.endDate).isBefore(v.startDate))
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End Date must be on or after Start Date',
      });
  });

export type SchedulerFormValues = z.infer<typeof schedulerSchema>;

/** "Daily, every 2 days" / "Weekly on Mon, Wed" / "One time" for the grid. */
export function describeRecurrence(s: RunbookSchedule) {
  if (s.recurrence === 'One Time') return 'One time';
  const unit = s.recurrence === 'Daily' ? 'day' : 'week';
  const every = s.recurEvery > 1 ? `every ${s.recurEvery} ${unit}s` : `every ${unit}`;
  return s.recurrence === 'Weekly'
    ? `Weekly ${every} on ${s.daysOfWeek.join(', ')}`
    : `Daily, ${every}`;
}
