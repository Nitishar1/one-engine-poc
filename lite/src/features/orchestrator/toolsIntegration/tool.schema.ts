/**
 * Orchestrator > Tools Integration: monitoring tools OneEngine pulls alerts from (or receives
 * them from).
 *
 * Functionality - the Add / Edit page has three steps:
 * 1. Tool details: Tool Name, Request Mechanism, API Type, Rest API URL, UserName, Password,
 *    Script Type.
 * 2. Script: the script that reads the tool's API (Monaco editor; language from Script Type).
 * 3. Column mapping: OneEngine field <-> tool parameter pairs (at least one) and Store Alert
 *    (keep the tool's alerts in the OneEngine alert store). The last button reads Save when
 *    Store Alert is ticked and Submit when it is not.
 * The password is write-only: the backend never returns it; empty on edit keeps the stored one.
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { requiredText } from '@/utils/validators';

export const REQUEST_MECHANISMS = ['Pull', 'Push'] as const;
export const API_TYPES = ['REST', 'SOAP', 'GraphQL'] as const;

/** Script types and their Monaco language id. */
export const SCRIPT_TYPES = [
  { value: 'C#', language: 'csharp' },
  { value: 'PowerShell', language: 'powershell' },
  { value: 'Python', language: 'python' },
] as const;
export type ScriptType = (typeof SCRIPT_TYPES)[number]['value'];
const SCRIPT_TYPE_VALUES = SCRIPT_TYPES.map((s) => s.value) as [ScriptType, ...ScriptType[]];

export interface ColumnMapping {
  oneEngineField: string;
  toolParameter: string;
}

export interface Tool extends BaseEntity {
  toolName: string;
  requestMechanism: (typeof REQUEST_MECHANISMS)[number];
  apiType: (typeof API_TYPES)[number];
  restApiUrl: string;
  userName: string;
  /** Only sent to the backend; empty on update keeps the stored value. */
  password?: string;
  scriptType: ScriptType;
  script: string;
  columnMappings: ColumnMapping[];
  storeAlert: boolean;
}

const mapping = z.object({ oneEngineField: z.string(), toolParameter: z.string() });

export const makeToolSchema = (isEdit: boolean) =>
  z
    .object({
      toolName: requiredText('Tool Name', 100),
      requestMechanism: z.enum(REQUEST_MECHANISMS, { error: 'Request Mechanism is required' }),
      apiType: z.enum(API_TYPES, { error: 'API Type is required' }),
      restApiUrl: requiredText('Rest API URL', 500).refine((v) => {
        try {
          return ['http:', 'https:'].includes(new URL(v).protocol);
        } catch {
          return false;
        }
      }, 'Enter a full http(s) URL, e.g. https://zabbix.example.com/api_jsonrpc.php'),
      userName: requiredText('UserName', 150),
      password: z
        .string()
        .max(256, 'Password must be at most 256 characters')
        .refine((v) => isEdit || v.length > 0, 'Password is required'),
      scriptType: z.enum(SCRIPT_TYPE_VALUES, { error: 'Script Type is required' }),
      script: z.string().max(200_000, 'Script is too long'),
      columnMappings: z.array(mapping),
      storeAlert: z.boolean(),
    })
    .superRefine((v, ctx) => {
      if (!v.script.trim())
        ctx.addIssue({ code: 'custom', path: ['script'], message: 'Script is required' });
      if (!v.columnMappings.length)
        ctx.addIssue({
          code: 'custom',
          path: ['columnMappings'],
          message: 'Add at least one column mapping',
        });
    });

export type ToolFormValues = z.infer<ReturnType<typeof makeToolSchema>>;

/** Fields checked before leaving each step (step 3 is checked on Save / Submit). */
export const STEP_FIELDS: Array<Array<keyof ToolFormValues>> = [
  ['toolName', 'requestMechanism', 'apiType', 'restApiUrl', 'userName', 'password', 'scriptType'],
  ['script'],
  ['columnMappings'],
];

/** Starting script for each script type (only used when the editor is empty). */
export const SCRIPT_TEMPLATES: Record<ScriptType, string> = {
  'C#': `// Reads open alerts from the tool's API and returns them to OneEngine.
public class ToolIntegration
{
    public string GetAlerts(string apiUrl, string userName, string password)
    {
        // TODO: call the API and return the alerts as JSON
        return "[]";
    }
}
`,
  PowerShell: `# Reads open alerts from the tool's API and returns them to OneEngine.
param([string]$ApiUrl, [string]$UserName, [string]$Password)

# TODO: call the API and return the alerts as JSON
$alerts = @()
$alerts | ConvertTo-Json
`,
  Python: `# Reads open alerts from the tool's API and returns them to OneEngine.
import json


def get_alerts(api_url: str, user_name: str, password: str) -> str:
    # TODO: call the API and return the alerts as JSON
    return json.dumps([])
`,
};
