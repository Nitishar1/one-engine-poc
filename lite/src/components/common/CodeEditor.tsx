/**
 * Monaco code editor (the editor of VS Code) bound to React Hook Form.
 *
 * Monaco is bundled from the installed `monaco-editor` package instead of a CDN, so it also works
 * on machines without internet access. Only the base editor worker is loaded: C#, PowerShell and
 * Python get syntax colouring without language workers. The editor follows the light / dark theme.
 */
import { loader, Editor } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useTheme } from '@/hooks/useTheme';
import { FormField } from './FormField';
import { LoadingState } from './LoadingState';

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

interface CodeEditorProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** Monaco language id: 'csharp', 'powershell', 'python', 'shell', 'javascript' ... */
  language: string;
  required?: boolean;
  hint?: string;
  height?: number;
}

export function CodeEditor<T extends FieldValues>({
  control,
  name,
  label,
  language,
  required,
  hint,
  height = 360,
}: CodeEditorProps<T>) {
  const { isDark } = useTheme();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormField label={label} required={required} error={fieldState.error?.message} hint={hint}>
          <div
            className={`overflow-hidden rounded-[var(--oe-radius)] border ${
              fieldState.error ? 'border-danger' : 'border-line-strong'
            }`}
          >
            <Editor
              height={height}
              language={language}
              theme={isDark ? 'vs-dark' : 'light'}
              value={field.value ?? ''}
              onChange={(v) => field.onChange(v ?? '')}
              loading={<LoadingState />}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
                wordWrap: 'on',
              }}
            />
          </div>
        </FormField>
      )}
    />
  );
}
