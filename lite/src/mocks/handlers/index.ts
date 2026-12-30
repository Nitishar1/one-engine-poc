import dayjs from 'dayjs';
import type { AgentParameterGroup } from '@/features/configurations/agentParameters/agentParameter.schema';
import type { AppSetting } from '@/features/configurations/appSettings/appSetting.schema';
import type { DataSource } from '@/features/configurations/dataSources/dataSource.schema';
import type { Domain } from '@/features/configurations/domains/domain.schema';
import type { MenuEntity } from '@/features/configurations/menus/menu.schema';
import type { Report } from '@/features/configurations/reports/report.schema';
import type { Role } from '@/features/configurations/roles/role.schema';
import type { AuthUser, LoginRequest } from '@/features/auth/types/auth.types';
import type { HomeSummary } from '@/features/home/types/home.types';
import type { Agent } from '@/features/agentRepository/agent.schema';
import { LANGUAGE_SAMPLE } from '@/features/itAssistant/languages/language.api';
import {
  USER_AGREEMENT_LANGUAGE_SAMPLE,
  USER_AGREEMENT_SAMPLE,
} from '@/features/itAssistant/userAgreement/userAgreement.api';
import type { UserAgreement } from '@/features/itAssistant/userAgreement/userAgreement.schema';
import { TAB_LANGUAGE_SAMPLE, TAB_SAMPLE } from '@/features/itAssistant/tabs/tab.api';
import type { ItTab } from '@/features/itAssistant/tabs/tab.schema';
import {
  TAB_ITEM_LANGUAGE_SAMPLE,
  TAB_ITEM_SAMPLE,
} from '@/features/itAssistant/tabItems/tabItem.api';
import type { TabItem } from '@/features/itAssistant/tabItems/tabItem.schema';
import type { Connection } from '@/features/orchestrator/connections/connection.schema';
import type { RunbookLog } from '@/features/orchestrator/runbookLogs/runbookLogs.schema';
import type { RunbookSchedule } from '@/features/orchestrator/runbookScheduler/scheduler.schema';
import type { Tool } from '@/features/orchestrator/toolsIntegration/tool.schema';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import type { BaseEntity } from '@/types/common.types';
import type { NavigationMenu } from '@/types/navigation.types';
import { MockCollection } from '../mockDb';
import {
  agentParametersSeed,
  appSettingsSeed,
  authorizationSeed,
  dataSourcesSeed,
  domainsSeed,
  generateExecutions,
  lockedAccountsSeed,
  menusSeed,
  reportsSeed,
  rolesSeed,
  TIME_ZONES,
  usersSeed,
  type SeedUser,
  connectionsSeed,
  runbooksSeed,
  schedulersSeed,
  toolsSeed,
  agentsSeed,
} from '../data/seed';
import { childCrudRoutes, crudRoutes } from './crudHandlers';
import { fail, ok, type MockResult, type MockRoute } from './types';

/**
 * Mock backend: the same endpoints and rules the real API must implement. Data is kept in
 * localStorage so edits survive a reload (clear site data to reset).
 */

interface RoleAuthorization extends BaseEntity {
  menuIds: string[];
}

const db = {
  menus: new MockCollection<MenuEntity>('menus', menusSeed),
  roles: new MockCollection<Role>('roles', rolesSeed),
  users: new MockCollection<SeedUser>('users', usersSeed),
  domains: new MockCollection<Domain>('domains', domainsSeed),
  agentParameters: new MockCollection<AgentParameterGroup>('agentParameters', agentParametersSeed),
  appSettings: new MockCollection<AppSetting>('appSettings', appSettingsSeed),
  dataSources: new MockCollection<DataSource>('dataSources', dataSourcesSeed),
  reports: new MockCollection<Report>('reports', reportsSeed),
  authorization: new MockCollection<RoleAuthorization>(
    'authorization',
    Object.entries(authorizationSeed).map(([id, menuIds]) => ({
      id,
      menuIds,
      modifiedBy: 'system',
      modifiedOn: new Date().toISOString(),
    })),
  ),
};
let lockedAccounts = structuredClone(lockedAccountsSeed);
const executions = generateExecutions();

