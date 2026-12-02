import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { Connection } from './connection.schema';

/** GET/POST /orchestrator/connections, GET/PUT/DELETE /orchestrator/connections/:id */
export const connectionService = createCrudService<Connection>(API_ENDPOINTS.connections);
export const connectionHooks = createCrudHooks('connections', connectionService, 'Connection');
