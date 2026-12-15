/**
 * Add / Update Agent.
 *
 * Functionality:
 * - Agent Name (locked after create), Agent Category, Agent Sub Category (the list follows the
 *   category), Function Name, Script Type, Icon (image upload), Parameters (Add Parameter),
 *   Short Description, Full Description, Prerequisites, Script (Monaco editor in the language of
 *   the Script Type), Is Default, and on edit an Active switch (new agents are active).
 * - Parameters are edited in the Add Parameter pop-up (name + data type).
 * - Add opens with the tab / sub category the user came from (?category=...&sub=...).
 * - Save and Cancel return to the list on the agent's tab and sub category.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppCheckbox } from '@/components/common/AppCheckbox';
import { AppInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { AppSwitch } from '@/components/common/AppSwitch';
import type { CodeEditor as CodeEditorType } from '@/components/common/CodeEditor';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { agentHooks } from './agent.api';
import {
  AGENT_CATEGORIES,
  AGENT_SCRIPT_TYPES,
  agentSchema,
  SUB_CATEGORIES,
  type AgentCategory,
  type AgentFormValues,
} from './agent.schema';
import { AgentIconUpload } from './AgentIconUpload';
import { AgentParametersField } from './AgentParametersModal';

// Monaco is large: loaded with this page only when the form opens.
const CodeEditor = lazy(() =>
  import('@/components/common/CodeEditor').then((m) => ({ default: m.CodeEditor })),
) as unknown as typeof CodeEditorType;

/** The list page on the agent's own tab and sub category. */
const listUrl = (category: string, sub: string) =>
  `${ROUTES.agentRepository}?${new URLSearchParams(sub ? { category, sub } : { category })}`;

export default function AgentFormPage() {
  const [params] = useSearchParams();
  // Save and Cancel go back to the tab / sub category of the agent being edited.
  const [backTo, setBackTo] = useState<string>(ROUTES.agentRepository);
  const page = useEntityFormPage(agentHooks, backTo);
  const e = page.entity;

  // New agent: start in the tab / sub category the user came from.
  const start = useMemo(() => {
    const c = params.get('category') as AgentCategory;
    const category = AGENT_CATEGORIES.includes(c) ? c : 'Agents';
    const s = params.get('sub') ?? '';
    return { category, subCategory: SUB_CATEGORIES[category].includes(s) ? s : '' };
  }, [params]);

  const { control, handleSubmit, getValues, setValue } = useForm<AgentFormValues>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      agentName: '',
      category: start.category,
      subCategory: start.subCategory,
      functionName: '',
      parameters: [],
      icon: '',
      shortDescription: '',
      fullDescription: '',
      prerequisites: '',
      script: '',
      isDefault: false,
      isActive: true,
    },
    values: e
      ? {
          agentName: e.agentName,
          category: e.category,
          subCategory: e.subCategory,
          functionName: e.functionName,
          scriptType: e.scriptType,
          parameters: e.parameters,
          icon: e.icon,
          shortDescription: e.shortDescription,
          fullDescription: e.fullDescription,
          prerequisites: e.prerequisites,
          script: e.script,
          isDefault: e.isDefault,
          // Agents saved before the Active switch existed count as active.
          isActive: e.isActive ?? true,
        }
      : undefined,
  });

  const category = useWatch({ control, name: 'category' });
  const subCategory = useWatch({ control, name: 'subCategory' });
  useEffect(() => setBackTo(listUrl(category, subCategory)), [category, subCategory]);
  const scriptType = useWatch({ control, name: 'scriptType' });
  const language = AGENT_SCRIPT_TYPES.find((s) => s.value === scriptType)?.language ?? 'plaintext';

  // A sub category of another category is cleared when the category changes.
  useEffect(() => {
    const sub = getValues('subCategory');
    if (category && sub && !SUB_CATEGORIES[category].includes(sub)) setValue('subCategory', '');
  }, [category, getValues, setValue]);

  const title = page.isEdit ? 'Update Agent' : 'Add Agent';

  return (
    <>
      <PageHeader title={title} description="An agent is a script that runbooks can call." />
      {page.loadError ? (
        <ErrorState error={page.loadError} />
      ) : (
        <FormCard
          title={title}
          onSubmit={handleSubmit(page.submit)}
          onBack={page.back}
          saving={page.isSaving}
          loading={page.isLoading}
        >
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
              <AppInput
                control={control}
                name="agentName"
                label="Agent Name"
                required
                disabled={page.isEdit}
                placeholder="Enter Agent Name"
                hint={page.isEdit ? 'The name cannot be changed.' : undefined}
              />
              <AppSelect
                control={control}
                name="category"
                label="Agent Category"
                required
                placeholder="Select Category"
                options={AGENT_CATEGORIES.map((c) => ({ label: c, value: c }))}
              />
              <AppSelect
                control={control}
                name="subCategory"
                label="Agent Sub Category"
                required
                placeholder="Select Sub Category"
                options={(SUB_CATEGORIES[category] ?? []).map((s) => ({ label: s, value: s }))}
              />
              <AppInput
                control={control}
                name="functionName"
                label="Function Name"
                required
                placeholder="e.g. RestartService"
              />
              <AppSelect
                control={control}
                name="scriptType"
                label="Script Type"
                required
                placeholder="Select Script Type"
                options={AGENT_SCRIPT_TYPES.map((s) => ({ label: s.value, value: s.value }))}
              />
              <div className="md:col-span-1 xl:col-span-3">
                <AgentIconUpload control={control} />
              </div>
            </div>

            <AgentParametersField control={control} />

            <AppInput
              control={control}
              name="shortDescription"
              kind="textarea"
              label="Short Description"
              required
              rows={2}
              placeholder="One or two lines shown on the agent card"
            />
            <AppInput
              control={control}
              name="fullDescription"
              kind="textarea"
              label="Full Description"
              required
              rows={5}
              placeholder="What the agent does, in detail"
            />
            <AppInput
              control={control}
              name="prerequisites"
              kind="textarea"
              label="Prerequisites"
              required
              rows={4}
              placeholder="Hardware, software and access the agent needs"
            />

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-end gap-6">
                <AppCheckbox control={control} name="isDefault" label="Is Default" />
              </div>
              <Suspense fallback={<LoadingState />}>
                <CodeEditor
                  control={control}
                  name="script"
                  label={`Script${scriptType ? ` (${scriptType})` : ''}`}
                  language={language}
                  required
                  height={320}
                />
              </Suspense>
            </div>
            {page.isEdit && (
              <AppSwitch
                control={control}
                name="isActive"
                label="Active"
                hint="Inactive agents stay in the repository but runbooks cannot use them."
              />
            )}
          </div>
        </FormCard>
      )}
    </>
  );
}