/** Simulates the httpOnly session cookie the real backend would set. */
const SESSION_KEY = 'oneengine-lite-mock-session';

export const mockSession = {
  get: () => sessionStorage.getItem(SESSION_KEY),
  set: (username: string) => sessionStorage.setItem(SESSION_KEY, username),
  clear: () => sessionStorage.removeItem(SESSION_KEY),
};

// ---------------------------------------------------------------- auth

/** Roles of a signed-in name; unknown names act as Admin so any name works in the demo. */
const roleIdsOf = (username: string) =>
  db.users.all().find((u) => u.userName.toLowerCase() === username.toLowerCase())?.roleIds ?? [
    'role-admin',
  ];

const buildUser = (username: string, domain: string): AuthUser => ({
  id: `usr_${username.toLowerCase()}`,
  username,
  displayName: username,
  role: (db.roles.find(roleIdsOf(username)[0])?.roleName ?? 'Admin') as AuthUser['role'],
  domain,
  lastLogin: dayjs().subtract(6, 'hour').toISOString(),
  timezone: TIME_ZONES[0],
});

const sessionPayload = (username: string, domain = 'Local') => ({
  user: buildUser(username, domain),
  accessToken: `mock.${btoa(username)}.${Date.now()}`,
});

const signInDomains = () => db.domains.all().map((d) => d.domainName);

const authRoutes: MockRoute[] = [
  {
    method: 'GET',
    pattern: API_ENDPOINTS.auth.domains,
    public: true,
    handler: () => ok(signInDomains()),
  },
  {
    method: 'POST',
    pattern: API_ENDPOINTS.auth.login,
    public: true,
    handler: ({ body }) => {
      const { domain, username, password } = body as LoginRequest;
      if (!signInDomains().includes(domain)) return fail(400, 'Select a valid domain');
      if (!username?.trim() || !password) return fail(400, 'User name and password are required');
      // Same message for unknown user and wrong password, so names can't be guessed.
      if (password.toLowerCase() === 'invalid') return fail(401, 'Invalid user name or password');
      mockSession.set(username.trim());
      return ok(sessionPayload(username.trim(), domain));
    },
  },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.auth.session,
    public: true,
    handler: () => {
      const username = mockSession.get();
      return username ? ok(sessionPayload(username)) : fail(401, 'No active session');
    },
  },
  {
    method: 'POST',
    pattern: API_ENDPOINTS.auth.changePassword,
    handler: ({ body }) => {
      const { currentPassword, newPassword } = body as {
        currentPassword?: string;
        newPassword?: string;
      };
      if (!currentPassword || !newPassword) return fail(400, 'Both passwords are required');
      // Demo rule: the current password "invalid" is treated as wrong.
      if (currentPassword.toLowerCase() === 'invalid')
        return fail(400, 'Current password is incorrect');
      if (currentPassword === newPassword)
        return fail(400, 'New password must differ from the current password');
      if (newPassword.length < 8) return fail(400, 'Password must be at least 8 characters');
      return ok(null, 'Password changed successfully');
    },
  },
  {
    method: 'POST',
    pattern: API_ENDPOINTS.auth.logout,
    handler: () => {
      mockSession.clear();
      return ok(null);
    },
  },
];

// ---------------------------------------------------------------- navigation

function buildNavigation(
  menus: MenuEntity[],
  allowed: Set<string>,
  parentId: string | null = null,
): NavigationMenu[] {
  return (
    menus
      .filter((m) => m.parentId === parentId && allowed.has(m.id))
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((m) => {
        const children = buildNavigation(menus, allowed, m.id);
        return {
          id: m.id,
          label: m.menuName,
          icon: m.icon,
          path: m.menuUrl || null,
          children: children.length ? children : undefined,
        };
      })
      // Empty groups are left out.
      .filter((item) => item.path || item.children)
  );
}

