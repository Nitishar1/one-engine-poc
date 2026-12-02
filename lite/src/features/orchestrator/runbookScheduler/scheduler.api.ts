import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { RunbookSchedule } from './scheduler.schema';

/** GET/POST /orchestrator/runbook-schedulers, GET/PUT/DELETE /orchestrator/runbook-schedulers/:id */
export const schedulerService = createCrudService<RunbookSchedule>(API_ENDPOINTS.runbookSchedulers);
export const schedulerHooks = createCrudHooks('runbook-schedulers', schedulerService, 'Scheduler');
