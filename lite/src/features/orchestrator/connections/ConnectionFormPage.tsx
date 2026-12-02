/**
 * Add / Edit Connection.
 *
 * Functionality:
 * - Connection Type, Connection Name, Domain\User Name, Password, Additional Password, Key Path
 *   and Key Authentication (Key Path is enabled and required only when it is ticked).
 * - Edit: the passwords are never shown; leave them empty to keep the stored ones.
 */
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppCheckbox } from '@/components/common/AppCheckbox';
import { AppInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { ErrorState } from '@/components/common/ErrorState';
import { FormCard } from '@/components/common/FormCard';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/config/routes';
import { useEntityFormPage } from '@/hooks/useEntityFormPage';
import { connectionHooks } from './connection.api';
import {
  CONNECTION_TYPES,
  makeConnectionSchema,
  type ConnectionFormValues,
} from './connection.schema';

export default function ConnectionFormPage() {
  const page = useEntityFormPage(connectionHooks, ROUTES.connections);
  const schema = useMemo(() => makeConnectionSchema(page.isEdit), [page.isEdit]);

  const { control, handleSubmit } = useForm<ConnectionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      connectionName: '',
      userName: '',
      password: '',
      additionalPassword: '',
      keyAuthentication: false,
      keyPath: '',
    },
    values: page.entity
      ? {
          connectionType: page.entity.connectionType,
          connectionName: page.entity.connectionName,
          userName: page.entity.userName,
          // Never returned by the backend; empty keeps the stored value.
          password: '',
          additionalPassword: '',
          keyAuthentication: page.entity.keyAuthentication,
          keyPath: page.entity.keyPath,
        }
      : undefined,
  });
  const keyAuthentication = useWatch({ control, name: 'keyAuthentication' });
  const keepHint = page.isEdit ? 'Leave empty to keep the current password.' : undefined;

  return (
    <>
      <PageHeader
        title={page.isEdit ? 'Edit Connection' : 'Add Connection'}
        description="Runbooks use these credentials to connect to their targets."
      />
      {page.loadError ? (
        <ErrorState error={page.loadError} />
      ) : (
        <FormCard
          title={page.isEdit ? 'Edit Connection' : 'Add Connection'}
          onSubmit={handleSubmit(page.submit)}
          onBack={page.back}
          saving={page.isSaving}
          loading={page.isLoading}
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            <AppSelect
              control={control}
              name="connectionType"
              label="Connection Type"
              required
              placeholder="Select Connection Type"
              options={CONNECTION_TYPES.map((t) => ({ label: t, value: t }))}
            />
            <AppInput
              control={control}
              name="connectionName"
              label="Connection Name"
              required
              placeholder="Enter Connection Name"
            />
            <AppInput
              control={control}
              name="userName"
              label="Domain\User Name"
              required
              placeholder="Enter Domain\User Name"
            />
            <AppInput
              control={control}
              name="password"
              kind="password"
              label="Password"
              required={!page.isEdit}
              autoComplete="new-password"
              placeholder="Enter Password"
              hint={keepHint}
            />
            <AppInput
              control={control}
              name="additionalPassword"
              kind="password"
              label="Additional Password"
              autoComplete="new-password"
              placeholder="Enter Password"
              hint={keepHint}
            />
            <AppInput
              control={control}
              name="keyPath"
              label="Key Path"
              required={keyAuthentication}
              disabled={!keyAuthentication}
              placeholder="e.g. C:\keys\id_rsa"
            />
            <AppCheckbox
              control={control}
              name="keyAuthentication"
              label="Key Authentication"
              hint="Sign in with a private key instead of only a password."
              className="md:col-start-3"
            />
          </div>
        </FormCard>
      )}
    </>
  );
}