const navigationRoutes: MockRoute[] = [
  {
    method: 'GET',
    pattern: API_ENDPOINTS.navigation,
    handler: ({ user }) => {
      const roleIds = roleIdsOf(user ?? '');
      const menus = db.menus.all();
      // Admin roles open every page; other roles only what Authorization allows.
      const isAdmin = roleIds.some((id) => db.roles.find(id)?.isAdmin);
      const allowed = new Set(
        isAdmin
          ? menus.map((m) => m.id)
          : roleIds.flatMap((roleId) => db.authorization.find(roleId)?.menuIds ?? []),
      );
      return ok(buildNavigation(menus, allowed));
    },
  },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.dashboard.summary,
    handler: () => {
      const days = Array.from({ length: 14 }, (_, i) => dayjs().subtract(13 - i, 'day'));
      const finished = executions.filter((e) => e.status !== 'Running');
      const summary: HomeSummary = {
        totals: {
          users: db.users.all().length,
          roles: db.roles.all().length,
          menus: db.menus.all().length,
          dataSources: db.dataSources.all().length,
        },
        successRate: Math.round(
          (finished.filter((e) => e.status === 'Success').length / finished.length) * 100,
        ),
        dailyExecutions: days.map((day) => {
          const sameDay = executions.filter((e) => dayjs(e.startedOn).isSame(day, 'day'));
          return {
            date: day.format('DD MMM'),
            success: sameDay.filter((e) => e.status === 'Success').length,
            failed: sameDay.filter((e) => e.status === 'Failed').length,
          };
        }),
        recentExecutions: executions.slice(0, 6),
      };
      return ok(summary);
    },
  },
];

// ---------------------------------------------------------------- configurations

/** Applies `map` to every item a route returns (used to hide secrets). */
function mapOutput<T>(routes: MockRoute[], map: (item: T) => T): MockRoute[] {
  return routes.map((route) => ({
    ...route,
    handler: async (req) => {
      const result: MockResult = await route.handler(req);
      const body = result.body as { success: boolean; data: unknown };
      if (!body?.success || !body.data) return result;
      const data = Array.isArray(body.data)
        ? body.data.map((i) => map(i as T))
        : map(body.data as T);
      return { ...result, body: { ...body, data } };
    },
  }));
}

/** On update, an empty secret field keeps the stored value. */
function keepSecretOnUpdate<T extends BaseEntity>(
  routes: MockRoute[],
  collection: MockCollection<T>,
  field: keyof T & string,
): MockRoute[] {
  return routes.map((route) =>
    route.method !== 'PUT'
      ? route
      : {
          ...route,
          handler: (req) => {
            const body = req.body as Record<string, unknown>;
            if (!body[field]) body[field] = collection.find(req.params.id)?.[field];
            return route.handler(req);
          },
        },
  );
}

const hideAppSettingSecret = (s: AppSetting): AppSetting =>
  s.isSecret ? { ...s, appValue: null } : s;
const hideConnectionString = ({ connectionString: _hidden, ...rest }: DataSource): DataSource =>
  rest;

// ---------------------------------------------------------------- users page (OneEngine.Api shapes)

/** OneEngine.Api uses int ids: rows are numbered 1, 2, 3... in list order. */
const numberOf = <T extends BaseEntity>(items: T[], id: string) =>
  items.findIndex((i) => i.id === id) + 1;
const byNumber = <T extends BaseEntity>(items: T[], n: unknown) => items[Number(n) - 1];

interface ApiUserRow extends BaseEntity {
  userID: number;
  userName: string;
  domainID: number;
  domainName: string;
  timeZoneID: number;
  timeZoneName: string;
  homeUrlID: number;
  homeUrl: string;
  allowedRoles: string;
  isActive: boolean;
  isDeleted: boolean;
}

