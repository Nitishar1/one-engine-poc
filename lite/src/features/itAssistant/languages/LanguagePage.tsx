/**
 * Shared "Update <X> Language" page used by Tabs, Tab Items and User Agreement.
 *
 * Functionality:
 * - Form on top: Select Language plus the translated fields (all required). Read-only values
 *   (e.g. the Tab of a tab item) are shown first.
 * - Grid below: the languages already added (search, sort, edit, delete). Edit loads the row
 *   into the form ("Update"); Save then updates it. Each language can be added once.
 * - Cancel returns to the list page.
 */
import { useMemo, useState } from 'react';
import { Input } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppCard } from '@/components/common/AppCard';
import { AppInput } from '@/components/common/AppInput';
import { AppSelect } from '@/components/common/AppSelect';
import { AppTable } from '@/components/common/AppTable';
import { FormCard } from '@/components/common/FormCard';
import { FormField } from '@/components/common/FormField';
import { PageHeader } from '@/components/common/PageHeader';
import { RowActions } from '@/components/common/RowActions';
import { useConfirmDelete } from '@/hooks/useConfirmDelete';
import { formatDateTime } from '@/utils/formatters';
import { optionalText, requiredText } from '@/utils/validators';
import { useLanguages, useTranslationHooks, type Translation } from './language.api';

export interface LanguageField<F extends string> {
  name: F;
  label: string;
  /** Multi-line text (keeps line breaks). */
  textarea?: boolean;
  max?: number;
  /** Column title when the field is shown in the grid. */
  gridTitle?: string;
}

interface LanguagePageProps<F extends string> {
  /** e.g. "Tab Language". */
  title: string;
  description: string;
  /** API of the parent rows, e.g. API_ENDPOINTS.itTabs. */
  parentEndpoint: string;
  /** Name of the parent row shown in the card title (e.g. the tab name). */
  parentName?: string;
  /** List page to go back to. */
  backTo: string;
  fields: LanguageField<F>[];
  readOnly?: { label: string; value: string }[];
}

type Values = Record<string, string | number | undefined>;

