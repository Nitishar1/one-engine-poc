import dayjs from 'dayjs';
import type { AgentParameterGroup } from '@/features/configurations/agentParameters/agentParameter.schema';
import type { AppSetting } from '@/features/configurations/appSettings/appSetting.schema';
import type { DataSource } from '@/features/configurations/dataSources/dataSource.schema';
import type { Domain } from '@/features/configurations/domains/domain.schema';
import type { LockedAccount } from '@/features/configurations/lockedAccounts/lockedAccount.api';
import type { MenuEntity } from '@/features/configurations/menus/menu.schema';
import type { Report } from '@/features/configurations/reports/report.schema';
import type { Role } from '@/features/configurations/roles/role.schema';
import type { ExecutionRecord } from '@/features/home/types/home.types';
import type { Agent } from '@/features/agentRepository/agent.schema';
import type { Connection } from '@/features/orchestrator/connections/connection.schema';
import type { RunbookSchedule } from '@/features/orchestrator/runbookScheduler/scheduler.schema';
import type { Tool } from '@/features/orchestrator/toolsIntegration/tool.schema';

/** Small demo data set for the mock backend: just enough to try every screen. */

const at = (daysAgo: number, hour = 10) =>
  dayjs().subtract(daysAgo, 'day').hour(hour).minute(15).second(0).toISOString();
const audit = (daysAgo: number, by = 'SuperUser') => ({
  modifiedBy: by,
  modifiedOn: at(daysAgo),
});

export const SIGN_IN_DOMAINS = ['Local', 'OELAB'];

export const TIME_ZONES = [
  '(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi',
  '(UTC+00:00) Dublin, Edinburgh, Lisbon, London',
  '(UTC-05:00) Eastern Time (US & Canada)',
  '(UTC+08:00) Singapore',
];

const menu = (
  id: string,
  menuName: string,
  menuUrl: string,
  icon: MenuEntity['icon'],
  displayOrder: number,
  parentId: string | null = null,
): MenuEntity => ({ id, menuName, menuUrl, icon, displayOrder, parentId, ...audit(40) });

/** The sidebar. Only Home and Configurations have pages; the rest show "coming soon". */
export const menusSeed: MenuEntity[] = [
  menu('m-ci', 'CIMapping', '', 'bookmark', 10),
  menu('m-ci-type', 'CI Type', '/ci-mapping/ci-type', 'briefcase', 1, 'm-ci'),
  menu('m-ci-master', 'CI Master', '/ci-mapping/ci-master', 'gear', 2, 'm-ci'),
  menu('m-ci-rel', 'CI Relationship', '/ci-mapping/ci-relationship', 'list', 3, 'm-ci'),
  menu('m-home', 'Home', '/home', 'home', 20),
  menu('m-agent-repo', 'Agent Repository', '/agent-repository', 'monitor', 30),
  menu('m-orch', 'Orchestrator', '', 'settings', 40),
  menu('m-orch-conn', 'Connections', '/orchestrator/connections', 'network', 1, 'm-orch'),
  menu('m-orch-tools', 'Tools Integration', '/orchestrator/tools', 'monitor', 2, 'm-orch'),
  menu('m-orch-runbook', 'Runbook', '/orchestrator/runbook', 'workflow', 3, 'm-orch'),
  menu(
    'm-orch-scheduler',
    'Runbook Scheduler',
    '/orchestrator/runbook-scheduler',
    'network',
    4,
    'm-orch',
  ),
  menu('m-orch-logs', 'Runbook Logs', '/orchestrator/runbook-logs', 'report', 5, 'm-orch'),
  menu('m-reports', 'Reports', '', 'list', 50),
  menu('m-rep-exec', 'Execution Report', '/reports/executions', 'report', 1, 'm-reports'),
  menu('m-runbook-stats', 'Runbook Stats', '', 'book', 2, 'm-reports'),
  menu(
    'm-rb-dashboard',
    'Dashboard',
    '/reports/runbook-stats/dashboard',
    'monitor',
    1,
    'm-runbook-stats',
  ),
  menu('m-rb-stats', 'Stats', '/reports/runbook-stats/stats', 'list', 2, 'm-runbook-stats'),
  menu('m-cert', 'Certificate Monitoring', '/certificate-monitoring', 'megaphone', 60),
  menu('m-cloud', 'India Cloud', '/india-cloud', 'cloud', 70),
  menu('m-config', 'Configurations', '', 'sliders', 80),
  menu(
    'm-agent-params',
    'Agent Parameters',
    '/configurations/agent-parameters',
    'gear',
    1,
    'm-config',
  ),
  menu(
    'm-app-settings',
    'AppSetting Parameters',
    '/configurations/app-settings',
    'key',
    2,
    'm-config',
  ),
  menu('m-role', 'Role', '/configurations/roles', 'users', 3, 'm-config'),
  menu('m-user', 'User', '/configurations/users', 'user', 4, 'm-config'),
  menu('m-authz', 'Authorization', '/configurations/authorization', 'shield', 5, 'm-config'),
  menu('m-domain', 'Domain', '/configurations/domains', 'globe', 6, 'm-config'),
  menu('m-locked', 'Locked Accounts', '/configurations/locked-accounts', 'lock', 7, 'm-config'),
  menu('m-menu', 'Menu', '/configurations/menus', 'menu', 8, 'm-config'),
  menu(
    'm-report-designer',
    'Report Designer',
    '/configurations/report-designer',
    'report',
    9,
    'm-config',
  ),
  menu('m-datasource', 'DataSource', '/configurations/data-sources', 'database', 10, 'm-config'),
  menu('m-it', 'ITAssistant', '', 'bot', 90),
  menu('m-it-agreement', 'User Agreement', '/it-assistant/user-agreement', 'file', 1, 'm-it'),
  menu('m-it-tabs', 'Tabs', '/it-assistant/tabs', 'table', 2, 'm-it'),
  menu('m-it-tab-items', 'Tab Items', '/it-assistant/tab-items', 'list', 3, 'm-it'),
];

