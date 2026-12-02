import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { createCrudService } from '@/services/api/crudService';
import type { Tool } from './tool.schema';

/** GET/POST /orchestrator/tools, GET/PUT/DELETE /orchestrator/tools/:id */
export const toolService = createCrudService<Tool>(API_ENDPOINTS.tools);
export const toolHooks = createCrudHooks('tools', toolService, 'Tool');