const apiUsers = new MockCollection<ApiUserRow>(
  'api-users',
  usersSeed.map((u, i) => {
    const domains = db.domains.all();
    const roles = db.roles.all();
    return {
      id: String(i + 1),
      userID: i + 1,
      userName: u.userName,
      domainID: numberOf(domains, u.domainId),
      domainName: domains.find((d) => d.id === u.domainId)?.domainName ?? '',
      timeZoneID: 1,
      timeZoneName: TIME_ZONES[0],
      homeUrlID: numberOf(db.menus.all(), 'm-home'),
      homeUrl: '/home',
      allowedRoles: u.roleIds.map((id) => numberOf(roles, id)).join(','),
      isActive: true,
      isDeleted: false,
      modifiedBy: u.modifiedBy,
      modifiedOn: u.modifiedOn,
    };
  }),
);

const userAdminRoutes: MockRoute[] = [
  {
    method: 'GET',
    pattern: API_ENDPOINTS.lookups.timeZones,
    handler: () => ok(TIME_ZONES.map((name, i) => ({ timezoneID: i + 1, timezoneName: name }))),
  },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.lookups.domains,
    handler: () =>
      ok(db.domains.all().map((d, i) => ({ domainID: i + 1, domainName: d.domainName }))),
  },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.lookups.userRoles,
    handler: () =>
      ok(
        db.roles.all().map((r, i) => ({
          roleID: i + 1,
          roleName: r.roleName,
          isAdmin: r.isAdmin,
          isDeleted: false,
        })),
      ),
  },
  {
    method: 'POST',
    pattern: API_ENDPOINTS.lookups.menusByRole,
    handler: ({ body }) => {
      const ids = (body as { roleIds?: unknown }).roleIds;
      if (!Array.isArray(ids)) return fail(400, 'roleIds is required');
      const roles = ids.map((n) => byNumber(db.roles.all(), n)).filter(Boolean);
      const menus = db.menus.all();
      // Admin roles open every page; other roles what Authorization gives them.
      const allowed = new Set(
        roles.some((r) => r.isAdmin)
          ? menus.map((m) => m.id)
          : roles.flatMap((r) => db.authorization.find(r.id)?.menuIds ?? []),
      );
      return ok(
        menus
          .map((m, i) => ({ menuID: i + 1, menuName: m.menuName, menuUrl: m.menuUrl, id: m.id }))
          .filter((m) => m.menuUrl && allowed.has(m.id))
          .map(({ id: _id, ...m }) => m),
      );
    },
  },
  { method: 'GET', pattern: API_ENDPOINTS.users, handler: () => ok(apiUsers.all()) },
  {
    method: 'GET',
    pattern: `${API_ENDPOINTS.users}/:id`,
    handler: ({ params }) => {
      const user = apiUsers.find(params.id);
      return user ? ok(user) : fail(404, 'User not found');
    },
  },
  {
    // The real API has no PUT: userID 0 creates, any other id updates.
    method: 'POST',
    pattern: API_ENDPOINTS.users,
    handler: ({ body, user }) => {
      const b = body as Record<string, unknown>;
      const userName = String(b.userName ?? '').trim();
      const domain = byNumber(db.domains.all(), b.domainID);
      const timeZoneName = TIME_ZONES[Number(b.timeZoneID) - 1];
      if (!userName || !domain || !timeZoneName || !b.allowedRoles)
        return fail(400, 'User name, domain, time zone and roles are required');
      const id = String(b.userID ?? 0);
      if (apiUsers.some((u) => u.id !== id && u.userName.toLowerCase() === userName.toLowerCase()))
        return fail(409, 'User already exists');
      const nextId = Math.max(0, ...apiUsers.all().map((u) => u.userID)) + 1;
      const row = {
        userID: id === '0' ? nextId : Number(id),
        userName,
        domainID: Number(b.domainID),
        domainName: domain.domainName,
        timeZoneID: Number(b.timeZoneID),
        timeZoneName,
        homeUrlID: Number(b.homeUrlID ?? 0),
        homeUrl: String(b.homeUrl ?? ''),
        allowedRoles: String(b.allowedRoles),
        isActive: b.isActive !== false,
        isDeleted: false,
      };
      if (id === '0') return ok(apiUsers.create(row, user ?? 'system', String(row.userID)));
      const saved = apiUsers.update(id, row, user ?? 'system');
      return saved ? ok(saved) : fail(404, 'User not found');
    },
  },
  {
    method: 'DELETE',
    pattern: `${API_ENDPOINTS.users}/:id`,
    handler: ({ params }) =>
      apiUsers.remove(params.id) ? ok(null, 'User deleted') : fail(404, 'User not found'),
  },
];