export function LanguagePage<F extends string>({
  title,
  description,
  parentEndpoint,
  parentName,
  backTo,
  fields,
  readOnly = [],
}: LanguagePageProps<F>) {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const hooks = useTranslationHooks<F>(parentEndpoint, id);
  const rows = hooks.useList();
  const save = hooks.useSave();
  const remove = hooks.useRemove();
  const languages = useLanguages();
  const confirmDelete = useConfirmDelete();
  const [editing, setEditing] = useState<Translation<F>>();

  const schema = useMemo(
    () =>
      z.object({
        languageId: z.number({ error: 'Language is required' }),
        ...Object.fromEntries(
          fields.map((f) => [
            f.name,
            f.textarea
              ? optionalText(f.label, f.max ?? 5000).refine(
                  (v) => v.length > 0,
                  `${f.label} is required`,
                )
              : requiredText(f.label, f.max ?? 500),
          ]),
        ),
      }),
    [fields],
  );
  const empty = useMemo<Values>(
    () => ({ languageId: undefined, ...Object.fromEntries(fields.map((f) => [f.name, ''])) }),
    [fields],
  );
  const { control, handleSubmit, reset } = useForm<Values>({
    resolver: zodResolver(schema) as unknown as Resolver<Values>,
    defaultValues: empty,
  });

  const startNew = () => {
    setEditing(undefined);
    reset(empty);
  };
  const startEdit = (row: Translation<F>) => {
    setEditing(row);
    reset({
      languageId: row.languageId,
      ...Object.fromEntries(fields.map((f) => [f.name, row[f.name]])),
    });
  };

  const submit = (values: Values) => {
    const languageId = Number(values.languageId);
    const languageName =
      languages.data?.find((l) => l.languageId === languageId)?.languageName ?? '';
    const input = { ...values, languageId, languageName, parentId: id } as Omit<
      Translation<F>,
      'id' | 'modifiedBy' | 'modifiedOn'
    >;
    save.mutate({ id: editing?.id, input }, { onSuccess: startNew });
  };

  // A language can be added once; the row being edited keeps its own.
  const used = new Set(
    (rows.data ?? []).filter((r) => r.id !== editing?.id).map((r) => r.languageId),
  );
  const languageOptions = (languages.data ?? []).map((l) => ({
    label: l.languageName,
    value: l.languageId,
    disabled: used.has(l.languageId),
  }));

  const columns: ColumnsType<Translation<F>> = [
    ...fields
      .filter((f) => f.gridTitle)
      .map((f) => ({
        title: f.gridTitle,
        dataIndex: f.name,
        ellipsis: true,
        sorter: (a: Translation<F>, b: Translation<F>) =>
          String(a[f.name]).localeCompare(String(b[f.name])),
      })),
    {
      title: 'Language',
      dataIndex: 'languageName',
      sorter: (a, b) => a.languageName.localeCompare(b.languageName),
    },
    {
      title: 'Modified By',
      dataIndex: 'modifiedBy',
      sorter: (a, b) => a.modifiedBy.localeCompare(b.modifiedBy),
    },
    {
      title: 'Modified On',
      dataIndex: 'modifiedOn',
      render: (value: string) => <span className="tabular-nums">{formatDateTime(value)}</span>,
      sorter: (a, b) => a.modifiedOn.localeCompare(b.modifiedOn),
      defaultSortOrder: 'descend',
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: 'actions',
      width: 90,
      align: 'right',
      render: (_, row) => (
        <RowActions
          entityName={row.languageName}
          onEdit={() => startEdit(row)}
          onDelete={() =>
            confirmDelete('Language', row.languageName, async () => {
              await remove.mutateAsync(row.id);
              if (editing?.id === row.id) startNew();
            })
          }
        />
      ),
    },
  ];

  const cardTitle = `${editing ? 'Update' : 'Add'} ${title}${parentName ? ` · ${parentName}` : ''}`;

  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="flex flex-col gap-5">
        <FormCard
          title={cardTitle}
          description={
            editing ? (
              <span>
                Editing the {editing.languageName} text.{' '}
                <button type="button" className="text-primary underline" onClick={startNew}>
                  Add another language instead
                </button>
              </span>
            ) : undefined
          }
          onSubmit={handleSubmit(submit)}
          onBack={() => navigate(backTo)}
          saving={save.isPending}
          submitLabel={editing ? 'Update' : 'Save'}
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
            {readOnly.map((r) => (
              <FormField key={r.label} label={r.label} required>
                <Input value={r.value} readOnly disabled placeholder={r.label} />
              </FormField>
            ))}
            <AppSelect
              control={control}
              name="languageId"
              label="Select Language"
              required
              placeholder="Select a Language"
              loading={languages.isLoading}
              options={languageOptions}
            />
            {fields
              .filter((f) => !f.textarea)
              .map((f) => (
                <AppInput
                  key={f.name}
                  control={control}
                  name={f.name}
                  label={f.label}
                  required
                  placeholder={`Enter ${f.label}`}
                />
              ))}
          </div>
          {fields
            .filter((f) => f.textarea)
            .map((f) => (
              <div key={f.name} className="mt-5">
                <AppInput
                  control={control}
                  name={f.name}
                  kind="textarea"
                  label={f.label}
                  required
                  rows={5}
                  placeholder={`Enter ${f.label}`}
                />
              </div>
            ))}
        </FormCard>

        <AppCard title="Languages" bodyClassName="p-4">
          <AppTable<Translation<F>>
            rowKey="id"
            columns={columns}
            data={rows.data}
            loading={rows.isLoading}
            error={rows.error}
            onRetry={() => void rows.refetch()}
            searchValues={(r) => [r.languageName, ...fields.map((f) => r[f.name])]}
            searchPlaceholder="Search languages..."
            emptyText="No languages added yet"
          />
        </AppCard>
      </div>
    </>
  );
}
