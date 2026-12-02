import { DatePicker, Radio, TimePicker } from 'antd';
import dayjs from 'dayjs';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import type { SelectOption } from '@/types/common.types';
import { FormField } from './FormField';

interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  disabled?: boolean;
}

/** Date picker bound to React Hook Form. The value is a 'YYYY-MM-DD' string ('' = empty). */
export function AppDatePicker<T extends FieldValues>({
  control,
  name,
  label,
  required,
  hint,
  className,
  disabled,
}: BaseProps<T>) {
  const id = `field-${name}`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          htmlFor={id}
          hint={hint}
          className={className}
        >
          <DatePicker
            id={id}
            className="!w-full"
            format="DD-MM-YYYY"
            disabled={disabled}
            status={fieldState.error ? 'error' : undefined}
            value={field.value ? dayjs(field.value) : null}
            onChange={(d) => field.onChange(d ? d.format('YYYY-MM-DD') : '')}
            onBlur={field.onBlur}
          />
        </FormField>
      )}
    />
  );
}

/** 24-hour time picker bound to React Hook Form. The value is an 'HH:mm' string ('' = empty). */
export function AppTimePicker<T extends FieldValues>({
  control,
  name,
  label,
  required,
  hint,
  className,
  disabled,
}: BaseProps<T>) {
  const id = `field-${name}`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          htmlFor={id}
          hint={hint}
          className={className}
        >
          <TimePicker
            id={id}
            className="!w-full"
            format="HH:mm"
            minuteStep={5}
            disabled={disabled}
            status={fieldState.error ? 'error' : undefined}
            value={field.value ? dayjs(`2000-01-01T${field.value}`) : null}
            onChange={(t) => field.onChange(t ? t.format('HH:mm') : '')}
            onBlur={field.onBlur}
          />
        </FormField>
      )}
    />
  );
}

interface RadioGroupProps<T extends FieldValues> extends BaseProps<T> {
  options: SelectOption[];
  /** Options stacked (default) or in one row. */
  direction?: 'vertical' | 'horizontal';
}

/** Radio buttons bound to React Hook Form (e.g. One Time / Daily / Weekly). */
export function AppRadioGroup<T extends FieldValues>({
  control,
  name,
  label,
  required,
  hint,
  className,
  disabled,
  options,
  direction = 'vertical',
}: RadioGroupProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField
          label={label}
          required={required}
          error={fieldState.error?.message}
          hint={hint}
          className={className}
        >
          <Radio.Group
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
            disabled={disabled}
            options={options}
            className={direction === 'vertical' ? 'flex flex-col gap-2.5' : 'flex flex-wrap gap-4'}
          />
        </FormField>
      )}
    />
  );
}
