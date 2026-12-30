/**
 * ITAssistant languages (shared by the Tab, Tab Item and User Agreement language pages).
 *
 * - GET /itassistant/languages -> Select Language dropdown.
 * - <parent endpoint>/:id/languages -> the translations of one tab / tab item / agreement:
 *   GET/POST .../languages, PUT/DELETE .../languages/:languageRowId.
 *
 * SAMPLE DATA (the language list) is kept here: with VITE_USE_MOCKS=true the mock backend
 * serves it; with VITE_USE_MOCKS=false the real API is called.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createCrudHooks } from '@/hooks/useCrudQueries';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { http } from '@/services/api/axiosInstance';
import { createCrudService } from '@/services/api/crudService';
import type { BaseEntity } from '@/types/common.types';

export interface LanguageOption {
  languageId: number;
  languageName: string;
}

/** One translation row: the parent's id, the language and the translated fields. */
export type Translation<F extends string> = BaseEntity & {
  parentId: string;
  languageId: number;
  languageName: string;
} & Record<F, string>;

export const LANGUAGE_SAMPLE: LanguageOption[] = [
  { languageId: 1, languageName: 'Spanish' },
  { languageId: 2, languageName: 'Japanese' },
  { languageId: 3, languageName: 'French' },
  { languageId: 4, languageName: 'German' },
  { languageId: 5, languageName: 'Hindi' },
  { languageId: 6, languageName: 'Chinese' },
];

/** GET /itassistant/languages -> Select Language dropdown. */
export const useLanguages = () =>
  useQuery({
    queryKey: ['lookups', 'it-languages'],
    queryFn: ({ signal }) =>
      http.get<LanguageOption[]>(API_ENDPOINTS.itLanguages, undefined, { signal }),
    staleTime: Infinity,
  });

/** `<parentEndpoint>/<id>/languages`, e.g. /itassistant/tabs/tab-1/languages. */
export const languagesEndpoint = (parentEndpoint: string, parentId: string) =>
  `${parentEndpoint}/${encodeURIComponent(parentId)}/languages`;

/** List / save / delete hooks for the translations of one parent row. */
export function useTranslationHooks<F extends string>(parentEndpoint: string, parentId: string) {
  return useMemo(
    () =>
      createCrudHooks<Translation<F>>(
        `languages:${parentEndpoint}:${parentId}`,
        createCrudService<Translation<F>>(languagesEndpoint(parentEndpoint, parentId)),
        'Language',
      ),
    [parentEndpoint, parentId],
  );
}
