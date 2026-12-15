/**
 * Parameters of the agent's function: the "Add Parameter" button in the form and its pop-up.
 *
 * Functionality:
 * - The form shows the parameters as chips ("Name : type") and an Add Parameter button.
 * - Pop-up: Parameter Name + Data Type, then the + button adds a row to the table below; each
 *   row has a delete button. Names must be valid (letter or _, then letters, digits, _; max 40)
 *   and unique.
 * - Save keeps the changes, Close (or X) throws them away.
 */
import { useState } from 'react';
import { Input, Select, Table, Tag } from 'antd';
import { Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { Controller, type Control } from 'react-hook-form';
import { AppButton } from '@/components/common/AppButton';
import { AppModal } from '@/components/common/AppModal';
import {
  PARAMETER_NAME,
  PARAMETER_TYPES,
  type AgentFormValues,
  type AgentParameter,
  type ParameterType,
} from './agent.schema';

interface ParametersModalProps {
  open: boolean;
  initial: AgentParameter[];
  onClose: () => void;
  onSave: (params: AgentParameter[]) => void;
}

function ParametersModal({ open, initial, onClose, onSave }: ParametersModalProps) {
  const [rows, setRows] = useState<AgentParameter[]>(initial);
  const [name, setName] = useState('');
  const [dataType, setDataType] = useState<ParameterType>();
  const [error, setError] = useState('');

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed || !dataType) return setError('Parameter Name and Data Type are required');
    if (!PARAMETER_NAME.test(trimmed))
      return setError('Start with a letter or _, then letters, digits or _ (max 40)');
    if (rows.some((r) => r.name.toLowerCase() === trimmed.toLowerCase()))
      return setError(`${trimmed} is already added`);
    setRows([...rows, { name: trimmed, dataType }]);
    setName('');
    setDataType(undefined);
    setError('');
  };

  return (
    <AppModal
      title="Add Parameter"
      open={open}
      onCancel={onClose}
      width={720}
      footer={
        <div className="flex justify-end gap-2">
          <AppButton tone="secondary" onClick={onClose}>
            Close
          </AppButton>
          <AppButton onClick={() => onSave(rows)}>Save</AppButton>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-fg">
            <span>
              Parameter Name <span className="text-danger">*</span>
            </span>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onPressEnter={add}
              placeholder="Enter Parameter Name"
              maxLength={40}
              status={error && !name.trim() ? 'error' : undefined}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-fg">
            <span>
              Data Type <span className="text-danger">*</span>
            </span>
            <Select<ParameterType>
              value={dataType}
              onChange={setDataType}
              placeholder="Select Data Type"
              options={PARAMETER_TYPES.map((t) => ({ label: t, value: t }))}
              status={error && !dataType ? 'error' : undefined}
            />
          </label>
          <AppButton icon={<Plus size={16} />} onClick={add} aria-label="Add parameter" />
        </div>
        {error && (
          <span role="alert" className="-mt-2 text-[12.5px] text-danger">
            {error}
          </span>
        )}
        <Table<AgentParameter>
          size="small"
          rowKey="name"
          pagination={false}
          dataSource={rows}
          locale={{ emptyText: 'No parameters yet. Add one above.' }}
          columns={[
            { title: 'Parameter Name', dataIndex: 'name' },
            { title: 'Type', dataIndex: 'dataType', render: (t: string) => <Tag>{t}</Tag> },
            {
              title: <span className="sr-only">Actions</span>,
              key: 'actions',
              width: 60,
              align: 'right',
              render: (_, row) => (
                <button
                  type="button"
                  className="oe-icon-btn is-danger"
                  aria-label={`Remove ${row.name}`}
                  onClick={() => setRows(rows.filter((r) => r.name !== row.name))}
                >
                  <Trash2 size={15} />
                </button>
              ),
            },
          ]}
        />
      </div>
    </AppModal>
  );
}

/** Form field: the parameters as chips and the Add Parameter button that opens the pop-up. */
export function AgentParametersField({ control }: { control: Control<AgentFormValues> }) {
  const [open, setOpen] = useState(false);
  return (
    <Controller
      control={control}
      name="parameters"
      render={({ field, fieldState }) => {
        const params: AgentParameter[] = field.value ?? [];
        return (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-fg">
              Parameters <span className="text-fg-muted">({params.length})</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {params.map((p) => (
                <span
                  key={p.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-alt px-2.5 py-1 font-mono text-[12.5px] text-fg"
                >
                  {p.name}
                  <span className="text-fg-muted">: {p.dataType}</span>
                </span>
              ))}
              <AppButton
                tone="secondary"
                size="small"
                icon={params.length ? <SlidersHorizontal size={14} /> : <Plus size={14} />}
                onClick={() => setOpen(true)}
              >
                {params.length ? 'Edit Parameters' : 'Add Parameter'}
              </AppButton>
            </div>
            {fieldState.error && (
              <span role="alert" className="text-[12.5px] text-danger">
                {fieldState.error.message ?? 'Check the parameters'}
              </span>
            )}
            {/* key: each opening starts from the saved parameters. */}
            {open && (
              <ParametersModal
                key={String(open)}
                open={open}
                initial={params}
                onClose={() => setOpen(false)}
                onSave={(next) => {
                  field.onChange(next);
                  setOpen(false);
                }}
              />
            )}
          </div>
        );
      }}
    />
  );
}
