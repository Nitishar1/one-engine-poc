/** Add / Edit User Agreement: Agreement Content (multi-line). */
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppInput } from '@/components/common/AppInput';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { userAgreementHooks } from './userAgreement.api';
import { userAgreementSchema, type UserAgreementFormValues } from './userAgreement.schema';

export default function UserAgreementFormPage() {
  const page = useEntityFormPage(userAgreementHooks, ROUTES.userAgreement);
  const { control, handleSubmit } = useForm<UserAgreementFormValues>({
    resolver: zodResolver(userAgreementSchema),
    defaultValues: { agreementContent: '' },
    values: page.entity ? { agreementContent: page.entity.agreementContent } : undefined,
  });
  const title = page.isEdit ? 'Edit Agreement' : 'Add Agreement';

  return (
    <>
      <PageHeader title={title} description="Users accept this text before using ITAssistant." />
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
          <AppInput
            control={control}
            name="agreementContent"
            kind="textarea"
            label="Agreement Content"
            required
            rows={8}
            placeholder="Enter the agreement text"
          />
        </FormCard>
      )}
    </>
  );
}
