/**
 * Agent card for the Agent Repository grid.
 *
 * Functionality: a coloured top accent per script type, icon (uploaded image or globe), name
 * and function name, edit / delete buttons, short description, chips (script type, parameter
 * count, Default, Inactive) and View Details (opens the details pop-up).
 */
import { Tooltip } from 'antd';
import { ArrowRight, SquarePen, Trash2 } from 'lucide-react';
import { IconAvatar } from '@/components/common/IconAvatar';
import type { Agent, AgentScriptType } from './agent.schema';

/** Colour per script type: card accent and chip. */
export const SCRIPT_COLOURS: Record<AgentScriptType, string> = {
  'C#': '#8b5cf6',
  PowerShell: '#3b82f6',
  Python: '#f59e0b',
  Shell: '#10b981',
};

/** The agent's uploaded icon, or the default globe tile. */
export function AgentIcon({ icon, size = 44 }: { icon?: string; size?: number }) {
  if (icon)
    return (
      <img
        src={icon}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-[12px] border border-line bg-surface-alt object-cover"
      />
    );
  return <IconAvatar icon="globe" size={size} />;
}

const Chip = ({ children, colour }: { children: string; colour?: string }) => (
  <span
    className="rounded-full border px-2 py-0.5 text-[11.5px] font-medium"
    style={
      colour
        ? {
            color: colour,
            borderColor: `color-mix(in srgb, ${colour} 35%, transparent)`,
            background: `color-mix(in srgb, ${colour} 12%, transparent)`,
          }
        : undefined
    }
  >
    {children}
  </span>
);

interface AgentCardProps {
  agent: Agent;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AgentCard({ agent, onView, onEdit, onDelete }: AgentCardProps) {
  const colour = SCRIPT_COLOURS[agent.scriptType] ?? '#3b82f6';
  const inactive = agent.isActive === false;
  return (
    <article
      className={`oe-card oe-card-interactive group relative flex flex-col overflow-hidden ${
        inactive ? 'opacity-70' : ''
      }`}
    >
      {/* Coloured accent along the top edge. */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: `linear-gradient(90deg, ${colour}, transparent)` }}
      />
      <div className="flex flex-1 flex-col gap-3 p-4 pt-5">
        <div className="flex items-start gap-3">
          <AgentIcon icon={agent.icon} size={46} />
          <div className="min-w-0 flex-1">
            <h3 className="m-0 truncate text-[15px] font-semibold text-fg" title={agent.agentName}>
              {agent.agentName}
            </h3>
            <p className="m-0 truncate font-mono text-[12px] text-fg-muted">
              {agent.functionName}()
            </p>
          </div>
          <div className="flex shrink-0 gap-0.5 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
            <Tooltip title="Edit">
              <button
                type="button"
                className="oe-icon-btn !h-7 !w-7"
                aria-label={`Edit ${agent.agentName}`}
                onClick={onEdit}
              >
                <SquarePen size={15} />
              </button>
            </Tooltip>
            <Tooltip title="Delete">
              <button
                type="button"
                className="oe-icon-btn is-danger !h-7 !w-7"
                aria-label={`Delete ${agent.agentName}`}
                onClick={onDelete}
              >
                <Trash2 size={15} />
              </button>
            </Tooltip>
          </div>
        </div>
        <p
          className="m-0 line-clamp-2 min-h-[40px] break-words text-[13px] leading-relaxed text-fg-secondary"
          title={agent.shortDescription}
        >
          {agent.shortDescription}
        </p>
        <div className="flex flex-wrap gap-1.5 text-fg-secondary">
          <Chip colour={colour}>{agent.scriptType}</Chip>
          <Chip>{`${agent.parameters.length} param${agent.parameters.length === 1 ? '' : 's'}`}</Chip>
          {agent.isDefault && <Chip colour="#06b6d4">Default</Chip>}
          {inactive && <Chip colour="#94a3b8">Inactive</Chip>}
        </div>
      </div>
      <button
        type="button"
        onClick={onView}
        className="flex w-full cursor-pointer items-center gap-2 border-0 border-t border-solid border-line bg-transparent px-4 py-2.5 text-left font-[inherit] text-[13px] font-medium text-primary hover:bg-hover"
      >
        View Details
        <ArrowRight
          size={15}
          className="ml-auto transition-transform group-hover:translate-x-0.5"
        />
      </button>
    </article>
  );
}
