/**
 * User Agreement API: GET/POST /itassistant/user-agreements, GET/PUT/DELETE .../:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks/data): with VITE_USE_MOCKS=true the mock backend
 * (src/mocks/handlers) serves it; with VITE_USE_MOCKS=false the real API is called.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { UserAgreement } from './userAgreement.schema';

export const USER_AGREEMENT_SAMPLE: UserAgreement[] = [
  {
    id: 'ua-1',
    agreementContent:
      'By using ITAssistant you agree that the scripts it runs may change settings on this PC.\nAll actions are logged.',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-11T08:18:37.000Z',
  },
];

export const userAgreementService = createCrudService<UserAgreement>(API_ENDPOINTS.userAgreements);
export const userAgreementHooks = createCrudHooks(
  'user-agreements',
  userAgreementService,
  'Agreement',
);