export const rolesSeed: Role[] = [
  {
    id: 'role-admin',
    roleName: 'Admin',
    description: 'Administrator access is given to this role',
    parentRoleId: null,
    isAdmin: true,
    ...audit(30),
  },
  {
    id: 'role-manager',
    roleName: 'Manager',
    description: 'Manages runbooks and reports',
    parentRoleId: null,
    isAdmin: false,
    ...audit(25),
  },
  {
    id: 'role-dev',
    roleName: 'Developer',
    description: 'OneEngine developer',
    parentRoleId: 'role-admin',
    isAdmin: false,
    ...audit(12),
  },
  {
    id: 'role-test',
    roleName: 'Test User',
    description: 'This role is created for testing purpose',
    parentRoleId: null,
    isAdmin: false,
    ...audit(3, 'superadmin'),
  },
];

/** Menu ids each role may open; Admin may open everything. */
export const authorizationSeed: Record<string, string[]> = {
  'role-admin': menusSeed.map((m) => m.id),
  'role-manager': ['m-home', 'm-reports', 'm-rep-exec', 'm-orch', 'm-orch-runbook'],
  'role-dev': menusSeed.map((m) => m.id).filter((id) => id !== 'm-authz'),
  'role-test': ['m-home'],
};

export const domainsSeed: Domain[] = [
  {
    id: 'dom-local',
    domainName: 'Local',
    domainPath: 'Local',
    distinguishedName: 'Local',
    isAdDomain: false,
    ...audit(60),
  },
  {
    id: 'dom-oelab',
    domainName: 'OELAB',
    domainPath: 'OELAB.COM',
    distinguishedName: 'DC=na,DC=imtn,DC=com',
    isAdDomain: true,
    ...audit(20),
  },
];

/** Users the mock sign-in knows (roles decide the sidebar). */
export interface SeedUser {
  id: string;
  userName: string;
  domainId: string;
  roleIds: string[];
  modifiedBy: string;
  modifiedOn: string;
}

export const usersSeed: SeedUser[] = [
  {
    id: 'usr-super',
    userName: 'SuperUser',
    domainId: 'dom-local',
    roleIds: ['role-admin'],
    ...audit(50),
  },
  {
    id: 'usr-rk',
    userName: 'superadmin',
    domainId: 'dom-local',
    roleIds: ['role-admin', 'role-dev'],
    ...audit(10, 'superadmin'),
  },
  {
    id: 'usr-oe',
    userName: 'oeUser',
    domainId: 'dom-oelab',
    roleIds: ['role-test'],
    ...audit(2),
  },
];

export const agentParametersSeed: AgentParameterGroup[] = [
  {
    id: 'apg-1',
    groupName: 'Testgroup',
    description: 'Default timeouts for test agents',
    parameters: [
      { name: 'timeout', value: '300' },
      { name: 'retries', value: '2' },
    ],
    ...audit(45),
  },
  {
    id: 'apg-2',
    groupName: 'Devtest',
    description: 'Development agents',
    parameters: [{ name: 'logLevel', value: 'debug' }],
    ...audit(8),
  },
];