// ---------------------------------------------------------------- orchestrator

const orchestratorDb = {
  connections: new MockCollection<Connection>('connections', connectionsSeed),
  tools: new MockCollection<Tool>('tools', toolsSeed),
  schedulers: new MockCollection<RunbookSchedule>('schedulers', schedulersSeed),
};

const runbookNameOf = (id: string) => runbooksSeed.find((r) => r.runbookId === id)?.runbookName;

const WEEK_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Next run time after now (or null): recurrence, repeat window, end date and active flag. */
function nextOccurrence(s: RunbookSchedule): string | null {
  if (!s.isActive) return null;
  const now = dayjs();
  const start = dayjs(s.startDate);
  const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const first = toMinutes(s.startTime);
  const last = s.repeat && s.endTime && s.endTime !== '00:00' ? toMinutes(s.endTime) : 24 * 60 - 1;
  const step = s.repeat && s.repeatInterval > 0 ? s.repeatInterval : 24 * 60;

  for (let offset = 0; offset <= 800; offset += 1) {
    const day = start.add(offset, 'day');
    if (s.hasEndDate && s.endDate && day.isAfter(s.endDate, 'day')) return null;
    if (day.isBefore(now, 'day')) continue;
    const runsToday =
      s.recurrence === 'One Time'
        ? offset === 0
        : s.recurrence === 'Daily'
          ? offset % s.recurEvery === 0
          : s.daysOfWeek.includes(WEEK_DAY_NAMES[day.day()]) &&
            Math.floor(offset / 7) % s.recurEvery === 0;
    if (runsToday) {
      for (let m = first; m <= last; m += step) {
        const at = day.startOf('day').add(m, 'minute');
        if (at.isAfter(now)) return at.toISOString();
      }
    }
    if (s.recurrence === 'One Time') return null;
  }
  return null;
}

const withScheduleInfo = (s: RunbookSchedule): RunbookSchedule => {
  const next = nextOccurrence(s);
  return {
    ...s,
    runbookName: runbookNameOf(s.runbookId) ?? '-',
    nextOccurrence: next,
    status: !s.isActive ? 'Inactive' : next ? 'Active' : 'Completed',
  };
};

const hideConnectionSecrets = ({
  password: _p,
  additionalPassword: _a,
  ...rest
}: Connection): Connection => rest;
const hideToolPassword = ({ password: _p, ...rest }: Tool): Tool => rest;

/** A handful of runs per runbook over the last 14 days. */
const runbookLogs: RunbookLog[] = runbooksSeed.flatMap((rb, r) =>
  Array.from({ length: 5 }, (_, i) => {
    const started = dayjs()
      .subtract(i * 3 + r, 'day')
      .hour(6 + ((i * 5 + r) % 12))
      .minute((i * 17) % 60)
      .second(0);
    const status = i === 0 && r === 0 ? 'Running' : (i + r) % 4 === 3 ? 'Failed' : 'Success';
    return {
      logId: `${rb.runbookId}-log-${i + 1}`,
      runbookId: rb.runbookId,
      runbookName: rb.runbookName,
      startedOn: started.toISOString(),
      endedOn:
        status === 'Running' ? null : started.add(45 + ((i * 31) % 240), 'second').toISOString(),
      status,
      executedBy: i % 2 ? 'scheduler' : 'SuperUser',
      message:
        status === 'Running'
          ? 'Runbook is running.'
          : status === 'Failed'
            ? 'Could not connect to the target: the host did not answer within 20 seconds.'
            : 'Completed the Runbook Execution.',
    } satisfies RunbookLog;
  }),
);

const agentsDb = new MockCollection<Agent>('agents-v2', agentsSeed);

