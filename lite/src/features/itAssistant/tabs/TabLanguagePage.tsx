/**
 * ITAssistant > Tabs > Language ("Update Tab Language"): the tab name in other languages.
 * Opened from the Language button of a row on the Tabs page.
 */
import { useParams } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { LanguagePage, type LanguageField } from '../languages/LanguagePage';
import { tabHooks } from './tab.api';

const FIELDS: LanguageField<'tabName'>[] = [
  { name: 'tabName', label: 'Tab', gridTitle: 'Tab Name' },
];

export default function TabLanguagePage() {
  const { id } = useParams();
  const tab = tabHooks.useDetail(id);
  return (
    <LanguagePage
      title="Tab Language"
      description="The tab name shown to users who use ITAssistant in another language."
      parentEndpoint={API_ENDPOINTS.itTabs}
      parentName={tab.data?.tabName}
      backTo={ROUTES.itTabs}
      fields={FIELDS}
    />
  );
}
