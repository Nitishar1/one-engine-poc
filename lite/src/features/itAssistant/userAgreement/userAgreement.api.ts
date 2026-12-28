/**
 * User Agreement API: GET/POST /itassistant/user-agreements, GET/PUT/DELETE .../:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks): with VITE_USE_MOCKS=true the page works on it in
 * memory; with VITE_USE_MOCKS=false the hooks call the real API above.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { pickCrudService } from '@/services/api/memoryCrudService';
import type { UserAgreement } from './userAgreement.schema';

const SAMPLE: UserAgreement[] = [
  {
    id: 'ua-1',
    agreementContent:
      'By using ITAssistant you agree that the scripts it runs may change settings on this PC.\nAll actions are logged.',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-11T08:18:37.000Z',
  },
];

export const userAgreementService = pickCrudService<UserAgreement>(
  API_ENDPOINTS.userAgreements,
  SAMPLE,
  { idPrefix: 'ua', label: 'Agreement' },
);
export const userAgreementHooks = createCrudHooks(
  'user-agreements',
  userAgreementService,
  'Agreement',
);