const orchestratorRoutes: MockRoute[] = [
  ...crudRoutes(API_ENDPOINTS.agents, agentsDb, { label: 'Agent', uniqueField: 'agentName' }),
  ...mapOutput(
    keepSecretOnUpdate(
      keepSecretOnUpdate(
        crudRoutes(API_ENDPOINTS.connections, orchestratorDb.connections, {
          label: 'Connection',
          uniqueField: 'connectionName',
        }),
        orchestratorDb.connections,
        'password',
      ),
      orchestratorDb.connections,
      'additionalPassword',
    ),
    hideConnectionSecrets,
  ),
  ...mapOutput(
    keepSecretOnUpdate(
      crudRoutes(API_ENDPOINTS.tools, orchestratorDb.tools, {
        label: 'Tool',
        uniqueField: 'toolName',
      }),
      orchestratorDb.tools,
      'password',
    ),
    hideToolPassword,
  ),
  ...mapOutput(
    crudRoutes(API_ENDPOINTS.runbookSchedulers, orchestratorDb.schedulers, {
      label: 'Scheduler',
      uniqueField: 'schedulerName',
    }),
    withScheduleInfo,
  ),
  { method: 'GET', pattern: API_ENDPOINTS.runbooks, handler: () => ok(runbooksSeed) },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.runbookLogs,
    handler: ({ query }) => {
      if (!query.runbookId || !query.fromDate || !query.toDate)
        return fail(400, 'Runbook, Start Date and End Date are required');
      return ok(
        runbookLogs.filter((l) => {
          const day = dayjs(l.startedOn).format('YYYY-MM-DD');
          return l.runbookId === query.runbookId && day >= query.fromDate && day <= query.toDate;
        }),
      );
    },
  },
];

// ---------------------------------------------------------------- ITAssistant
// The sample rows live in each feature's *.api.ts file.

const itAssistantRoutes: MockRoute[] = [
  ...crudRoutes(
    API_ENDPOINTS.userAgreements,
    new MockCollection<UserAgreement>('it-user-agreements', USER_AGREEMENT_SAMPLE),
    { label: 'Agreement' },
  ),
  ...crudRoutes(API_ENDPOINTS.itTabs, new MockCollection<ItTab>('it-tabs', TAB_SAMPLE), {
    label: 'Tab',
    uniqueField: 'tabName',
  }),
  ...crudRoutes(
    API_ENDPOINTS.itTabItems,
    new MockCollection<TabItem>('it-tab-items', TAB_ITEM_SAMPLE),
    { label: 'Tab Item' },
  ),
  { method: 'GET', pattern: API_ENDPOINTS.itLanguages, handler: () => ok(LANGUAGE_SAMPLE) },
  // Language pages: one row per language per tab / tab item / agreement.
  ...childCrudRoutes(
    API_ENDPOINTS.userAgreements,
    'languages',
    new MockCollection('it-user-agreement-languages', USER_AGREEMENT_LANGUAGE_SAMPLE),
    { label: 'Language', uniqueField: 'languageId' },
  ),
  ...childCrudRoutes(
    API_ENDPOINTS.itTabs,
    'languages',
    new MockCollection('it-tab-languages', TAB_LANGUAGE_SAMPLE),
    { label: 'Language', uniqueField: 'languageId' },
  ),
  ...childCrudRoutes(
    API_ENDPOINTS.itTabItems,
    'languages',
    new MockCollection('it-tab-item-languages', TAB_ITEM_LANGUAGE_SAMPLE),
    { label: 'Language', uniqueField: 'languageId' },
  ),
];

