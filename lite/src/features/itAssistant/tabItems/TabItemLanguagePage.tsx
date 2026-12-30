/**
 * ITAssistant > Tab Items > Language ("Update Tab Item Language"): the texts of a tab item in
 * other languages. The Tab is shown read-only. Opened from the Language button on Tab Items.
 */
import { useParams } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { LanguagePage, type LanguageField } from '../languages/LanguagePage';
import { tabHooks } from '../tabs/tab.api';
import { tabItemHooks } from './tabItem.api';
import type { TabItemLanguageField } from './tabItem.schema';

const FIELDS: LanguageField<TabItemLanguageField>[] = [
  { name: 'helpWith', label: 'This Can Help With', gridTitle: 'Help With' },
  { name: 'whenToUse', label: 'When Should I Use This' },
  { name: 'whatItDoes', label: 'What Will This Do' },
  { name: 'howLong', label: 'How Long Will It Take' },
  { name: 'successMessage', label: 'Success Message' },
  { name: 'failureMessage', label: 'Failure Message' },
  { name: 'userPromptMessage', label: 'UserPrompt Message' },
];

export default function TabItemLanguagePage() {
  const { id } = useParams();
  const item = tabItemHooks.useDetail(id);
  const tabs = tabHooks.useList();
  const tabName = tabs.data?.find((t) => t.id === item.data?.tabId)?.tabName ?? '';
  return (
    <LanguagePage
      title="Tab Item Language"
      description="The texts of this tab item for users who use ITAssistant in another language."
      parentEndpoint={API_ENDPOINTS.itTabItems}
      parentName={item.data?.helpWith}
      backTo={ROUTES.itTabItems}
      fields={FIELDS}
      readOnly={[{ label: 'Tab', value: tabName }]}
    />
  );
}
