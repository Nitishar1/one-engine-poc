/**
 * Tabs API: GET/POST /itassistant/tabs, GET/PUT/DELETE /itassistant/tabs/:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks): with VITE_USE_MOCKS=true the page works on it in
 * memory; with VITE_USE_MOCKS=false the hooks call the real API above.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { pickCrudService } from '@/services/api/memoryCrudService';
import type { ItTab } from './tab.schema';

const SAMPLE: ItTab[] = [
  {
    id: 'tab-1',
    tabName: 'PCOptimizer',
    tabType: 'Default',
    tabMode: 'Tab with Grid',
    executionMode: 'All Users',
    tabWidth: 75,
    icon: '',
    isActive: true,
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-24T11:02:25.000Z',
  },
  {
    id: 'tab-2',
    tabName: 'Browser',
    tabType: 'Default',
    tabMode: 'Tab with Grid',
    executionMode: 'All Users',
    tabWidth: 50,
    icon: '',
    isActive: true,
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-15T10:14:22.000Z',
  },
  {
    id: 'tab-3',
    tabName: 'Full PC Diagnostics Check',
    tabType: 'Default',
    tabMode: 'Execute Scripts',
    executionMode: 'Only Admin',
    tabWidth: 100,
    icon: '',
    isActive: false,
    modifiedBy: 'SuperUser',
    modifiedOn: '2026-12-15T10:28:51.000Z',
  },
];

export const tabService = pickCrudService<ItTab>(API_ENDPOINTS.itTabs, SAMPLE, {
  idPrefix: 'tab',
  label: 'Tab',
  uniqueField: 'tabName',
});
export const tabHooks = createCrudHooks('it-tabs', tabService, 'Tab');
