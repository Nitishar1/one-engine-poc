/**
 * Tab Items API: GET/POST /itassistant/tab-items, GET/PUT/DELETE /itassistant/tab-items/:id.
 *
 * SAMPLE DATA is kept here (not in src/mocks): with VITE_USE_MOCKS=true the page works on it in
 * memory; with VITE_USE_MOCKS=false the hooks call the real API above. tabId values match the
 * sample tabs in ../tabs/tab.api.ts.
 */
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { pickCrudService } from '@/services/api/memoryCrudService';
import type { TabItem } from './tabItem.schema';

const SAMPLE: TabItem[] = [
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

export const tabItemService = pickCrudService<TabItem>(API_ENDPOINTS.itTabItems, SAMPLE, {
  idPrefix: 'item',
  label: 'Tab Item',
});
export const tabItemHooks = createCrudHooks('it-tab-items', tabItemService, 'Tab Item');
