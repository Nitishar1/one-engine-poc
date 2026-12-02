/**
 * Column mapping step of Tools Integration: "OneEngine field <-> tool parameter" pairs.
 *
 * Functionality:
 * - Type a OneEngine field and a tool parameter, then Add.
 *   Both are required and a OneEngine field can only be mapped once.
 * - The pairs show in a table below with a delete button each.
 * Bound to the columnMappings array of the React Hook Form.
 */
import { useState } from 'react';
import { Input, Table } from 'antd';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, type Control } from 'react-hook-form';
import { AppButton } from '@/components/common/AppButton';
import { sanitizeText } from '@/utils/sanitize';
import type { ColumnMapping, ToolFormValues } from './tool.schema';

interface ColumnMappingEditorProps {
  control: Control<ToolFormValues>;
  name: 'columnMappings';
  title: string;
  fieldLabel: string;
  parameterLabel: string;
}

export function ColumnMappingEditor({
  control,
  name,
  title,
  fieldLabel,
  parameterLabel,
}: ColumnMappingEditorProps) {
  const [field, setField] = useState('');
  const [parameter, setParameter] = useState('');
  const [error, setError] = useState('');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: rhf, fieldState }) => {
        const rows: ColumnMapping[] = rhf.value ?? [];
        const used = new Set(rows.map((r) => r.oneEngineField.toLowerCase()));

        const add = () => {
          const oneEngineField = sanitizeText(field);
          const toolParameter = sanitizeText(parameter);
          if (!oneEngineField || !toolParameter) {
            setError(`${fieldLabel} and ${parameterLabel} are required`);
            return;
          }
          if (used.has(oneEngineField.toLowerCase())) {
            setError(`${oneEngineField} is already mapped`);
            return;
          }
          rhf.onChange([...rows, { oneEngineField, toolParameter }]);
          setField('');
          setParameter('');
          setError('');
        };

        return (
          <section className="flex flex-col gap-3">
            <h3 className="m-0 text-[14px] font-semibold text-fg">{title}</h3>
            <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
              <label className="flex flex-col gap-1.5 text-[13px] font-medium text-fg">
                <span>
                  {fieldLabel} <span className="text-danger">*</span>
                </span>
                <Input
                  value={field}
                  onChange={(e) => setField(e.target.value)}
                  onPressEnter={(e) => {
                    e.preventDefault();
                    add();
                  }}
                  placeholder={`Enter ${fieldLabel}`}
                  maxLength={100}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[13px] font-medium text-fg">
                <span>
                  {parameterLabel} <span className="text-danger">*</span>
                </span>
                <Input
                  value={parameter}
                  onChange={(e) => setParameter(e.target.value)}
                  onPressEnter={(e) => {
                    e.preventDefault();
                    add();
                  }}
                  placeholder={`Enter ${parameterLabel}`}
                  maxLength={100}
                />
              </label>
              <AppButton icon={<Plus size={15} />} onClick={add}>
                Add
              </AppButton>
            </div>
            {(error || fieldState.error) && (
              <span role="alert" className="text-[12.5px] text-danger">
                {error || fieldState.error?.message}
              </span>
            )}

            <Table<ColumnMapping>
              size="small"
              rowKey="oneEngineField"
              pagination={false}
              dataSource={rows}
              locale={{ emptyText: 'No mappings yet. Add one above.' }}
              columns={[
                { title: 'OneEngine Field Name', dataIndex: 'oneEngineField' },
                { title: 'Tool Parameter Name', dataIndex: 'toolParameter' },
                {
                  title: <span className="sr-only">Actions</span>,
                  key: 'actions',
                  width: 70,
                  align: 'right',
                  render: (_, row) => (
                    <AppButton
                      tone="secondary"
                      size="small"
                      danger
                      aria-label={`Remove ${row.oneEngineField}`}
                      icon={<Trash2 size={14} />}
                      onClick={() =>
                        rhf.onChange(rows.filter((r) => r.oneEngineField !== row.oneEngineField))
                      }
                    />
                  ),
                },
              ]}
            />
          </section>
        );
      }}
    />
  );
}