/** Secret values are kept here only so the mock can "store" them; the API never returns them. */
export const appSettingsSeed: AppSetting[] = [
  {
    id: 'aps-1',
    appKey: 'oe_pythonpath',
    appValue: 'C:\\Python312\\python.exe',
    isSecret: true,
    ...audit(6),
  },
  { id: 'aps-2', appKey: 'oe_max_parallel_runs', appValue: '5', isSecret: false, ...audit(4) },
];

export const dataSourcesSeed: DataSource[] = [
  {
    id: 'ds-1',
    dataSourceName: 'OneEngine Dev',
    dataSourceType: 'SQL',
    connectionString: 'Data Source=oe-dev-sql;Initial Catalog=OneEngine;Integrated Security=True',
    ...audit(30),
  },
];

export const reportsSeed: Report[] = [
  {
    id: 'rep-1',
    reportName: 'Failed runs',
    parentMenuId: 'm-reports',
    dataSourceId: 'ds-1',
    icon: 'report',
    displayOrder: 2,
    query: "SELECT RunbookName, Target, StartedOn FROM Executions WHERE Status = 'Failed'",
    ...audit(14),
  },
];

export const lockedAccountsSeed: LockedAccount[] = [
  {
    id: 'lock-1',
    userAccountName: 'lockeduser01',
    lockedOn: at(1, 9),
    unlockedBy: null,
    unlockedOn: null,
  },
  {
    id: 'lock-2',
    userAccountName: 'lockeduser02',
    lockedOn: at(9, 14),
    unlockedBy: 'SuperUser',
    unlockedOn: at(8, 10),
  },
];

/** 14 days of runbook executions for the Home charts. */
export function generateExecutions(): ExecutionRecord[] {
  const runbooks = ['Disk cleanup', 'Service restart', 'Patch compliance', 'Log rotation'];
  const targets = ['oe-app-01', 'oe-db-01', 'oe-web-02'];
  const records: ExecutionRecord[] = [];
  for (let day = 13; day >= 0; day--) {
    const runs = 3 + ((day * 7) % 5);
    for (let i = 0; i < runs; i++) {
      const n = day * 10 + i;
      records.push({
        id: `exe-${n}`,
        runbookName: runbooks[n % runbooks.length],
        target: targets[n % targets.length],
        triggeredBy: n % 3 ? 'SuperUser' : 'superadmin',
        status: day === 0 && i === 0 ? 'Running' : n % 6 === 0 ? 'Failed' : 'Success',
        startedOn: at(day, 8 + i),
        durationSeconds: 40 + ((n * 37) % 300),
      });
    }
  }
  return records.sort((a, b) => b.startedOn.localeCompare(a.startedOn));
}

// ---------------------------------------------------------------- orchestrator (a little data)

/** Runbook names for the Scheduler and Logs dropdowns. */
export const runbooksSeed = [
  { runbookId: 'rb-1', runbookName: 'Drive_Monitoring' },
  { runbookId: 'rb-2', runbookName: 'Anomaly_DataPipeline_Script' },
  { runbookId: 'rb-3', runbookName: 'CSharpTest' },
  { runbookId: 'rb-4', runbookName: 'Disk_Cleanup' },
];

/** Passwords are stored here only; the mock API never returns them. */
export const connectionsSeed: Connection[] = [
  {
    id: 'conn-1',
    connectionType: 'Windows',
    connectionName: 'OELAB-Windows-Servers',
    userName: 'ITISLAB\\2055765',
    password: 'demo-password',
    additionalPassword: '',
    keyAuthentication: false,
    keyPath: '',
    ...audit(30),
  },
  {
    id: 'conn-2',
    connectionType: 'Linux',
    connectionName: 'OELAB-Linux-SSH',
    userName: 'oneengine',
    password: 'demo-password',
    additionalPassword: '',
    keyAuthentication: true,
    keyPath: '/home/oneengine/.ssh/id_rsa',
    ...audit(12),
  },
];

export const toolsSeed: Tool[] = [
  {
    id: 'tool-1',
    toolName: 'Zabbix',
    requestMechanism: 'Pull',
    apiType: 'REST',
    restApiUrl: 'https://zabbix.oelab.local/api_jsonrpc.php',
    userName: 'zabbix-api',
    password: 'demo-password',
    scriptType: 'C#',
    script: `public class ToolIntegration
{
    public string GetAlerts(string apiUrl, string userName, string password)
    {
        // Calls problem.get on the Zabbix API and returns the open problems as JSON.
        return "[]";
    }
}
`,
    columnMappings: [
      { oneEngineField: 'HostName', toolParameter: 'host' },
      { oneEngineField: 'Severity', toolParameter: 'severity' },
    ],
    storeAlert: true,
    ...audit(8),
  },
];

