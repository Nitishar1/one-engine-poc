/**
 * "<Agent Name> Details" pop-up opened by View Details.
 *
 * Functionality: a label / value table like the old system - Category, Sub Category, Function
 * Name, Script Type, Short Description, Description (full, line breaks kept), Prerequisites,
 * Parameters, Script (with Copy), Default, Modified By / On - plus an Edit button.
 */
import type { ReactNode } from 'react';
import { Tag } from 'antd';
import { Copy, SquarePen } from 'lucide-react';
import { AppButton } from '@/components/common/AppButton';
import { AppModal } from '@/components/common/AppModal';
import { toast } from '@/components/feedback/toastStore';
import { formatDateTime } from '@/utils/formatters';
import { AgentIcon } from './AgentCard';
import type { Agent } from './agent.schema';

const Multiline = ({ text }: { text: string }) => (
  <span className="whitespace-pre-line break-words">{text}</span>
);

function ParametersTable({ agent }: { agent: Agent }) {
  if (!agent.parameters.length) return <span className="text-fg-muted">No parameters</span>;
  return (
    <table className="w-full border-collapse text-[12.5px]">
      <thead>
        <tr className="text-left text-fg-muted">
          <th className="border border-line px-2.5 py-1.5 font-medium">Parameter Name</th>
          <th className="border border-line px-2.5 py-1.5 font-medium">Type</th>
        </tr>
      </thead>
      <tbody>
        {agent.parameters.map((p) => (
          <tr key={p.name}>
            <td className="border border-line px-2.5 py-1.5 font-mono">{p.name}</td>
            <td className="border border-line px-2.5 py-1.5 font-mono">{p.dataType}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ScriptBlock({ script }: { script: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(script);
      void toast.success('Script copied');
    } catch {
      void toast.error('Clipboard is not available');
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <AppButton
        tone="secondary"
        size="small"
        icon={<Copy size={13} />}
        onClick={copy}
        className="self-end"
      >
        Copy
      </AppButton>
      <pre className="m-0 max-h-[280px] overflow-auto rounded-[var(--oe-radius)] border border-line bg-surface-sunken p-3 font-mono text-[12.5px] leading-relaxed">
        {script}
      </pre>
    </div>
  );
}

interface AgentDetailsModalProps {
  agent?: Agent;
  onClose: () => void;
  onEdit: (agent: Agent) => void;
}

export function AgentDetailsModal({ agent, onClose, onEdit }: AgentDetailsModalProps) {
  const rows: Array<[string, ReactNode]> = agent
    ? [
        ['Category', agent.category],
        ['Sub Category', agent.subCategory],
        ['Function Name', <span className="font-mono">{agent.functionName}</span>],
        ['Script Type', <Tag className="!m-0">{agent.scriptType}</Tag>],
        ['Short Description', <Multiline text={agent.shortDescription} />],
        ['Description', <Multiline text={agent.fullDescription} />],
        ['Prerequisites', <Multiline text={agent.prerequisites} />],
        [`Parameters (${agent.parameters.length})`, <ParametersTable agent={agent} />],
        ['Script', <ScriptBlock script={agent.script} />],
        ['Default', agent.isDefault ? 'Yes' : 'No'],
        ['Active', agent.isActive === false ? 'No' : 'Yes'],
        ['Modified', `${agent.modifiedBy} · ${formatDateTime(agent.modifiedOn)}`],
      ]
    : [];

  return (
    <AppModal
      open={Boolean(agent)}
      onCancel={onClose}
      width={860}
      title={
        agent && (
          <span className="flex items-center gap-3">
            <AgentIcon icon={agent.icon} size={32} />
            {agent.agentName} Details
          </span>
        )
      }
      footer={
        agent && (
          <div className="flex justify-end gap-2">
            <AppButton tone="secondary" onClick={onClose}>
              Close
            </AppButton>
            <AppButton icon={<SquarePen size={15} />} onClick={() => onEdit(agent)}>
              Edit Agent
            </AppButton>
          </div>
        )
      }
    >
      {agent && (
        <div className="max-h-[62vh] overflow-y-auto pr-1">
          <table className="w-full border-collapse text-[13.5px]">
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <th
                    scope="row"
                    className="w-[170px] border border-line bg-surface-alt px-3 py-2.5 text-left align-top font-semibold text-fg"
                  >
                    {label}
                  </th>
                  <td className="border border-line px-3 py-2.5 align-top text-fg-secondary">
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppModal>
  );
}
