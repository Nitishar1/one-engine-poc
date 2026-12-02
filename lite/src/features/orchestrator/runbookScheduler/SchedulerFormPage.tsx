/**
 * Add / Edit Runbook Scheduler.
 *
 * Functionality:
 * - Scheduler Name and Runbook Name (runbooks from the API).
 * - Select Recurrence (One Time / Daily / Weekly) next to Start Date and Start Time.
 * - Daily: Recur every N day(s). Weekly: Recur every N week(s) and the days of the week.
 * - Repeat Runbook Every: interval (15 minutes ... 12 hours) and End Time for each run day
 *   ("00:00" = no end time). Only for Daily / Weekly.
 * - End Date (optional) and Make as Active.
 */
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { AppCheckbox, AppCheckboxGroup } from '@/components/common/AppCheckbox';
import { AppDatePicker, AppRadioGroup, AppTimePicker } from '@/components/common/AppDatePicker';
import { AppInput, AppNumberInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { useRunbookOptions } from '../runbookOptions.api';
import { schedulerHooks } from './scheduler.api';
import {
  RECURRENCES,
  REPEAT_INTERVALS,
  schedulerSchema,
  WEEK_DAYS,
  type SchedulerFormValues,
} from './scheduler.schema';

export default function SchedulerFormPage() {
  const page = useEntityFormPage(schedulerHooks, ROUTES.runbookScheduler);
  const runbooks = useRunbookOptions();

  const { control, handleSubmit } = useForm<SchedulerFormValues>({
    resolver: zodResolver(schedulerSchema),
    defaultValues: {
      schedulerName: '',
      runbookId: '',
      recurrence: 'Daily',
      startDate: dayjs().format('YYYY-MM-DD'),
      startTime: '09:00',
      recurEvery: 1,
      daysOfWeek: [],
      repeat: false,
      repeatInterval: null,
      endTime: '00:00',
      hasEndDate: false,
      endDate: '',
      isActive: true,
    },
    values: page.entity
      ? {
          schedulerName: page.entity.schedulerName,
          runbookId: page.entity.runbookId,
          recurrence: page.entity.recurrence,
          startDate: page.entity.startDate,
          startTime: page.entity.startTime,
          recurEvery: page.entity.recurEvery,
          daysOfWeek: page.entity.daysOfWeek,
          repeat: page.entity.repeat,
          repeatInterval: page.entity.repeatInterval || null,
          endTime: page.entity.endTime,
          hasEndDate: page.entity.hasEndDate,
          endDate: page.entity.endDate,
          isActive: page.entity.isActive,
        }
      : undefined,
  });

  const recurrence = useWatch({ control, name: 'recurrence' });
  const repeat = useWatch({ control, name: 'repeat' });
  const hasEndDate = useWatch({ control, name: 'hasEndDate' });
  const recurring = recurrence !== 'One Time';

  // Settings that don't apply to the chosen recurrence are not saved.
  const submit = (v: SchedulerFormValues) =>
    page.submit({
      ...v,
      recurEvery: recurring ? v.recurEvery : 1,
      daysOfWeek: recurrence === 'Weekly' ? v.daysOfWeek : [],
      repeat: recurring && v.repeat,
      repeatInterval: recurring && v.repeat ? (v.repeatInterval ?? 0) : 0,
      endTime: recurring && v.repeat ? v.endTime || '00:00' : '00:00',
      endDate: v.hasEndDate ? v.endDate : '',
    });

  const title = page.isEdit ? 'Update Runbook Scheduler' : 'Add Runbook Scheduler';

  return (
    <>
      <PageHeader title={title} description="Run a runbook automatically on a schedule." />
      {page.loadError ? (
        <ErrorState error={page.loadError} />
      ) : (
        <FormCard
          title={title}
          onSubmit={handleSubmit(submit)}
          onBack={page.back}
          saving={page.isSaving}
          loading={page.isLoading}
        >
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <AppInput
                control={control}
                name="schedulerName"
                label="Scheduler Name"
                required
                placeholder="Enter the Scheduler Name"
              />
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
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <div className="flex flex-col gap-5">
                <AppRadioGroup
                  control={control}
                  name="recurrence"
                  label="Select Recurrence"
                  required
                  options={RECURRENCES.map((r) => ({ label: r, value: r }))}
                />
                {recurring && (
                  <AppNumberInput
                    control={control}
                    name="recurEvery"
                    label={`Recur every (${recurrence === 'Daily' ? 'days' : 'weeks'})`}
                    min={1}
                    max={365}
                    required
                    className="max-w-[220px]"
                  />
                )}
                {recurrence === 'Weekly' && (
                  <AppCheckboxGroup
                    control={control}
                    name="daysOfWeek"
                    label="On these days"
                    required
                    className="max-w-[220px]"
                    options={WEEK_DAYS.map((d) => ({ label: d, value: d }))}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 content-start gap-x-4 gap-y-5">
                <AppDatePicker control={control} name="startDate" label="Start Date" required />
                <AppTimePicker control={control} name="startTime" label="Start Time" required />
              </div>
            </div>

            {recurring && (
              <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 md:grid-cols-[220px_1fr_1fr]">
                <AppCheckbox control={control} name="repeat" label="Repeat Runbook Every" />
                {repeat && (
                  <>
                    <AppSelect
                      control={control}
                      name="repeatInterval"
                      label="Interval"
                      required
                      placeholder="Select interval"
                      options={REPEAT_INTERVALS}
                    />
                    <AppTimePicker
                      control={control}
                      name="endTime"
                      label="End Time"
                      hint="00:00 means no end time."
                    />
                  </>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-4 md:grid-cols-[220px_1fr_1fr]">
              <AppCheckbox control={control} name="hasEndDate" label="End Date" />
              {hasEndDate && (
                <AppDatePicker control={control} name="endDate" label="End Date" required />
              )}
            </div>

            <AppCheckbox
              control={control}
              name="isActive"
              label="Make as Active"
              hint="Inactive schedulers are kept but do not run."
            />
          </div>
        </FormCard>
      )}
    </>
  );
}
