/**
 * Add / Update Tab Item ("Add TabItem").
 *
 * Functionality:
 * - Tab (from the Tabs page); its Tab Mode and the Control Name are shown read-only.
 * - Execution Mode, This Can Help With, When Should I Use This, What Will This Do, How Long Will
 *   It Take, Action Type, Script Type (required when Action Type is Script), Success / Failure /
 *   UserPrompt Message, Popup Tabs (another tab, optional), Icon, Active.
 * - Tab Content (text) and Execution Script (Monaco editor in the Script Type's language).
 */
import { lazy, Suspense, useMemo } from 'react';
import { Input } from 'antd';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppImageUpload } from '@/components/common/AppImageUpload';
import { AppInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { AppSwitch } from '@/components/common/AppSwitch';
import type { CodeEditor as CodeEditorType } from '@/components/common/CodeEditor';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { FormField } from '@/components/common/FormField';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { tabHooks } from '../tabs/tab.api';
import { EXECUTION_MODES } from '../tabs/tab.schema';
import { tabItemHooks } from './tabItem.api';
import {
  ACTION_TYPES,
  controlNameOf,
  ITEM_SCRIPT_TYPES,
  tabItemSchema,
  type TabItem,
  type TabItemFormValues,
} from './tabItem.schema';

// Monaco is large: loaded with this page only.
const CodeEditor = lazy(() =>
  import('@/components/common/CodeEditor').then((m) => ({ default: m.CodeEditor })),
) as unknown as typeof CodeEditorType;

const toOptions = (values: readonly string[]) => values.map((v) => ({ label: v, value: v }));

/** A read-only value shown like an input (Tab Mode, Control Name). */
const ReadOnly = ({ label, value }: { label: string; value: string }) => (
  <FormField label={label} required>
    <Input value={value} readOnly disabled placeholder={label} />
  </FormField>
);

export default function TabItemFormPage() {
  const page = useEntityFormPage(tabItemHooks, ROUTES.itTabItems);
  const tabs = tabHooks.useList();
  const e = page.entity;

  const { control, handleSubmit } = useForm<TabItemFormValues>({
    resolver: zodResolver(tabItemSchema),
    defaultValues: {
      tabId: '',
      helpWith: '',
      whenToUse: '',
      whatItDoes: '',
      howLong: '',
      scriptType: '',
      successMessage: '',
      failureMessage: '',
      userPromptMessage: '',
      popupTabId: '',
      icon: '',
      isActive: true,
      tabContent: '',
      executionScript: '',
    },
    values: e
      ? {
          tabId: e.tabId,
          executionMode: e.executionMode,
          helpWith: e.helpWith,
          whenToUse: e.whenToUse,
          whatItDoes: e.whatItDoes,
          howLong: e.howLong,
          actionType: e.actionType,
          scriptType: e.scriptType,
          successMessage: e.successMessage,
          failureMessage: e.failureMessage,
          userPromptMessage: e.userPromptMessage,
          popupTabId: e.popupTabId,
          icon: e.icon,
          isActive: e.isActive,
          tabContent: e.tabContent,
          executionScript: e.executionScript,
        }
      : undefined,
  });

  const tabId = useWatch({ control, name: 'tabId' });
  const actionType = useWatch({ control, name: 'actionType' });
  const scriptType = useWatch({ control, name: 'scriptType' });
  const tab = useMemo(() => tabs.data?.find((t) => t.id === tabId), [tabs.data, tabId]);
  const language = ITEM_SCRIPT_TYPES.find((s) => s.value === scriptType)?.language ?? 'plaintext';
  const tabOptions = (tabs.data ?? []).map((t) => ({ label: t.tabName, value: t.id }));

  // Script Type is only kept for scripts.
  const submit = (v: TabItemFormValues) =>
    page.submit({
      ...v,
      scriptType: v.actionType === 'Script' ? (v.scriptType as TabItem['scriptType']) : '',
    });

  const title = page.isEdit ? 'Update Tab Item' : 'Add Tab Item';

  return (
    <>
      <PageHeader title={title} description="An action shown inside an ITAssistant tab." />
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
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
              <AppSelect
                control={control}
                name="tabId"
                label="Tab"
                required
                placeholder="Select Tab Name"
                loading={tabs.isLoading}
                options={tabOptions}
              />
              <ReadOnly label="Tab Mode" value={tab?.tabMode ?? ''} />
              <AppSelect
                control={control}
                name="executionMode"
                label="Execution Mode"
                required
                placeholder="Select"
                options={toOptions(EXECUTION_MODES)}
              />
              <AppInput
                control={control}
                name="helpWith"
                label="This Can Help With"
                required
                placeholder="Enter This Can Help With"
              />
              <AppInput
                control={control}
                name="whenToUse"
                label="When Should I Use This"
                required
                placeholder="Enter When Should I Use This"
              />
              <AppInput
                control={control}
                name="whatItDoes"
                label="What Will This Do"
                required
                placeholder="Enter What Will This Do"
              />
              <AppInput
                control={control}
                name="howLong"
                label="How Long Will It Take"
                required
                placeholder="Enter How Long Will It Take"
              />
              <ReadOnly label="Control Name" value={tab ? controlNameOf(tab.tabMode) : ''} />
              <AppSelect
                control={control}
                name="actionType"
                label="Action Type"
                required
                placeholder="Select"
                options={toOptions(ACTION_TYPES)}
              />
              <AppSelect
                control={control}
                name="scriptType"
                label="Script Type"
                required={actionType === 'Script'}
                disabled={actionType !== 'Script'}
                placeholder="Select"
                options={ITEM_SCRIPT_TYPES.map((s) => ({ label: s.value, value: s.value }))}
              />
              <AppInput
                control={control}
                name="successMessage"
                label="Success Message"
                required
                placeholder="Enter Success Message"
              />
              <AppSelect
                control={control}
                name="popupTabId"
                label="Popup Tabs"
                allowClear
                placeholder="Select Popup Tab Name"
                options={tabOptions.filter((o) => o.value !== tabId)}
              />
              <AppInput
                control={control}
                name="failureMessage"
                label="Failure Message"
                required
                placeholder="Enter Failure Message"
              />
              <AppInput
                control={control}
                name="userPromptMessage"
                label="UserPrompt Message"
                required
                placeholder="Enter UserPrompt Message"
              />
              <AppImageUpload control={control} name="icon" buttonLabel="Choose File" />
              <AppSwitch control={control} name="isActive" label="Active" />
            </div>

            <AppInput
              control={control}
              name="tabContent"
              kind="textarea"
              label="Tab Content"
              required
              rows={3}
              placeholder="Enter Tab Content"
            />
            <Suspense fallback={<LoadingState />}>
              <CodeEditor
                control={control}
                name="executionScript"
                label={`Execution Script${scriptType ? ` (${scriptType})` : ''}`}
                language={language}
                height={240}
              />
            </Suspense>
          </div>
        </FormCard>
      )}
    </>
  );
}
