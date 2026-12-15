/**
 * Agent Repository ("View Agent(s)").
 *
 * Functionality:
 * - Category tiles: Agents / AI Agents / Others, each with its own colour and agent count.
 * - Left panel: the category's sub categories with counts. The selected category and sub
 *   category are kept in the URL (?category=...&sub=...).
 * - Search by name, function name or description; agents show as cards.
 * - Card: edit, delete (with confirmation) and View Details (pop-up with all the agent's
 *   details). Add Agent opens the form with the current category / sub category already chosen.
 */
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from 'antd';
import {
  AppWindow,
  Bot,
  Boxes,
  BrainCircuit,
  Plus,
  Search,
  Sparkles,
  Terminal,
  type LucideIcon,
} from 'lucide-react';
import { AppButton } from '@/components/common/AppButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { Skeleton } from '@/components/common/Skeleton';
import { editPath, newPath, ROUTES } from '@/config/routes';
import { useConfirmDelete } from '@/hooks/useConfirmDelete';
import { matchesSearch } from '@/utils/helpers';
import { agentHooks } from './agent.api';
import { AGENT_CATEGORIES, SUB_CATEGORIES, type Agent, type AgentCategory } from './agent.schema';
import { AgentCard } from './AgentCard';
import { AgentDetailsModal } from './AgentDetailsModal';

/** Icon, colour and one-line description of each category tile. */
const CATEGORY_LOOK: Record<AgentCategory, { icon: LucideIcon; colour: string; text: string }> = {
  Agents: { icon: Bot, colour: '#3b82f6', text: 'Scripts runbooks run on servers' },
  'AI Agents': { icon: Sparkles, colour: '#8b5cf6', text: 'AI models that analyse and decide' },
  Others: { icon: Boxes, colour: '#f59e0b', text: 'Utilities and helper scripts' },
};

const SUB_ICONS: Record<string, LucideIcon> = {
  Windows: AppWindow,
  'Non Windows': Terminal,
  'Traditional AI': BrainCircuit,
  'Generative AI': Sparkles,
};

const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3';

export default function AgentListPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const list = agentHooks.useList();
  const remove = agentHooks.useRemove();
  const confirmDelete = useConfirmDelete();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Agent>();

  const category: AgentCategory = AGENT_CATEGORIES.includes(params.get('category') as AgentCategory)
    ? (params.get('category') as AgentCategory)
    : 'Agents';
  const subs = SUB_CATEGORIES[category];
  const sub = subs.includes(params.get('sub') ?? '') ? (params.get('sub') as string) : subs[0];
  const select = (c: AgentCategory, s = SUB_CATEGORIES[c][0]) =>
    setParams({ category: c, sub: s }, { replace: true });
  const look = CATEGORY_LOOK[category];

  const all = list.data ?? [];
  const inCategory = useMemo(() => all.filter((a) => a.category === category), [all, category]);
  const visible = inCategory
    .filter((a) => a.subCategory === sub)
    .filter((a) => matchesSearch(search, [a.agentName, a.functionName, a.shortDescription]))
    .sort((a, b) => a.agentName.localeCompare(b.agentName));

  const edit = (agent: Agent) => navigate(editPath(ROUTES.agentRepository, agent.id));
  const addAgent = () =>
    navigate(
      `${newPath(ROUTES.agentRepository)}?${new URLSearchParams({ category, sub }).toString()}`,
    );

  let content;
  if (list.isLoading)
    content = (
      <div className={GRID}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[200px] rounded-[var(--oe-radius-lg)]" />
        ))}
      </div>
    );
  else if (list.error)
    content = <ErrorState error={list.error} onRetry={() => void list.refetch()} />;
  else if (!visible.length)
    content = (
      <div className="rounded-[var(--oe-radius-lg)] border border-dashed border-line-strong">
        <EmptyState
          icon={look.icon}
          title={search ? 'No matching agents' : `No ${sub} agents yet`}
          description={
            search ? `Nothing matches "${search}".` : 'Add an agent to make it available here.'
          }
          action={
            !search && (
              <AppButton tone="secondary" icon={<Plus size={15} />} onClick={addAgent}>
                Add Agent
              </AppButton>
            )
          }
        />
      </div>
    );
  else
    content = (
      <div className={GRID}>
        {visible.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onView={() => setSelected(agent)}
            onEdit={() => edit(agent)}
            onDelete={() =>
              confirmDelete('Agent', agent.agentName, () => remove.mutateAsync(agent.id))
            }
          />
        ))}
      </div>
    );

  return (
    <>
      <PageHeader
        title="Agent Repository"
        description="Reusable scripts and AI agents that runbooks call, grouped by category."
        actions={
          <AppButton icon={<Plus size={15} />} onClick={addAgent}>
            Add Agent
          </AppButton>
        }
      />

      {/* Category tiles */}
      <div
        role="tablist"
        aria-label="Agent category"
        className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3"
      >
        {AGENT_CATEGORIES.map((c) => {
          const { icon: Icon, colour, text } = CATEGORY_LOOK[c];
          const active = c === category;
          const count = all.filter((a) => a.category === c).length;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => select(c)}
              className="oe-card oe-card-interactive flex cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left font-[inherit]"
              style={
                active
                  ? {
                      borderColor: colour,
                      background: `linear-gradient(135deg, color-mix(in srgb, ${colour} 16%, transparent), transparent 70%)`,
                      boxShadow: `0 0 0 1px ${colour}, 0 10px 28px -14px ${colour}`,
                    }
                  : undefined
              }
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-white"
                style={{
                  background: `linear-gradient(135deg, ${colour}, color-mix(in srgb, ${colour} 55%, #ffffff))`,
                }}
              >
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-fg">{c}</span>
                <span className="block truncate text-[12.5px] text-fg-muted">{text}</span>
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[13px] font-semibold tabular-nums"
                style={{
                  color: colour,
                  background: `color-mix(in srgb, ${colour} 14%, transparent)`,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        {/* Sub categories */}
        <nav aria-label="Sub category" className="oe-card h-fit p-2 lg:w-[230px] lg:shrink-0">
          <p className="m-0 px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-fg-muted">
            {category}
          </p>
          <div className="flex flex-row gap-1 lg:flex-col">
            {subs.map((s) => {
              const Icon = SUB_ICONS[s] ?? Boxes;
              const active = s === sub;
              const count = inCategory.filter((a) => a.subCategory === s).length;
              return (
                <button
                  key={s}
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => select(category, s)}
                  className={`flex h-10 flex-1 shrink-0 cursor-pointer items-center gap-2.5 lg:flex-none rounded-[9px] border-0 px-2.5 text-left font-[inherit] text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'text-white'
                      : 'bg-transparent text-fg-secondary hover:bg-hover hover:text-fg'
                  }`}
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${look.colour}, color-mix(in srgb, ${look.colour} 60%, #000000))`,
                        }
                      : undefined
                  }
                >
                  <Icon size={16} />
                  <span className="truncate">{s}</span>
                  <span className="ml-auto text-[12px] tabular-nums opacity-80">{count}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Agents */}
        <section className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-[16px] font-semibold text-fg">
              {sub}{' '}
              <span className="font-normal text-fg-muted">
                · {visible.length} agent{visible.length === 1 ? '' : 's'}
              </span>
            </h2>
            <Input
              allowClear
              placeholder="Search agents..."
              prefix={<Search size={14} className="text-fg-muted" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!ml-auto !w-full sm:!w-[260px]"
            />
          </div>
          {content}
        </section>
      </div>

      <AgentDetailsModal agent={selected} onClose={() => setSelected(undefined)} onEdit={edit} />
    </>
  );
}
