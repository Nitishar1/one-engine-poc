/**
 * Icon field of the agent form ("Choose File" in the old system).
 *
 * Functionality: pick a PNG / JPG / GIF / WEBP / SVG image up to 150 KB; it is stored with the
 * agent as a data URL and shown as a preview. Remove goes back to the default globe icon.
 * The image is only ever shown in <img>, so an SVG cannot run scripts.
 */
import { useRef, useState } from 'react';
import { ImageUp, X } from 'lucide-react';
import { Controller, type Control } from 'react-hook-form';
import { AppButton } from '@/components/common/AppButton';
import { FormField } from '@/components/common/FormField';
import { AgentIcon } from './AgentCard';
import { ICON_MAX_BYTES, ICON_TYPES, type AgentFormValues } from './agent.schema';

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export function AgentIconUpload({ control }: { control: Control<AgentFormValues> }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  return (
    <Controller
      control={control}
      name="icon"
      render={({ field }) => (
        <FormField label="Icon" error={error} hint="PNG, JPG, GIF, WEBP or SVG, up to 150 KB.">
          <div className="flex items-center gap-3">
            <AgentIcon icon={field.value} size={48} />
            <input
              ref={input}
              type="file"
              accept={ICON_TYPES.join(',')}
              className="hidden"
              aria-label="Agent icon"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                if (!ICON_TYPES.includes(file.type)) {
                  setError('Choose a PNG, JPG, GIF, WEBP or SVG image');
                  return;
                }
                if (file.size > ICON_MAX_BYTES) {
                  setError('The image must be 150 KB or smaller');
                  return;
                }
                setError('');
                field.onChange(await readAsDataUrl(file));
              }}
            />
            <AppButton
              tone="secondary"
              icon={<ImageUp size={15} />}
              onClick={() => input.current?.click()}
            >
              Choose File
            </AppButton>
            {field.value && (
              <AppButton
                tone="secondary"
                icon={<X size={15} />}
                onClick={() => field.onChange('')}
                aria-label="Remove icon"
              >
                Remove
              </AppButton>
            )}
          </div>
        </FormField>
      )}
    />
  );
}
