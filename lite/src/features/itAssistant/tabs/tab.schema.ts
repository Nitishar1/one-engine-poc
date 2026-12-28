/**
 * ITAssistant > Tabs: the tabs shown in the ITAssistant app on users' PCs.
 *
 * Functionality: Tab (name), Tab Type, Tab Mode, Execution Mode, Tab Width (in %), Icon
 * (optional image) and Active.
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { requiredText } from '@/utils/validators';

export const TAB_TYPES = ['Default', 'Custom'] as const;
export const TAB_MODES = ['Tab with Grid', 'Tab without Grid', 'Execute Scripts'] as const;
export const EXECUTION_MODES = ['All Users', 'Only Admin'] as const;

export type TabMode = (typeof TAB_MODES)[number];

export interface ItTab extends BaseEntity {
  tabName: string;
  tabType: (typeof TAB_TYPES)[number];
  tabMode: TabMode;
  executionMode: (typeof EXECUTION_MODES)[number];
  /** Width of the tab in percent (10 - 100). */
  tabWidth: number;
  /** Small image as a data URL ('' = none). */
  icon: string;
  isActive: boolean;
}

export const tabSchema = z.object({
  tabName: requiredText('Tab', 100),
  tabType: z.enum(TAB_TYPES, { error: 'Tab Type is required' }),
  tabMode: z.enum(TAB_MODES, { error: 'Tab Mode is required' }),
  executionMode: z.enum(EXECUTION_MODES, { error: 'Execution Mode is required' }),
  tabWidth: z
    .number({ error: 'Tab Width is required' })
    .int('Whole numbers only')
    .min(10, 'At least 10')
    .max(100, 'At most 100'),
  icon: z.string(),
  isActive: z.boolean(),
});

export type TabFormValues = z.infer<typeof tabSchema>;