const configurationRoutes: MockRoute[] = [
  ...crudRoutes(API_ENDPOINTS.agentParameters, db.agentParameters, {
    label: 'Parameter group',
    uniqueField: 'groupName',
  }),
  ...mapOutput(
    keepSecretOnUpdate(
      crudRoutes(API_ENDPOINTS.appSettings, db.appSettings, {
        label: 'App setting',
        uniqueField: 'appKey',
      }),
      db.appSettings,
      'appValue',
    ),
    hideAppSettingSecret,
  ),
  ...crudRoutes(API_ENDPOINTS.roles, db.roles, {
    label: 'Role',
    uniqueField: 'roleName',
    canDelete: (id) =>
      db.users.some((u) => u.roleIds.includes(id))
        ? 'This role is assigned to users. Remove it from them first.'
        : db.roles.some((r) => r.parentRoleId === id)
          ? 'Other roles use this role as their parent.'
          : null,
  }),
  ...crudRoutes(API_ENDPOINTS.domains, db.domains, {
    label: 'Domain',
    uniqueField: 'domainName',
    canDelete: (id) =>
      db.users.some((u) => u.domainId === id) ? 'Users still sign in with this domain.' : null,
  }),
  ...crudRoutes(API_ENDPOINTS.menus, db.menus, {
    label: 'Menu',
    uniqueField: 'menuName',
    canDelete: (id) =>
      db.menus.some((m) => m.parentId === id) ? 'Delete or move the menus inside it first.' : null,
  }),
  ...crudRoutes(API_ENDPOINTS.reports, db.reports, { label: 'Report', uniqueField: 'reportName' }),
  ...mapOutput(
    keepSecretOnUpdate(
      crudRoutes(API_ENDPOINTS.dataSources, db.dataSources, {
        label: 'DataSource',
        uniqueField: 'dataSourceName',
        canDelete: (id) =>
          db.reports.some((r) => r.dataSourceId === id)
            ? 'Reports still use this data source.'
            : null,
      }),
      db.dataSources,
      'connectionString',
    ),
    hideConnectionString,
  ),
  {
    method: 'POST',
    pattern: API_ENDPOINTS.validateDataSource,
    handler: ({ body }) => {
      const { connectionString } = body as { connectionString: string };
      const valid = /(data source|server|host)\s*=/i.test(connectionString);
      return ok({
        valid,
        message: valid
          ? 'Connection succeeded'
          : 'Could not connect: no server in the connection string',
      });
    },
  },
  {
    method: 'GET',
    pattern: '/configurations/authorization/:roleId',
    handler: ({ params }) =>
      db.roles.find(params.roleId)
        ? ok({
            roleId: params.roleId,
            menuIds: db.authorization.find(params.roleId)?.menuIds ?? [],
          })
        : fail(404, 'Role not found'),
  },
  {
    method: 'PUT',
    pattern: '/configurations/authorization/:roleId',
    handler: ({ params, body, user }) => {
      if (!db.roles.find(params.roleId)) return fail(404, 'Role not found');
      const ids = (body as { menuIds?: unknown }).menuIds;
      const known = new Set(db.menus.all().map((m) => m.id));
      if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string' || !known.has(id)))
        return fail(400, 'Unknown menu in the request');
      const input = { menuIds: [...new Set(ids as string[])] };
      const saved =
        db.authorization.update(params.roleId, input, user ?? 'system') ??
        db.authorization.create(input, user ?? 'system');
      return ok({ roleId: params.roleId, menuIds: saved.menuIds });
    },
  },
  {
    method: 'GET',
    pattern: API_ENDPOINTS.lockedAccounts,
    handler: () => ok(lockedAccounts),
  },
  {
    method: 'POST',
    pattern: '/configurations/locked-accounts/:id/unlock',
    handler: ({ params, user }) => {
      const account = lockedAccounts.find((a) => a.id === params.id);
      if (!account) return fail(404, 'Account not found');
      if (account.unlockedOn) return fail(409, 'This account is already unlocked');
      const unlocked = {
        ...account,
        unlockedBy: user ?? 'system',
        unlockedOn: new Date().toISOString(),
      };
      lockedAccounts = lockedAccounts.map((a) => (a.id === params.id ? unlocked : a));
      return ok(unlocked);
    },
  },
];

export const mockRoutes: MockRoute[] = [
  ...authRoutes,
  ...navigationRoutes,
  ...userAdminRoutes,
  ...orchestratorRoutes,
  ...itAssistantRoutes,
  ...configurationRoutes,
];
