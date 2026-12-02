/**
 * Add / Edit Tools Integration: a three-step form.
 *
 * Functionality:
 * 1. Tool details: Tool Name, Request Mechanism, API Type, Rest API URL, UserName, Password,
 *    Script Type. Next checks these fields.
 * 2. Script: Monaco editor in the language of the Script Type. An empty editor starts with a
 *    template for that type (the template follows the type while it is unchanged).
 * 3. Column mapping: tool column mapping and Store Alert. The last button reads Save when
 *    Store Alert is ticked and Submit when it is not; both validate everything and save the tool.
 * Back goes to the previous step (or to the list from step 1). Done steps can be clicked.
 * Edit: the password is never shown; leave it empty to keep the stored one.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Steps } from 'antd';
import { ArrowLeft, ArrowRight, Save } from 'lucide-react';
import { AppButton } from '@/components/common/AppButton';
import { AppCard } from '@/components/common/AppCard';
import { AppCheckbox } from '@/components/common/AppCheckbox';
import { AppInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import type { CodeEditor as CodeEditorType } from '@/components/common/CodeEditor';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { ColumnMappingEditor } from './ColumnMappingEditor';
import { toolHooks } from './tool.api';
import {
  API_TYPES,
  makeToolSchema,
  REQUEST_MECHANISMS,
  SCRIPT_TEMPLATES,
  SCRIPT_TYPES,
  STEP_FIELDS,
  type ToolFormValues,
} from './tool.schema';

// Monaco is large: load it only when the Script step opens.
const CodeEditor = lazy(() =>
  import('@/components/common/CodeEditor').then((m) => ({ default: m.CodeEditor })),
) as unknown as typeof CodeEditorType;

const STEPS = [
  { title: 'Tool details', content: 'API and credentials' },
  { title: 'Script', content: 'Reads the tool API' },
  { title: 'Column mapping', content: 'Tool fields to OneEngine' },
];

const TEMPLATES = Object.values(SCRIPT_TEMPLATES);

export default function ToolFormPage() {
  const page = useEntityFormPage(toolHooks, ROUTES.toolsIntegration);
  const schema = useMemo(() => makeToolSchema(page.isEdit), [page.isEdit]);
  const [step, setStep] = useState(0);

  const { control, handleSubmit, trigger, getValues, setValue } = useForm<ToolFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      toolName: '',
      restApiUrl: '',
      userName: '',
      password: '',
      script: '',
      columnMappings: [],
      storeAlert: false,
    },
    values: page.entity
      ? {
          toolName: page.entity.toolName,
          requestMechanism: page.entity.requestMechanism,
          apiType: page.entity.apiType,
          restApiUrl: page.entity.restApiUrl,
          userName: page.entity.userName,
          // Never returned by the backend; empty keeps the stored value.
          password: '',
          scriptType: page.entity.scriptType,
          script: page.entity.script,
          columnMappings: page.entity.columnMappings,
          storeAlert: page.entity.storeAlert,
        }
      : undefined,
  });

  const scriptType = useWatch({ control, name: 'scriptType' });
  const storeAlert = useWatch({ control, name: 'storeAlert' });
  const language = SCRIPT_TYPES.find((s) => s.value === scriptType)?.language ?? 'plaintext';

  // Empty script, or an untouched template of another type: start from this type's template.
  useEffect(() => {
    if (!scriptType) return;
    const current = getValues('script');
    if (!current.trim() || TEMPLATES.includes(current))
      setValue('script', SCRIPT_TEMPLATES[scriptType]);
  }, [scriptType, getValues, setValue]);

  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep(step + 1);
  };
  const back = () => (step === 0 ? page.back() : setStep(step - 1));
  const isLast = step === STEPS.length - 1;

  // A failed Save jumps to the first step with an error.
  const onInvalid = (errors: Partial<Record<keyof ToolFormValues, unknown>>) => {
    const first = STEP_FIELDS.findIndex((fields) => fields.some((f) => errors[f]));
    if (first >= 0) setStep(first);
  };

  const title = page.isEdit ? 'Edit Tools Integration' : 'Add Tools Integration';

  return (
    <>
      <PageHeader
        title={title}
        description="Connect a monitoring tool: its API, the script that reads it and how its fields map to OneEngine."
      />
      {page.loadError ? (
        <ErrorState error={page.loadError} />
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (isLast) void handleSubmit(page.submit, onInvalid)();
            else void next();
          }}
          className="oe-animate-in"
        >
          <AppCard
            title={title}
            description="Fields marked * are required."
            bodyClassName="px-5 py-6 sm:px-6"
            footer={
              <div className="flex w-full items-center justify-between gap-2">
                <AppButton
                  tone="secondary"
                  icon={<ArrowLeft size={15} />}
                  onClick={back}
                  disabled={page.isSaving}
                >
                  {step === 0 ? 'Cancel' : 'Back'}
                </AppButton>
                <AppButton
                  htmlType="submit"
                  loading={page.isSaving}
                  disabled={page.isLoading}
                  icon={isLast ? <Save size={15} /> : <ArrowRight size={15} />}
                  iconPlacement={isLast ? 'start' : 'end'}
                >
                  {isLast ? (storeAlert ? 'Save' : 'Submit') : 'Next'}
                </AppButton>
              </div>
            }
          >
            {page.isLoading ? (
              <LoadingState />
            ) : (
              <>
                <Steps
                  current={step}
                  items={STEPS}
                  onChange={(target) => target < step && setStep(target)}
                  className="!mb-7"
                />

                {step === 0 && (
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
                    <AppInput
                      control={control}
                      name="toolName"
                      label="Tool Name"
                      required
                      placeholder="Enter Monitoring Tool Name"
                    />
                    <AppSelect
                      control={control}
                      name="requestMechanism"
                      label="Request Mechanism"
                      required
                      placeholder="Select Request Type"
                      options={REQUEST_MECHANISMS.map((v) => ({ label: v, value: v }))}
                    />
                    <AppSelect
                      control={control}
                      name="apiType"
                      label="API Type"
                      required
                      placeholder="Select API Type"
                      options={API_TYPES.map((v) => ({ label: v, value: v }))}
                    />
                    <AppInput
                      control={control}
                      name="restApiUrl"
                      label="Rest API URL"
                      required
                      placeholder="https://tool.example.com/api"
                    />
                    <AppInput
                      control={control}
                      name="userName"
                      label="UserName"
                      required
                      autoComplete="off"
                      placeholder="Enter UserName"
                    />
                    <AppInput
                      control={control}
                      name="password"
                      kind="password"
                      label="Password"
                      required={!page.isEdit}
                      autoComplete="new-password"
                      placeholder="Enter Password"
                      hint={page.isEdit ? 'Leave empty to keep the current password.' : undefined}
                    />
                    <AppSelect
                      control={control}
                      name="scriptType"
                      label="Script Type"
                      required
                      placeholder="Select Script Type"
                      options={SCRIPT_TYPES.map((s) => ({ label: s.value, value: s.value }))}
                    />
                  </div>
                )}

                {step === 1 && (
                  <Suspense fallback={<LoadingState />}>
                    <CodeEditor
                      control={control}
                      name="script"
                      label={`Script (${scriptType ?? 'select a Script Type'})`}
                      language={language}
                      required
                      hint="The script OneEngine runs to read alerts from the tool."
                    />
                  </Suspense>
                )}

                {step === 2 && (
                  <div className="flex flex-col gap-7">
                    <ColumnMappingEditor
                      control={control}
                      name="columnMappings"
                      title="Tools Column Mapping"
                      fieldLabel="OneEngine Field Name"
                      parameterLabel="Tool Parameter Name"
                    />
                    <AppCheckbox
                      control={control}
                      name="storeAlert"
                      label="Store Alert"
                      hint="Also save the tool's alerts in the OneEngine alert store."
                    />
                  </div>
                )}
              </>
            )}
          </AppCard>
        </form>
      )}
    </>
  );
}
