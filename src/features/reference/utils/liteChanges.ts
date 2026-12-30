/**
 * What changed in OneEngine Lite, newest update first, so the lab laptop copy can be brought up
 * to date without retyping everything. Paths are as listed on /ref2 (`.env`, not `.env.example`).
 * Add a new entry at the top for every change to `lite/`.
 */

export type ChangeStatus = 'new' | 'changed';

export interface FileChange {
  path: string;
  status: ChangeStatus;
  /** What is different in this file, in a few words. */
  note: string;
}

export interface LiteUpdate {
  date: string;
  title: string;
  summary: string;
  /** App pages that look or behave differently, e.g. 'Configurations > User'. */
  pages: { name: string; status: ChangeStatus }[];
  files: FileChange[];
}

export const LITE_UPDATES: LiteUpdate[] = [
  {
    date: '31 Dec 2026',
    title: 'Fix: tooltip (Edit / Language / ...) stayed on screen after clicking a row button',
    summary:
      'The app used one shared antd tooltip (tooltip unique: true). When a click opened another ' +
      'page, the hovered button was removed before "mouse left" fired, so the shared tooltip ' +
      'stayed until a refresh. Removed unique: each button now has its own tooltip, which closes ' +
      'with it.',
    pages: [{ name: 'All pages with tooltip buttons (grids, header)', status: 'changed' }],
    files: [
      {
        path: 'src/components/theme/ThemeProvider.tsx',
        status: 'changed',
        note: 'tooltip={{ arrow: false }} (unique: true removed).',
      },
    ],
  },
  {
    date: '30 Dec 2026',
    title: 'ITAssistant: Language button and language pages (Tabs, Tab Items, User Agreement)',
    summary:
      'Each row of Tabs, Tab Items and User Agreement has a new Language button. It opens a ' +
      'language page (<list path>/:id/languages): Select Language plus the translated fields on ' +
      'top, the languages already added in a grid below (edit / delete). Each language can be ' +
      'added once. API: GET /itassistant/languages and <entity>/:id/languages ' +
      '(GET/POST, PUT/DELETE .../:languageRowId). Sample rows are in the *.api.ts files.',
    pages: [
      { name: 'ITAssistant > Tabs > Language', status: 'new' },
      { name: 'ITAssistant > Tab Items > Language', status: 'new' },
      { name: 'ITAssistant > User Agreement > Language', status: 'new' },
      {
        name: 'ITAssistant > Tabs / Tab Items / User Agreement (Language button)',
        status: 'changed',
      },
    ],
    files: [
      {
        path: 'src/features/itAssistant/languages/language.api.ts',
        status: 'new',
        note: 'Language list (useLanguages), Translation type, useTranslationHooks for <entity>/:id/languages.',
      },
      {
        path: 'src/features/itAssistant/languages/LanguagePage.tsx',
        status: 'new',
        note: 'Shared language page: form (Select Language + fields) and the languages grid.',
      },
      {
        path: 'src/features/itAssistant/tabs/TabLanguagePage.tsx',
        status: 'new',
        note: 'Tab Language: Select Language, Tab.',
      },
      {
        path: 'src/features/itAssistant/tabItems/TabItemLanguagePage.tsx',
        status: 'new',
        note: 'Tab Item Language: Tab (read-only), Select Language and the 7 texts.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/UserAgreementLanguagePage.tsx',
        status: 'new',
        note: 'User Agreement Language: Select Language, Agreement Content.',
      },
      {
        path: 'src/features/itAssistant/tabs/TabListPage.tsx',
        status: 'changed',
        note: 'Language button in each row.',
      },
      {
        path: 'src/features/itAssistant/tabItems/TabItemListPage.tsx',
        status: 'changed',
        note: 'Language button in each row.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/UserAgreementListPage.tsx',
        status: 'changed',
        note: 'Language button in each row.',
      },
      {
        path: 'src/features/itAssistant/tabs/tab.api.ts',
        status: 'changed',
        note: 'TAB_LANGUAGE_SAMPLE (sample rows).',
      },
      {
        path: 'src/features/itAssistant/tabItems/tabItem.api.ts',
        status: 'changed',
        note: 'TAB_ITEM_LANGUAGE_SAMPLE (sample rows).',
      },
      {
        path: 'src/features/itAssistant/tabItems/tabItem.schema.ts',
        status: 'changed',
        note: 'TabItemLanguageField (the translatable texts).',
      },
      {
        path: 'src/features/itAssistant/userAgreement/userAgreement.api.ts',
        status: 'changed',
        note: 'USER_AGREEMENT_LANGUAGE_SAMPLE (sample rows).',
      },
      {
        path: 'src/components/common/RowActions.tsx',
        status: 'changed',
        note: 'extra: icon buttons before View / Edit / Delete.',
      },
      {
        path: 'src/components/common/CrudListPage.tsx',
        status: 'changed',
        note: 'rowActions / rowActionCount props (extra row buttons).',
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'subPages: the 3 language pages at :id/languages.',
      },
      {
        path: 'src/app/DynamicRoutes.tsx',
        status: 'changed',
        note: 'Adds a route for each subPages entry.',
      },
      {
        path: 'src/config/routes.ts',
        status: 'changed',
        note: 'languagesPath(listPath, id).',
      },
      {
        path: 'src/services/api/apiEndpoints.ts',
        status: 'changed',
        note: 'itLanguages: /itassistant/languages.',
      },
      {
        path: 'src/features/navigation/utils/navTree.ts',
        status: 'changed',
        note: 'Breadcrumb shows Language on the language pages.',
      },
      {
        path: 'src/mocks/handlers/crudHandlers.ts',
        status: 'changed',
        note: 'childCrudRoutes for <entity>/:id/languages (skip on the lab laptop).',
      },
      {
        path: 'src/mocks/handlers/index.ts',
        status: 'changed',
        note: 'Mock language list and language routes (skip on the lab laptop).',
      },
    ],
  },
  {
    date: '28 Dec 2026',
    title: 'ITAssistant: User Agreement, Tabs and Tab Items pages',
    summary:
      'Three ITAssistant pages built like Users / Roles (list + add / edit / delete). Their small ' +
      'sample data lives in each *.api.ts file (not in src/mocks/data): with VITE_USE_MOCKS=true ' +
      'the mock backend serves it, with VITE_USE_MOCKS=false they call the real API. Tab Items ' +
      'take Tab Mode and Control Name from the chosen tab; Execution Script uses Monaco.',
    pages: [
      { name: 'ITAssistant > User Agreement', status: 'new' },
      { name: 'ITAssistant > Tabs', status: 'new' },
      { name: 'ITAssistant > Tab Items', status: 'new' },
    ],
    files: [
      {
        path: 'src/config/routes.ts',
        status: 'changed',
        note: 'userAgreement, itTabs, itTabItems paths (must match the backend menu URLs).',
      },
      {
        path: 'src/services/api/apiEndpoints.ts',
        status: 'changed',
        note: 'userAgreements, itTabs, itTabItems.',
      },
      {
        path: 'src/mocks/handlers/index.ts',
        status: 'changed',
        note: 'Mock routes for the 3 ITAssistant APIs, using the sample data from their *.api.ts files (skip on the lab laptop).',
      },
      {
        path: 'src/components/common/AppImageUpload.tsx',
        status: 'new',
        note: 'Generic Upload Icon / Choose File field with preview.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/userAgreement.schema.ts',
        status: 'new',
        note: 'Agreement type and rules.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/userAgreement.api.ts',
        status: 'new',
        note: 'Hooks + sample data.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/UserAgreementListPage.tsx',
        status: 'new',
        note: 'List + view pop-up.',
      },
      {
        path: 'src/features/itAssistant/userAgreement/UserAgreementFormPage.tsx',
        status: 'new',
        note: 'Add / Edit Agreement.',
      },
      {
        path: 'src/features/itAssistant/tabs/tab.schema.ts',
        status: 'new',
        note: 'Tab type, modes, rules.',
      },
      {
        path: 'src/features/itAssistant/tabs/tab.api.ts',
        status: 'new',
        note: 'Hooks + sample data.',
      },
      {
        path: 'src/features/itAssistant/tabs/TabListPage.tsx',
        status: 'new',
        note: 'View Tab(s).',
      },
      {
        path: 'src/features/itAssistant/tabs/TabFormPage.tsx',
        status: 'new',
        note: 'Add / Update Tab.',
      },
      {
        path: 'src/features/itAssistant/tabItems/tabItem.schema.ts',
        status: 'new',
        note: 'Tab Item type, action / script types, rules.',
      },
      {
        path: 'src/features/itAssistant/tabItems/tabItem.api.ts',
        status: 'new',
        note: 'Hooks + sample data.',
      },
      {
        path: 'src/features/itAssistant/tabItems/TabItemListPage.tsx',
        status: 'new',
        note: 'View Tab Item(s).',
      },
      {
        path: 'src/features/itAssistant/tabItems/TabItemFormPage.tsx',
        status: 'new',
        note: 'Add / Update Tab Item.',
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'Three ITAssistant entries before runbookDashboard.',
      },
      {
        path: 'src/mocks/data/seed.ts',
        status: 'changed',
        note: 'ITAssistant menu is now a group: User Agreement, Tabs, Tab Items.',
      },
    ],
  },
  {
    date: '15 Dec 2026',
    title: 'Agent Repository page (Agents / AI Agents / Others)',
    summary:
      'New Agent Repository page: coloured category tiles (Agents / AI Agents / Others), sub ' +
      'categories on the left (Windows / Non Windows, Traditional AI / Generative AI), agent ' +
      'cards with edit / delete and View Details (pop-up with all details). Add / Update Agent ' +
      'with Agent Name, Category, Sub Category, Function Name, Script Type, Add Parameter pop-up ' +
      '(name + data type), Icon upload, Short / Full Description, Prerequisites, Script (Monaco), ' +
      'Is Default and, on edit, an Active switch. Built like Users / Roles.',
    pages: [{ name: 'Agent Repository', status: 'new' }],
    files: [
      {
        path: 'src/config/routes.ts',
        status: 'changed',
        note: "agentRepository: '/agent-repository' (must match the backend menu URL).",
      },
      { path: 'src/services/api/apiEndpoints.ts', status: 'changed', note: "agents: '/agents'." },
      {
        path: 'src/components/common/AppSwitch.tsx',
        status: 'new',
        note: 'Yes / No switch for forms (Active).',
      },
      {
        path: 'src/features/agentRepository/agent.schema.ts',
        status: 'new',
        note: 'Agent type, categories, sub categories, script types, form rules.',
      },
      { path: 'src/features/agentRepository/agent.api.ts', status: 'new', note: 'CRUD hooks.' },
      {
        path: 'src/features/agentRepository/AgentCard.tsx',
        status: 'new',
        note: 'Agent card and AgentIcon.',
      },
      {
        path: 'src/features/agentRepository/AgentDetailsModal.tsx',
        status: 'new',
        note: 'View Details pop-up.',
      },
      {
        path: 'src/features/agentRepository/AgentParametersModal.tsx',
        status: 'new',
        note: 'Add Parameter pop-up and the parameter chips in the form.',
      },
      {
        path: 'src/features/agentRepository/AgentIconUpload.tsx',
        status: 'new',
        note: 'Icon file upload with preview.',
      },
      {
        path: 'src/features/agentRepository/AgentListPage.tsx',
        status: 'new',
        note: 'Tabs, sub categories, search, cards.',
      },
      {
        path: 'src/features/agentRepository/AgentFormPage.tsx',
        status: 'new',
        note: 'Add / Update Agent.',
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'agentRepository entry before connections.',
      },
      { path: 'src/mocks/data/seed.ts', status: 'changed', note: 'agentsSeed at the end.' },
      {
        path: 'src/mocks/handlers/index.ts',
        status: 'changed',
        note: 'agentsDb + agents crudRoutes at the top of orchestratorRoutes.',
      },
    ],
  },
  {
    date: '2 Dec 2026',
    title: 'Orchestrator: Connections, Tools Integration, Runbook Scheduler, Runbook Logs',
    summary:
      'Four new Orchestrator pages built like Role / User / Domain (list + add / edit + delete) ' +
      'with a little mock data. Tools Integration is a 3-step form: tool details, script in a ' +
      'Monaco editor, then column mapping and Store Alert (the last button reads Save when ' +
      'Store Alert is ticked, Submit when not; there is no Alert Store column mapping). ' +
      'package.json has two new packages: run npm install after updating it.',
    pages: [
      { name: 'Orchestrator > Connections', status: 'new' },
      { name: 'Orchestrator > Tools Integration', status: 'new' },
      { name: 'Orchestrator > Runbook Scheduler', status: 'new' },
      { name: 'Orchestrator > Runbook Logs', status: 'new' },
    ],
    files: [
      {
        path: 'package.json',
        status: 'changed',
        note: '@monaco-editor/react 4.7.0 and monaco-editor 0.52.2; then run npm install.',
      },
      {
        path: 'src/config/routes.ts',
        status: 'changed',
        note: 'connections, toolsIntegration, runbookScheduler, runbookLogs paths (must match the backend menu URLs).',
      },
      {
        path: 'src/services/api/apiEndpoints.ts',
        status: 'changed',
        note: 'connections, tools, runbookSchedulers, runbooks, runbookLogs.',
      },
      {
        path: 'src/components/common/AppSelect.tsx',
        status: 'changed',
        note: 'null value shows the placeholder (one line).',
      },
      {
        path: 'src/components/common/AppDatePicker.tsx',
        status: 'new',
        note: 'AppDatePicker, AppTimePicker and AppRadioGroup for forms.',
      },
      {
        path: 'src/components/common/CodeEditor.tsx',
        status: 'new',
        note: 'Monaco editor (bundled, works offline) bound to the form.',
      },
      {
        path: 'src/features/orchestrator/runbookOptions.api.ts',
        status: 'new',
        note: 'Runbook dropdown data for Scheduler and Logs.',
      },
      {
        path: 'src/features/orchestrator/connections/connection.schema.ts',
        status: 'new',
        note: 'Connection type and form rules.',
      },
      {
        path: 'src/features/orchestrator/connections/connection.api.ts',
        status: 'new',
        note: 'CRUD hooks.',
      },
      {
        path: 'src/features/orchestrator/connections/ConnectionListPage.tsx',
        status: 'new',
        note: 'List page.',
      },
      {
        path: 'src/features/orchestrator/connections/ConnectionFormPage.tsx',
        status: 'new',
        note: 'Add / Edit page.',
      },
      {
        path: 'src/features/orchestrator/toolsIntegration/tool.schema.ts',
        status: 'new',
        note: 'Tool type, form rules, script templates.',
      },
      {
        path: 'src/features/orchestrator/toolsIntegration/tool.api.ts',
        status: 'new',
        note: 'CRUD hooks.',
      },
      {
        path: 'src/features/orchestrator/toolsIntegration/ColumnMappingEditor.tsx',
        status: 'new',
        note: 'OneEngine field / tool parameter pairs with Add and delete.',
      },
      {
        path: 'src/features/orchestrator/toolsIntegration/ToolListPage.tsx',
        status: 'new',
        note: 'List page.',
      },
      {
        path: 'src/features/orchestrator/toolsIntegration/ToolFormPage.tsx',
        status: 'new',
        note: '3-step Add / Edit page; last button Save (Store Alert ticked) or Submit.',
      },
      {
        path: 'src/features/orchestrator/runbookScheduler/scheduler.schema.ts',
        status: 'new',
        note: 'Schedule type, recurrence, intervals, form rules.',
      },
      {
        path: 'src/features/orchestrator/runbookScheduler/scheduler.api.ts',
        status: 'new',
        note: 'CRUD hooks.',
      },
      {
        path: 'src/features/orchestrator/runbookScheduler/SchedulerListPage.tsx',
        status: 'new',
        note: 'List page (Next Occurrence, Status).',
      },
      {
        path: 'src/features/orchestrator/runbookScheduler/SchedulerFormPage.tsx',
        status: 'new',
        note: 'Add / Edit page.',
      },
      {
        path: 'src/features/orchestrator/runbookLogs/runbookLogs.schema.ts',
        status: 'new',
        note: 'Filter rules and log type.',
      },
      {
        path: 'src/features/orchestrator/runbookLogs/runbookLogs.api.ts',
        status: 'new',
        note: 'useRunbookLogs(filter).',
      },
      {
        path: 'src/features/orchestrator/runbookLogs/RunbookLogsPage.tsx',
        status: 'new',
        note: 'Filter + logs grid.',
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'Four new entries before runbookDashboard.',
      },
      {
        path: 'src/mocks/data/seed.ts',
        status: 'changed',
        note: 'Scheduler / Logs menus; orchestrator seed at the end.',
      },
      {
        path: 'src/mocks/handlers/index.ts',
        status: 'changed',
        note: 'New orchestratorRoutes block, added to mockRoutes.',
      },
    ],
  },
  {
    date: '26 Nov 2026',
    title: 'Privacy Notice opens in a pop-up',
    summary:
      'Clicking Privacy Notice (sign-in page and the footer of every page) opens a pop-up. ' +
      'The text is a placeholder describing what the app does with data; replace it with the ' +
      'official notice in PrivacyNoticeModal.tsx.',
    pages: [
      { name: 'Sign in', status: 'changed' },
      { name: 'Footer (all pages)', status: 'changed' },
    ],
    files: [
      {
        path: 'src/components/common/PrivacyNoticeModal.tsx',
        status: 'new',
        note: 'The pop-up and its text (SECTIONS).',
      },
      {
        path: 'src/features/auth/pages/LoginPage.tsx',
        status: 'changed',
        note: 'privacyOpen state, Privacy Notice is a button, <PrivacyNoticeModal> next to <TermsModal>.',
      },
      {
        path: 'src/components/layout/AppFooter.tsx',
        status: 'changed',
        note: 'Same: Privacy Notice button opens <PrivacyNoticeModal>.',
      },
    ],
  },
  {
    date: '26 Nov 2026',
    title: 'Fix: domain names not visible in the sign-in dropdown (light mode)',
    summary:
      'In light mode the domain list on the sign-in page was white with white text. The list ' +
      'now opens inside the card and is always dark navy with light text.',
    pages: [{ name: 'Sign in', status: 'changed' }],
    files: [
      {
        path: 'src/features/auth/pages/LoginPage.tsx',
        status: 'changed',
        note: 'Domain AppSelect: new getPopupContainer line (2 lines).',
      },
      {
        path: 'src/styles/background.css',
        status: 'changed',
        note: 'New ".oe-login-card .ant-select-dropdown" rules above the Sign in button styles.',
      },
    ],
  },
  {
    date: '26 Nov 2026',
    title: 'New sign-in page: centred card on a deep blue AI background',
    summary:
      'The sign-in page is no longer split in two. Brand and form sit in the middle on a deep ' +
      'blue, colourful background: drifting aurora lights (blue, cyan, violet, teal, pink, ' +
      'amber), a rotating colour halo behind the card, shooting stars, flowing gradient waves, ' +
      'rising glowing bubbles, coloured nodes and floating agent cards in different colours. ' +
      'No logo above the name. The card has a glowing gradient ' +
      'border, fields with icons inside and one Sign in button (no SSO); Privacy Notice link ' +
      'under it. Same look in light and dark mode.',
    pages: [{ name: 'Sign in', status: 'changed' }],
    files: [
      {
        path: 'src/features/auth/pages/LoginPage.tsx',
        status: 'changed',
        note: 'Whole file: LOGIN_THEME, CHIPS, BUBBLES, NODES, LoginBackground and the centred card.',
      },
      {
        path: 'src/styles/background.css',
        status: 'changed',
        note: 'Everything from the "Sign-in page" heading to the end of the file (incl. the colourful moving layers).',
      },
    ],
  },
  {
    date: '26 Nov 2026',
    title: 'Runbook Execution Details: multi-select, request type, status filter, logs',
    summary:
      'Stats page title is now "Runbook Execution Details". Runbook is a multi-select with ' +
      '"All runbooks"; new Request Type filter; the Runbook runs grid has a status filter. ' +
      'Created / Modified replaced by Execution Start Time, Execution End Time and Executed By. ' +
      'Pop-up: Processes tab (START / END show only their date and time; other processes ' +
      'expand to inputs / output) and a Logs tab like the old OETimeLineReport page. Request ' +
      'types are All / Web / Scheduled (All by default); Executed By is system for Web and ' +
      'scheduler for Scheduled.',
    pages: [{ name: 'Reports > Runbook Stats > Stats', status: 'changed' }],
    files: [
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.schema.ts',
        status: 'changed',
        note: 'Stats part: ALL_RUNBOOKS, runbookIds + requestType filter, execution times, ExecutedOn, TriggerLog.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.api.ts',
        status: 'changed',
        note: 'From DUMMY_RUNBOOKS to the end: new dummy data, useRequestTypes, useTriggerLogs.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/RunbookStatsPage.tsx',
        status: 'changed',
        note: 'Whole file: new filters, status filter on the grid, new columns, new title.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/TriggerDetailsModal.tsx',
        status: 'changed',
        note: 'Whole file: Processes / Logs tabs.',
      },
    ],
  },
  {
    date: '25 Nov 2026',
    title: 'Runbook Stats page: date filter, overview, grid and process pop-up',
    summary:
      'Stats page redone: Tools Name removed; filter is Runbook (optional) + From / To Date + ' +
      'Search. Below it an overview (totals, status, by request type / monitoring tool) and a ' +
      'grid of runbook runs. Clicking a row opens a pop-up with the processes as a timeline; ' +
      'click a ProcessName for its input parameters and output. DELETE ' +
      'stats/RunbookActivityView.tsx (no longer used).',
    pages: [{ name: 'Reports > Runbook Stats > Stats', status: 'changed' }],
    files: [
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.schema.ts',
        status: 'changed',
        note: 'Whole file: new filter rules (dates), RunbookTrigger, TriggerProcess, ProcessParameter.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.api.ts',
        status: 'changed',
        note: 'Whole file: useRunbooks, useRunbookTriggers(filter), useTriggerProcesses(id) + dummy data.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/RunbookStatsPage.tsx',
        status: 'changed',
        note: 'Whole file: filter, overview, grid; row click opens the pop-up.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/TriggerDetailsModal.tsx',
        status: 'new',
        note: 'Pop-up: trigger details and the process timeline with inputs / output.',
      },
    ],
  },
  {
    date: '23 Nov 2026',
    title: 'Runbook Stats split into dashboard / stats folders; colourful sidebar',
    summary:
      'Runbook Stats files now live in two folders (as on the lab laptop): dashboard/ holds ' +
      'RunbookDashboardPage.tsx, stats/ holds the rest. The sidebar gives every menu its own ' +
      'colour: tinted icon tiles, and the active page is highlighted in its menu colour.',
    pages: [
      { name: 'Sidebar (all pages)', status: 'changed' },
      { name: 'Reports > Runbook Stats > Dashboard', status: 'changed' },
    ],
    files: [
      {
        path: 'src/components/layout/SidebarMenu.tsx',
        status: 'changed',
        note: 'MENU_TONES colour list; toMenuItems gives each menu a --tone and an icon tile.',
      },
      {
        path: 'src/styles/themes.css',
        status: 'changed',
        note: 'Sidebar menu section: .oe-nav-icon tile, active item / accent bar / guide line in --tone.',
      },
      {
        path: 'src/features/reports/runbookStats/dashboard/RunbookDashboardPage.tsx',
        status: 'changed',
        note: "Moved into dashboard/; imports now '../stats/runbookStats.api' and '../stats/runbookStats.schema'.",
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'Import paths: runbookStats/dashboard/RunbookDashboardPage and runbookStats/stats/RunbookStatsPage.',
      },
    ],
  },
  {
    date: '23 Nov 2026',
    title: 'Colourful Runbook Dashboard',
    summary:
      'The Runbook Dashboard now uses colour: gradient tiles with white text, green / red ' +
      'stacked bars for daily runs, a multi-colour donut, coloured ranking and recent-run badges.',
    pages: [{ name: 'Reports > Runbook Stats > Dashboard', status: 'changed' }],
    files: [
      {
        path: 'src/features/reports/runbookStats/dashboard/RunbookDashboardPage.tsx',
        status: 'changed',
        note: 'Whole file replaced (colour palette at the top).',
      },
    ],
  },
  {
    date: '23 Nov 2026',
    title: 'Reports > Runbook Stats: Dashboard and Stats pages',
    summary:
      'Two new pages under Reports > Runbook Stats, with dummy data for now (in ' +
      'runbookStats.api.ts; each hook has a TODO with the real API call). Dashboard: totals, ' +
      'repositories by type, 14-day runs, most-run and recent runs. Stats: pick a runbook and ' +
      'Submit for an overview; click a stage to open its timeline and logs.',
    pages: [
      { name: 'Reports > Runbook Stats > Dashboard', status: 'new' },
      { name: 'Reports > Runbook Stats > Stats', status: 'new' },
    ],
    files: [
      {
        path: 'src/config/routes.ts',
        status: 'changed',
        note: 'runbookDashboard and runbookStats paths (must match the backend menu URLs).',
      },
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.schema.ts',
        status: 'new',
        note: 'Types for the dashboard, dropdowns and run activity; Stats filter rules.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/runbookStats.api.ts',
        status: 'new',
        note: 'Hooks + dummy data. Swap each fetch... body for its TODO http call later.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/RunbookActivityView.tsx',
        status: 'new',
        note: 'Run overview, stage progress strip, expandable stages with Timeline / Logs.',
      },
      {
        path: 'src/features/reports/runbookStats/dashboard/RunbookDashboardPage.tsx',
        status: 'new',
        note: 'Dashboard page.',
      },
      {
        path: 'src/features/reports/runbookStats/stats/RunbookStatsPage.tsx',
        status: 'new',
        note: 'Stats page: Tools Name / Runbook / Submit, then the activity view.',
      },
      {
        path: 'src/config/pageRegistry.ts',
        status: 'changed',
        note: 'Registers the two pages (two entries at the end).',
      },
      {
        path: 'src/mocks/data/seed.ts',
        status: 'changed',
        note: 'Mock menus: Runbook Stats group with Dashboard and Stats under Reports.',
      },
    ],
  },
  {
    date: '13 Nov 2026',
    title: 'Users page finished on the real OneEngine.Api',
    summary:
      'Built on the lab-laptop version of the Users page (AppUser with userID, domainID, ' +
      'timeZoneID...). Added: Domain / Time Zone / Allowed Roles lists from the API, Home URL ' +
      'limited to the pages of the checked roles (POST /api/menu/byUserRole), edit opens with ' +
      'the saved values, save via POST /api/Users (no PUT) and delete. Each file starts with a ' +
      'comment listing what it does.',
    pages: [{ name: 'Configurations > User (list, Add User, Edit User)', status: 'changed' }],
    files: [
      {
        path: '.env',
        status: 'changed',
        note: 'Comment with the OneEngine.Api proxy address (only a comment line).',
      },
      {
        path: 'src/services/api/apiEndpoints.ts',
        status: 'changed',
        note: "users: '/Users'; lookups: timeZones '/timezones', domains, userRoles, menusByRole.",
      },
      {
        path: 'src/features/configurations/users/user.schema.ts',
        status: 'changed',
        note: 'Your AppUser and form rules, plus DomainOption, RoleOption, TimeZoneOption, HomeUrlOption.',
      },
      {
        path: 'src/features/configurations/users/user.api.ts',
        status: 'changed',
        note: 'Your list / get, plus save via POST, delete, and the domain / role / time zone / Home URL hooks.',
      },
      {
        path: 'src/features/configurations/users/UserListPage.tsx',
        status: 'changed',
        note: 'Your columns, plus names looked up by id, Allowed Roles and Home URL columns.',
      },
      {
        path: 'src/features/configurations/users/UserFormPage.tsx',
        status: 'changed',
        note: 'Your form and payload, plus API lists, roles drive Home URL, edit prefill. Debug console.log lines left out.',
      },
      {
        path: 'src/mocks/data/seed.ts',
        status: 'changed',
        note: 'usersSeed uses a small SeedUser type (only for the mock sign-in).',
      },
      {
        path: 'src/mocks/mockDb.ts',
        status: 'changed',
        note: 'create() takes an optional id.',
      },
      {
        path: 'src/mocks/handlers/index.ts',
        status: 'changed',
        note: 'New userAdminRoutes block: mock of the OneEngine.Api user endpoints with int ids.',
      },
    ],
  },
];

/** Files of the latest update, by path. */
export const LATEST_CHANGES: Record<string, FileChange> = Object.fromEntries(
  (LITE_UPDATES[0]?.files ?? []).map((f) => [f.path, f]),
);
