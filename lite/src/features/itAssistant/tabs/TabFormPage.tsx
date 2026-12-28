/**
 * Add / Update Tab: Tab, Tab Type, Tab Mode, Execution Mode, Tab Width, Icon (Upload Icon) and
 * Active (Yes / No switch; new tabs start active).
 */
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppImageUpload } from '@/components/common/AppImageUpload';
import { AppInput, AppNumberInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { AppSwitch } from '@/components/common/AppSwitch';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { tabHooks } from './tab.api';
import { EXECUTION_MODES, TAB_MODES, TAB_TYPES, tabSchema, type TabFormValues } from './tab.schema';

const toOptions = (values: readonly string[]) => values.map((v) => ({ label: v, value: v }));

export default function TabFormPage() {
  const page = useEntityFormPage(tabHooks, ROUTES.itTabs);
  const e = page.entity;
  const { control, handleSubmit } = useForm<TabFormValues>({
    resolver: zodResolver(tabSchema),
    defaultValues: { tabName: '', tabType: 'Default', tabWidth: 75, icon: '', isActive: true },
    values: e
      ? {
          tabName: e.tabName,
          tabType: e.tabType,
          tabMode: e.tabMode,
          executionMode: e.executionMode,
          tabWidth: e.tabWidth,
          icon: e.icon,
          isActive: e.isActive,
        }
      : undefined,
  });
  const title = page.isEdit ? 'Update Tab' : 'Add Tab';

  return (
    <>
      <PageHeader title={title} description="A tab of the ITAssistant app on users' PCs." />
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
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            <AppInput
              control={control}
              name="tabName"
              label="Tab"
              required
              placeholder="Enter Tab Name"
            />
            <AppSelect
              control={control}
              name="tabType"
              label="Tab Type"
              required
              placeholder="Select Tab Type"
              options={toOptions(TAB_TYPES)}
            />
            <AppSelect
              control={control}
              name="tabMode"
              label="Tab Mode"
              required
              placeholder="Select Tab Mode"
              options={toOptions(TAB_MODES)}
            />
            <AppSelect
              control={control}
              name="executionMode"
              label="Execution Mode"
              required
              placeholder="Select Execution Mode"
              options={toOptions(EXECUTION_MODES)}
            />
            <AppNumberInput
              control={control}
              name="tabWidth"
              label="Tab Width (%)"
              required
              min={10}
              max={100}
            />
            <AppImageUpload control={control} name="icon" />
            <AppSwitch control={control} name="isActive" label="Active" />
          </div>
        </FormCard>
      )}
    </>
  );
}
