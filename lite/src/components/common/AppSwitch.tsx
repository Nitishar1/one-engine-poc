import { Switch } from 'antd';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

interface AppSwitchProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  hint?: string;
  className?: string;
}

/** Yes / No switch bound to React Hook Form, label on the left (e.g. "Active" on edit pages). */
export function AppSwitch<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  className = '',
}: AppSwitchProps<T>) {
  const id = `field-${name}`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className={`flex flex-col gap-1 ${className}`}>
          <div className="flex items-center gap-3">
            <label htmlFor={id} className="text-[13.5px] font-medium text-fg">
              {label}
            </label>
            <Switch
              id={id}
              checked={Boolean(field.value)}
              onChange={field.onChange}
              checkedChildren="Yes"
              unCheckedChildren="No"
            />
          </div>
          {hint && <span className="text-[12.5px] text-fg-muted">{hint}</span>}
        </div>
      )}
    />
  );
}
