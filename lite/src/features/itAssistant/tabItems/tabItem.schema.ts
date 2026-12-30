/**
 * ITAssistant > Tab Items ("Tab Configuration"): the actions shown inside a tab.
 *
 * Functionality:
 * - Tab (from Tabs; its Tab Mode and the Control Name - Grid for "Tab with Grid", otherwise
 *   Label - are shown read-only), Execution Mode, This Can Help With, When Should I Use This,
 *   What Will This Do, How Long Will It Take, Action Type, Script Type (required for scripts),
 *   Success / Failure / UserPrompt Message, Popup Tab (optional), Icon, Active, Tab Content and
 *   Execution Script.
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { optionalText, requiredText } from '@/utils/validators';
import { EXECUTION_MODES, type TabMode } from '../tabs/tab.schema';

export const ACTION_TYPES = ['Script', 'URL', 'Application'] as const;

/** Script types and their Monaco language id. */
export const ITEM_SCRIPT_TYPES = [
  { value: 'PowerShell', language: 'powershell' },
  { value: 'C#', language: 'csharp' },
  { value: 'Python', language: 'python' },
  { value: 'Batch', language: 'bat' },
] as const;
type ItemScriptType = (typeof ITEM_SCRIPT_TYPES)[number]['value'];

/** Control the item is shown in, from the tab's mode. */
export const controlNameOf = (mode?: TabMode) => (mode === 'Tab with Grid' ? 'Grid' : 'Label');

export interface TabItem extends BaseEntity {
  tabId: string;
  executionMode: (typeof EXECUTION_MODES)[number];
  helpWith: string;
  whenToUse: string;
  whatItDoes: string;
  howLong: string;
  actionType: (typeof ACTION_TYPES)[number];
  /** '' when the action is not a script. */
  scriptType: ItemScriptType | '';
  successMessage: string;
  failureMessage: string;
  userPromptMessage: string;
  /** Tab opened as a pop-up ('' = none). */
  popupTabId: string;
  icon: string;
  isActive: boolean;
  tabContent: string;
  executionScript: string;
}

export const tabItemSchema = z
  .object({
    tabId: z.string().min(1, 'Tab is required'),
    executionMode: z.enum(EXECUTION_MODES, { error: 'Execution Mode is required' }),
    helpWith: requiredText('This Can Help With', 200),
    whenToUse: requiredText('When Should I Use This', 500),
    whatItDoes: requiredText('What Will This Do', 500),
    howLong: requiredText('How Long Will It Take', 100),
    actionType: z.enum(ACTION_TYPES, { error: 'Action Type is required' }),
    scriptType: z.string(),
    successMessage: requiredText('Success Message', 300),
    failureMessage: requiredText('Failure Message', 300),
    userPromptMessage: requiredText('UserPrompt Message', 500),
    popupTabId: z.string(),
    icon: z.string(),
    isActive: z.boolean(),
    tabContent: optionalText('Tab Content', 5000).refine(
      (v) => v.length > 0,
      'Tab Content is required',
    ),
    executionScript: z.string().max(100_000, 'Execution Script is too long'),
  })
  .refine((v) => v.actionType !== 'Script' || v.scriptType, {
    path: ['scriptType'],
    message: 'Script Type is required for a script',
  })
  .refine((v) => !v.popupTabId || v.popupTabId !== v.tabId, {
    path: ['popupTabId'],
    message: 'Pick a different tab than the item’s own tab',
  });

export type TabItemFormValues = z.infer<typeof tabItemSchema>;

/** Tab item texts that can be translated (Tab Item Language page). */
export type TabItemLanguageField =
  | 'helpWith'
  | 'whenToUse'
  | 'whatItDoes'
  | 'howLong'
  | 'successMessage'
  | 'failureMessage'
  | 'userPromptMessage';
