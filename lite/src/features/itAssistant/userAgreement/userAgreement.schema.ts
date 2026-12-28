/**
 * ITAssistant > User Agreement: the text users must accept before using ITAssistant.
 *
 * Functionality: one field, Agreement Content (required, line breaks kept, max 5000).
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { optionalText } from '@/utils/validators';

export interface UserAgreement extends BaseEntity {
  agreementContent: string;
}

export const userAgreementSchema = z.object({
  agreementContent: optionalText('Agreement Content', 5000).refine(
    (v) => v.length > 0,
    'Agreement Content is required',
  ),
});

export type UserAgreementFormValues = z.infer<typeof userAgreementSchema>;