const today = dayjs().format('YYYY-MM-DD');

export const schedulersSeed: RunbookSchedule[] = [
  {
    id: 'sch-1',
    schedulerName: 'capacity_forecasting_input_data_pipeline',
    runbookId: 'rb-1',
    recurrence: 'Daily',
    startDate: dayjs(today).subtract(7, 'day').format('YYYY-MM-DD'),
    startTime: '06:00',
    recurEvery: 1,
    daysOfWeek: [],
    repeat: true,
    repeatInterval: 60,
    endTime: '20:00',
    hasEndDate: true,
    endDate: '2040-12-31',
    isActive: true,
    ...audit(7),
  },
  {
    id: 'sch-2',
    schedulerName: 'Anomaly_input_data_pipeline',
    runbookId: 'rb-2',
    recurrence: 'Weekly',
    startDate: dayjs(today).subtract(1, 'day').format('YYYY-MM-DD'),
    startTime: '09:30',
    recurEvery: 1,
    daysOfWeek: ['Mon', 'Wed', 'Fri'],
    repeat: false,
    repeatInterval: 0,
    endTime: '00:00',
    hasEndDate: false,
    endDate: '',
    isActive: false,
    ...audit(1),
  },
];

// ---------------------------------------------------------------- agent repository (a little data)

const PREREQUISITES = `Hardware
8 core processor - Multi-processor enabled Virtual Machine
16 GB or greater RAM
Software
Windows Server 2016 or above.
.NET Framework 4.7.2 or above.
PowerShell 5.1 or above.
Access
Dedicated Service Account with access to the target servers`;

const agent = (
  id: string,
  agentName: string,
  category: Agent['category'],
  subCategory: string,
  scriptType: Agent['scriptType'],
  shortDescription: string,
  script: string,
  extra: Partial<Agent> = {},
): Agent => ({
  id,
  agentName,
  category,
  subCategory,
  functionName: agentName.replace(/\W/g, ''),
  scriptType,
  parameters: [],
  icon: '',
  shortDescription,
  fullDescription: `${shortDescription}\nRuns on the target configuration item and returns its result to the runbook.`,
  prerequisites: PREREQUISITES,
  script,
  isDefault: false,
  isActive: true,
  ...audit(5),
  ...extra,
});

export const agentsSeed: Agent[] = [
  agent(
    'agent-1',
    'NewAgent1',
    'Agents',
    'Windows',
    'C#',
    'This is created for testing purpose',
    'public object Test(string Name) {\n    return Name;\n}\n',
    {
      functionName: 'Test',
      parameters: [{ name: 'Name', dataType: 'string' }],
      isDefault: true,
    },
  ),
  agent(
    'agent-2',
    'StartServiceProcess',
    'Agents',
    'Windows',
    'PowerShell',
    'Starts a stopped Windows service and confirms it is running.',
    'param([string]$ServiceName)\nStart-Service -Name $ServiceName\n(Get-Service -Name $ServiceName).Status\n',
    {
      parameters: [
        { name: 'ServiceName', dataType: 'string' },
        { name: 'TimeoutSeconds', dataType: 'int' },
      ],
    },
  ),
  agent(
    'agent-3',
    'healthCheck',
    'Agents',
    'Non Windows',
    'Shell',
    'Checks disk, memory and load on a Linux server.',
    '#!/bin/sh\ndf -h\nfree -m\nuptime\n',
  ),
  agent(
    'agent-4',
    'LinuxDatabasePatching',
    'AI Agents',
    'Traditional AI',
    'Python',
    'Data extraction AI agent is an intelligent software that reads patch notes and plans database patching.',
    'def run(target: str) -> str:\n    return f"Patch plan ready for {target}"\n',
  ),
  agent(
    'agent-5',
    'test1',
    'AI Agents',
    'Traditional AI',
    'Python',
    'To condense long texts, audio, or video into shorter summaries.',
    'def summarize(text: str) -> str:\n    return text[:200]\n',
  ),
  agent(
    'agent-6',
    'CleanupTempFiles',
    'Others',
    'Windows',
    'PowerShell',
    'Removes temporary files older than 7 days.',
    'Get-ChildItem $env:TEMP -Recurse | Where-Object LastWriteTime -lt (Get-Date).AddDays(-7) | Remove-Item -Recurse -Force\n',
    { isActive: false },
  ),
];
