/**
 * Tabs API: GET/POST /itassistant/tabs, GET/PUT/DELETE /itassistant/tabs/:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks/data): with VITE_USE_MOCKS=true the mock backend
 * (src/mocks/handlers) serves it; with VITE_USE_MOCKS=false the real API is called.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { Translation } from '../languages/language.api';
import type { ItTab } from './tab.schema';

export const TAB_SAMPLE: ItTab[] = [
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

export const tabService = createCrudService<ItTab>(API_ENDPOINTS.itTabs);
export const tabHooks = createCrudHooks('it-tabs', tabService, 'Tab');

/** Sample translations (GET /itassistant/tabs/:id/languages). */
export const TAB_LANGUAGE_SAMPLE: Translation<'tabName'>[] = [
  {
    id: 'tab-lang-1',
    parentId: 'tab-1',
    languageId: 1,
    languageName: 'Spanish',
    tabName: 'Optimizador de PC',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-23T07:12:13.000Z',
  },
  {
    id: 'tab-lang-2',
    parentId: 'tab-1',
    languageId: 2,
    languageName: 'Japanese',
    tabName: 'PCオプティマイザー',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-24T05:32:25.000Z',
  },
];
