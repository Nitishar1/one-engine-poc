/**
 * ITAssistant > User Agreement > Language ("Update User Agreement Language"): the agreement
 * text in other languages. Opened from the Language button on the User Agreement page.
 */
import { ROUTES } from '@/config/routes';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { LanguagePage, type LanguageField } from '../languages/LanguagePage';

const FIELDS: LanguageField<'agreementContent'>[] = [
  {
    name: 'agreementContent',
    label: 'Agreement Content',
    textarea: true,
    max: 5000,
    gridTitle: 'Agreement Content',
  },
];

export default function UserAgreementLanguagePage() {
  return (
    <LanguagePage
      title="User Agreement Language"
      description="The agreement shown to users who use ITAssistant in another language."
      parentEndpoint={API_ENDPOINTS.userAgreements}
      backTo={ROUTES.userAgreement}
      fields={FIELDS}
    />
  );
}
