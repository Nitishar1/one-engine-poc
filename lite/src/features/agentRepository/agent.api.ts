import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { Agent } from './agent.schema';

/** GET/POST /agents, GET/PUT/DELETE /agents/:id */
export const agentService = createCrudService<Agent>(API_ENDPOINTS.agents);
export const agentHooks = createCrudHooks('agents', agentService, 'Agent');
