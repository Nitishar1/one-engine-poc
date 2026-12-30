/**
 * Paths of the pages this app implements. Which of them a user can open comes from the backend
 * menu (GET /navigation); src/config/pageRegistry.ts maps each path to its component.
 */
export const ROUTES = {
  login: '/login',
  home: '/home',
  agentRepository: '/agent-repository',
  agentParameters: '/configurations/agent-parameters',
  appSettings: '/configurations/app-settings',
  roles: '/configurations/roles',
  users: '/configurations/users',
  authorization: '/configurations/authorization',
  domains: '/configurations/domains',
  lockedAccounts: '/configurations/locked-accounts',
  menus: '/configurations/menus',
  reports: '/configurations/report-designer',
  dataSources: '/configurations/data-sources',
  /** Orchestrator. Must match the menu URLs set on the backend. */
  connections: '/orchestrator/connections',
  toolsIntegration: '/orchestrator/tools',
  runbookScheduler: '/orchestrator/runbook-scheduler',
  runbookLogs: '/orchestrator/runbook-logs',
  /** ITAssistant. Must match the menu URLs set on the backend. */
  userAgreement: '/it-assistant/user-agreement',
  itTabs: '/it-assistant/tabs',
  itTabItems: '/it-assistant/tab-items',
  /** Reports > Runbook Stats. Must match the menu URLs set on the backend. */
  runbookDashboard: '/reports/runbook-stats/dashboard',
  runbookStats: '/reports/runbook-stats/stats',
} as const;

/** Create page below a list page, e.g. /configurations/roles/new. */
export const newPath = (listPath: string) => `${listPath}/new`;

/** Edit page below a list page, e.g. /configurations/roles/role-1/edit. */
export const editPath = (listPath: string, id: string) =>
  `${listPath}/${encodeURIComponent(id)}/edit`;

/** Language page of a row, e.g. /it-assistant/tabs/tab-1/languages. */
export const languagesPath = (listPath: string, id: string) =>
  `${listPath}/${encodeURIComponent(id)}/languages`;
