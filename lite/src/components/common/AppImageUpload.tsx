/**
 * Image upload bound to React Hook Form ("Upload Icon" / "Choose File").
 *
 * Functionality: pick a PNG / JPG / GIF / WEBP / SVG image up to `maxKb` (default 150 KB); it is
 * stored as a data URL and shown as a preview. Remove clears it. The image is only ever shown in
 * <img>, so an SVG cannot run scripts.
 */
import { useRef, useState } from 'react';
import { ImageUp, ImageOff, X } from 'lucide-react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { AppButton } from './AppButton';
import { FormField } from './FormField';

const TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

interface AppImageUploadProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  buttonLabel?: string;
  maxKb?: number;
}

export function AppImageUpload<T extends FieldValues>({
  control,
  name,
  label = 'Icon',
  buttonLabel = 'Upload Icon',
  maxKb = 150,
}: AppImageUploadProps<T>) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormField
          label={label}
          error={error}
          hint={`PNG, JPG, GIF, WEBP or SVG, up to ${maxKb} KB.`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line bg-surface-alt text-fg-muted">
              {field.value ? (
                <img src={field.value} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageOff size={18} aria-hidden />
              )}
            </span>
            <input
              ref={input}
              type="file"
              accept={TYPES.join(',')}
              className="hidden"
              aria-label={label}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                if (!TYPES.includes(file.type))
                  return setError('Choose a PNG, JPG, GIF, WEBP or SVG image');
                if (file.size > maxKb * 1024)
                  return setError(`The image must be ${maxKb} KB or smaller`);
                setError('');
                field.onChange(await readAsDataUrl(file));
              }}
            />
            <AppButton
              tone="secondary"
              icon={<ImageUp size={15} />}
              onClick={() => input.current?.click()}
            >
              {buttonLabel}
            </AppButton>
            {field.value && (
              <AppButton tone="secondary" icon={<X size={15} />} onClick={() => field.onChange('')}>
                Remove
              </AppButton>
            )}
          </div>
        </FormField>
      )}
    />
  );
}
