/**
 * In-memory CRUD service for pages that keep their own small sample data (the data lives in the
 * feature's *.api.ts file, not in src/mocks).
 *
 * `pickCrudService(endpoint, sample, ...)` returns:
 * - VITE_USE_MOCKS=true  -> this in-memory service over `sample` (add / edit / delete work until
 *                           the page is reloaded),
 * - VITE_USE_MOCKS=false -> the normal REST service on `endpoint` (the real API).
 * Pages only use the hooks, so nothing else changes when the real API is ready.
 */
import { env } from '@/config/env';
import { useAuthStore } from '@/stores/authStore';
import { ApiError } from '@/types/api.types';
import type { BaseEntity, EntityInput } from '@/types/common.types';
import { createCrudService, type CrudService } from './crudService';

const delay = <T>(value: T, ms = 300) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

interface MemoryOptions<T> {
  /** Prefix of new ids, e.g. 'tab' -> tab-4. */
  idPrefix: string;
  label: string;
  /** Field that must be unique (case-insensitive). */
  uniqueField?: keyof T & string;
}

export function createMemoryCrudService<T extends BaseEntity>(
  sample: T[],
  { idPrefix, label, uniqueField }: MemoryOptions<T>,
): CrudService<T> {
  let items = structuredClone(sample);
  let next = items.length + 1;
  const who = () => useAuthStore.getState().user?.username ?? 'You';

  const assertUnique = (input: EntityInput<T>, exceptId?: string) => {
    if (!uniqueField) return;
    const value = String((input as Record<string, unknown>)[uniqueField] ?? '').toLowerCase();
    if (items.some((i) => i.id !== exceptId && String(i[uniqueField]).toLowerCase() === value))
      throw new ApiError(`${label} already exists`, 409);
  };
  const find = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) throw new ApiError(`${label} not found`, 404);
    return item;
  };

  return {
    list: () => delay(items),
    get: async (id) => delay(find(id)),
    create: async (input) => {
      assertUnique(input);
      const item = {
        ...input,
        id: `${idPrefix}-${next++}`,
        modifiedBy: who(),
        modifiedOn: new Date().toISOString(),
      } as T;
      items = [item, ...items];
      return delay(item);
    },
    update: async (id, input) => {
      find(id);
      assertUnique(input, id);
      let saved = find(id);
      items = items.map((i) =>
        i.id === id
          ? (saved = { ...i, ...input, modifiedBy: who(), modifiedOn: new Date().toISOString() })
          : i,
      );
      return delay(saved);
    },
    remove: async (id) => {
      find(id);
      items = items.filter((i) => i.id !== id);
      return delay(undefined);
    },
  };
}

/** Real API when mocks are off, the page's own sample data when they are on. */
export function pickCrudService<T extends BaseEntity>(
  endpoint: string,
  sample: T[],
  options: MemoryOptions<T>,
): CrudService<T> {
  return env.useMocks ? createMemoryCrudService(sample, options) : createCrudService<T>(endpoint);
}
