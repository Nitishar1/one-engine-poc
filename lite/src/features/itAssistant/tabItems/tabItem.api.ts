/**
 * Tab Items API: GET/POST /itassistant/tab-items, GET/PUT/DELETE /itassistant/tab-items/:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks/data): with VITE_USE_MOCKS=true the mock backend
 * (src/mocks/handlers) serves it; with VITE_USE_MOCKS=false the real API is called.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { Translation } from '../languages/language.api';
import type { TabItem, TabItemLanguageField } from './tabItem.schema';

export const TAB_ITEM_SAMPLE: TabItem[] = [
  {
    id: 'item-1',
    tabId: 'tab-1',
    executionMode: 'All Users',
    helpWith: 'System Performance',
    whenToUse: 'Your PC is low on disk space or some application is running slowly.',
    whatItDoes: 'It will delete all user temp files.',
    howLong: 'Up to 2 minutes',
    actionType: 'Script',
    scriptType: 'PowerShell',
    successMessage: 'All users temp files have been cleared successfully.',
    failureMessage: 'Failed to clear all user temp files',
    userPromptMessage:
      'Are you sure want to clear all user temp files? If you continue, open files may close.',
    popupTabId: '',
    icon: '',
    isActive: true,
    tabContent: 'Clear temporary files to free disk space and speed up your PC.',
    executionScript: 'Remove-Item "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue\n',
    modifiedBy: 'SuperUser',
    modifiedOn: '2026-12-24T11:02:25.000Z',
  },
  {
    id: 'item-2',
    tabId: 'tab-2',
    executionMode: 'All Users',
    helpWith: 'Browser PowerShell',
    whenToUse: 'Your browser is slow or pages do not load correctly.',
    whatItDoes: 'It clears the browser cache.',
    howLong: 'Less than a minute',
    actionType: 'Script',
    scriptType: 'PowerShell',
    successMessage: 'Browser cache cleared.',
    failureMessage: 'Could not clear the browser cache.',
    userPromptMessage: 'Close all browser windows before you continue.',
    popupTabId: '',
    icon: '',
    isActive: true,
    tabContent: 'Clear the browser cache.',
    executionScript:
      '$cache = "$env:LOCALAPPDATA\\Microsoft\\Edge\\User Data\\Default\\Cache"\nRemove-Item $cache -Recurse -Force\n',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-15T10:14:22.000Z',
  },
  {
    id: 'item-3',
    tabId: 'tab-3',
    executionMode: 'Only Admin',
    helpWith: 'Tab Two - For Testing',
    whenToUse: 'An administrator wants a full health report of this PC.',
    whatItDoes: 'Collects CPU, memory, disk and network details.',
    howLong: 'Up to 5 minutes',
    actionType: 'Script',
    scriptType: 'C#',
    successMessage: 'Diagnostics completed.',
    failureMessage: 'Diagnostics failed.',
    userPromptMessage: 'Run the full diagnostics now?',
    popupTabId: 'tab-1',
    icon: '',
    isActive: true,
    tabContent: 'Full PC diagnostics.',
    executionScript: 'public string Run() {\n    return Environment.MachineName;\n}\n',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-15T10:28:51.000Z',
  },
];

export const tabItemService = createCrudService<TabItem>(API_ENDPOINTS.itTabItems);
export const tabItemHooks = createCrudHooks('it-tab-items', tabItemService, 'Tab Item');

/** Sample translations (GET /itassistant/tab-items/:id/languages). */
export const TAB_ITEM_LANGUAGE_SAMPLE: Translation<TabItemLanguageField>[] = [
  {
    id: 'item-lang-1',
    parentId: 'item-1',
    languageId: 1,
    languageName: 'Spanish',
    helpWith: 'Rendimiento del sistema',
    whenToUse: 'Tu PC tiene poco espacio en disco o una aplicación va lenta.',
    whatItDoes: 'Eliminará todos los archivos temporales de usuario.',
    howLong: 'Hasta 2 minutos',
    successMessage: 'Los archivos temporales se han eliminado correctamente.',
    failureMessage: 'No se pudieron eliminar los archivos temporales.',
    userPromptMessage: '¿Seguro que quieres eliminar los archivos temporales?',
    modifiedBy: 'NaveenPisher1',
    modifiedOn: '2026-12-24T11:20:00.000Z',
  },
];
