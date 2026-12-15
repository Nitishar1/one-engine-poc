/**
 * Agent Repository: reusable scripts (agents) that runbooks call.
 *
 * Functionality:
 * - Category (tab): Agents / AI Agents / Others, each with its own sub categories (left list):
 *   Agents and Others -> Windows / Non Windows, AI Agents -> Traditional AI / Generative AI.
 * - Fields: Agent Name, Category, Sub Category, Function Name, Script Type, Parameters
 *   (name + data type, edited in the Add Parameter pop-up), Icon (optional image), Short
 *   Description, Full Description, Prerequisites, Script, Is Default, Active (edit only).
 * - Agent Name cannot be changed after the agent is created (as in the old system).
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { optionalText, requiredText } from '@/utils/validators';

export const AGENT_CATEGORIES = ['Agents', 'AI Agents', 'Others'] as const;
export type AgentCategory = (typeof AGENT_CATEGORIES)[number];

/** Sub categories of each category, in display order. */
export const SUB_CATEGORIES: Record<AgentCategory, readonly string[]> = {
  Agents: ['Windows', 'Non Windows'],
  'AI Agents': ['Traditional AI', 'Generative AI'],
  Others: ['Windows', 'Non Windows'],
};

/** Script types and their Monaco language id. */
export const AGENT_SCRIPT_TYPES = [
  { value: 'C#', language: 'csharp' },
  { value: 'PowerShell', language: 'powershell' },
  { value: 'Python', language: 'python' },
  { value: 'Shell', language: 'shell' },
] as const;
export type AgentScriptType = (typeof AGENT_SCRIPT_TYPES)[number]['value'];
const SCRIPT_TYPE_VALUES = AGENT_SCRIPT_TYPES.map((s) => s.value) as [
  AgentScriptType,
  ...AgentScriptType[],
];

/** Data types a parameter can have (Add Parameter pop-up). */
export const PARAMETER_TYPES = [
  'string',
  'int',
  'long',
  'double',
  'bool',
  'datetime',
  'object',
] as const;
export type ParameterType = (typeof PARAMETER_TYPES)[number];

export interface AgentParameter {
  name: string;
  dataType: ParameterType;
}

/** A parameter name: starts with a letter or _, then letters, digits or _. */
export const PARAMETER_NAME = /^[A-Za-z_]\w{0,39}$/;

export interface Agent extends BaseEntity {
  agentName: string;
  category: AgentCategory;
  subCategory: string;
  functionName: string;
  scriptType: AgentScriptType;
  parameters: AgentParameter[];
  /** Small image as a data URL ('' = default globe icon). */
  icon: string;
  shortDescription: string;
  fullDescription: string;
  prerequisites: string;
  script: string;
  isDefault: boolean;
  /** Inactive agents stay in the repository but runbooks cannot use them. */
  isActive: boolean;
}

/** Required text that keeps line breaks (descriptions, prerequisites). */
const requiredMultiline = (label: string, max: number) =>
  optionalText(label, max).refine((v) => v.length > 0, `${label} is required`);

/** Images allowed as an agent icon, and their size limit. */
export const ICON_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
export const ICON_MAX_BYTES = 150 * 1024;

export const agentSchema = z
  .object({
    agentName: requiredText('Agent Name', 60).refine(
      (v) => /^[A-Za-z][\w-]*$/.test(v),
      'Start with a letter; use letters, digits, - or _ only',
    ),
    category: z.enum(AGENT_CATEGORIES, { error: 'Agent Category is required' }),
    subCategory: z.string().min(1, 'Agent Sub Category is required'),
    functionName: requiredText('Function Name', 100).refine(
      (v) => /^[A-Za-z_][\w]*$/.test(v),
      'Use letters, digits and _ only (no spaces)',
    ),
    scriptType: z.enum(SCRIPT_TYPE_VALUES, { error: 'Script Type is required' }),
    parameters: z
      .array(
        z.object({
          name: z.string().refine((v) => PARAMETER_NAME.test(v), 'Invalid parameter name'),
          dataType: z.enum(PARAMETER_TYPES),
        }),
      )
      .refine(
        (params) => new Set(params.map((p) => p.name.toLowerCase())).size === params.length,
        'Parameter names must be unique',
      ),
    icon: z.string(),
    shortDescription: requiredMultiline('Short Description', 300),
    fullDescription: requiredMultiline('Full Description', 5000),
    prerequisites: requiredMultiline('Prerequisites', 5000),
    script: z
      .string()
      .max(200_000, 'Script is too long')
      .refine((v) => v.trim().length > 0, 'Script is required'),
    isDefault: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((v) => SUB_CATEGORIES[v.category]?.includes(v.subCategory), {
    path: ['subCategory'],
    message: 'Pick a sub category of the selected category',
  });

export type AgentFormValues = z.infer<typeof agentSchema>;
