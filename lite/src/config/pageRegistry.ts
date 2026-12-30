import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { ROUTES } from './routes';

type Page = LazyExoticComponent<ComponentType>;

/**
 * `list` opens at the menu path; `form` (if any) at <path>/new and <path>/:id/edit; each
 * `subPages` entry at <path>/<key>, e.g. ':id/languages'.
 */
export interface PageEntry {
  list: Page;
  form?: Page;
  subPages?: Record<string, Page>;
}

/**
 * Which component opens for each menu path. The backend menu decides which of these a user can
 * reach; a menu path that isn't listed here shows "coming soon". To add a page: build it, add
 * its path to ROUTES and register it here, then add the menu on the backend.
 */
export const PAGE_REGISTRY: Record<string, PageEntry> = {
  [ROUTES.home]: { list: lazy(() => import('@/features/home/pages/HomePage')) },
  [ROUTES.agentParameters]: {
    list: lazy(() => import('@/features/configurations/agentParameters/AgentParameterListPage')),
    form: lazy(() => import('@/features/configurations/agentParameters/AgentParameterFormPage')),
  },
  [ROUTES.appSettings]: {
    list: lazy(() => import('@/features/configurations/appSettings/AppSettingListPage')),
    form: lazy(() => import('@/features/configurations/appSettings/AppSettingFormPage')),
  },
  [ROUTES.roles]: {
    list: lazy(() => import('@/features/configurations/roles/RoleListPage')),
    form: lazy(() => import('@/features/configurations/roles/RoleFormPage')),
  },
  [ROUTES.users]: {
    list: lazy(() => import('@/features/configurations/users/UserListPage')),
    form: lazy(() => import('@/features/configurations/users/UserFormPage')),
  },
  [ROUTES.authorization]: {
    list: lazy(() => import('@/features/configurations/authorization/AuthorizationPage')),
  },
  [ROUTES.domains]: {
    list: lazy(() => import('@/features/configurations/domains/DomainListPage')),
    form: lazy(() => import('@/features/configurations/domains/DomainFormPage')),
  },
  [ROUTES.lockedAccounts]: {
    list: lazy(() => import('@/features/configurations/lockedAccounts/LockedAccountListPage')),
  },
  [ROUTES.menus]: {
    list: lazy(() => import('@/features/configurations/menus/MenuListPage')),
    form: lazy(() => import('@/features/configurations/menus/MenuFormPage')),
  },
  [ROUTES.reports]: {
    list: lazy(() => import('@/features/configurations/reports/ReportListPage')),
    form: lazy(() => import('@/features/configurations/reports/ReportFormPage')),
  },
  [ROUTES.dataSources]: {
    list: lazy(() => import('@/features/configurations/dataSources/DataSourceListPage')),
    form: lazy(() => import('@/features/configurations/dataSources/DataSourceFormPage')),
  },
  [ROUTES.agentRepository]: {
    list: lazy(() => import('@/features/agentRepository/AgentListPage')),
    form: lazy(() => import('@/features/agentRepository/AgentFormPage')),
  },
  [ROUTES.connections]: {
    list: lazy(() => import('@/features/orchestrator/connections/ConnectionListPage')),
    form: lazy(() => import('@/features/orchestrator/connections/ConnectionFormPage')),
  },
  [ROUTES.toolsIntegration]: {
    list: lazy(() => import('@/features/orchestrator/toolsIntegration/ToolListPage')),
    form: lazy(() => import('@/features/orchestrator/toolsIntegration/ToolFormPage')),
  },
  [ROUTES.runbookScheduler]: {
    list: lazy(() => import('@/features/orchestrator/runbookScheduler/SchedulerListPage')),
    form: lazy(() => import('@/features/orchestrator/runbookScheduler/SchedulerFormPage')),
  },
  [ROUTES.runbookLogs]: {
    list: lazy(() => import('@/features/orchestrator/runbookLogs/RunbookLogsPage')),
  },
  [ROUTES.userAgreement]: {
    list: lazy(() => import('@/features/itAssistant/userAgreement/UserAgreementListPage')),
    form: lazy(() => import('@/features/itAssistant/userAgreement/UserAgreementFormPage')),
    subPages: {
      ':id/languages': lazy(
        () => import('@/features/itAssistant/userAgreement/UserAgreementLanguagePage'),
      ),
    },
  },
  [ROUTES.itTabs]: {
    list: lazy(() => import('@/features/itAssistant/tabs/TabListPage')),
    form: lazy(() => import('@/features/itAssistant/tabs/TabFormPage')),
    subPages: {
      ':id/languages': lazy(() => import('@/features/itAssistant/tabs/TabLanguagePage')),
    },
  },
  [ROUTES.itTabItems]: {
    list: lazy(() => import('@/features/itAssistant/tabItems/TabItemListPage')),
    form: lazy(() => import('@/features/itAssistant/tabItems/TabItemFormPage')),
    subPages: {
      ':id/languages': lazy(() => import('@/features/itAssistant/tabItems/TabItemLanguagePage')),
    },
  },
  [ROUTES.runbookDashboard]: {
    list: lazy(() => import('@/features/reports/runbookStats/dashboard/RunbookDashboardPage')),
  },
  [ROUTES.runbookStats]: {
    list: lazy(() => import('@/features/reports/runbookStats/stats/RunbookStatsPage')),
  },
};
