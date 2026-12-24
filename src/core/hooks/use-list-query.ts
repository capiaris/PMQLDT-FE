import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: string;
  direction: SortDirection;
}

export interface UseListQueryOptions {
  defaultPage?: number;
  defaultLimit?: number;
  defaultSearch?: string;
  defaultSort?: string; // '-createdAt,name'
  defaultFilters?: Record<string, unknown>;
}

export interface UseListQueryReturn {
  page: number;
  limit: number;
  search: string;
  sort: SortState[];
  filters: Record<string, unknown>;
  setPageAndLimit: (page: number, limit: number) => void;
  setSearch: (keyword: string) => void;
  setFilters: (next: Record<string, unknown>) => void;
  setSort: (next: SortState[]) => void;
  resetAll: () => void;
  /** Params chuẩn hóa truyền thẳng vào API list/export (sort dạng '-createdAt,name', filters dạng JSON). */
  apiParams: Record<string, string | number | undefined>;
}

function parseSort(value: string | null, fallback: string): SortState[] {
  return (value ?? fallback)
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => ({
      field: token.startsWith('-') ? token.slice(1) : token,
      direction: token.startsWith('-') ? ('desc' as const) : ('asc' as const),
    }));
}

export function serializeSort(sort: SortState[]): string {
  return sort.map((item) => `${item.direction === 'desc' ? '-' : ''}${item.field}`).join(',');
}

function parseFilters(value: string | null, fallback: Record<string, unknown>): Record<string, unknown> {
  if (!value) return fallback;
  try {
    const parsed: unknown = JSON.parse(value);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Bộ não điều phối list: đồng bộ page/limit/search/sort/filters lên URL (F5 không mất bộ lọc).
 */
export function useListQuery(options: UseListQueryOptions = {}): UseListQueryReturn {
  const {
    defaultPage = 1,
    defaultLimit = 20,
    defaultSearch = '',
    defaultSort = '-createdAt',
    defaultFilters = {},
  } = options;

  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get('page')) || defaultPage);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || defaultLimit));
  const search = searchParams.get('search') ?? defaultSearch;
  const sort = useMemo(() => parseSort(searchParams.get('sort'), defaultSort), [searchParams, defaultSort]);
  const filters = useMemo(
    () => parseFilters(searchParams.get('filters'), defaultFilters),
    [searchParams, defaultFilters],
  );

  const update = useCallback(
    (mutator: (next: URLSearchParams) => void, resetPage = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutator(next);
          if (resetPage) next.set('page', '1');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setPageAndLimit = useCallback(
    (nextPage: number, nextLimit: number) =>
      update((next) => {
        next.set('page', String(nextPage));
        next.set('limit', String(nextLimit));
      }),
    [update],
  );

  const setSearch = useCallback(
    (keyword: string) =>
      update((next) => {
        if (keyword.trim()) next.set('search', keyword.trim());
        else next.delete('search');
      }, true),
    [update],
  );

  const setFilters = useCallback(
    (nextFilters: Record<string, unknown>) =>
      update((next) => {
        if (Object.keys(nextFilters).length > 0) next.set('filters', JSON.stringify(nextFilters));
        else next.delete('filters');
      }, true),
    [update],
  );

  const setSort = useCallback(
    (nextSort: SortState[]) =>
      update((next) => {
        const serialized = serializeSort(nextSort);
        if (serialized) next.set('sort', serialized);
        else next.delete('sort');
      }),
    [update],
  );

  const resetAll = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const apiParams = useMemo<Record<string, string | number | undefined>>(
    () => ({
      page,
      limit,
      search: search || undefined,
      sort: sort.length > 0 ? serializeSort(sort) : undefined,
      filters: Object.keys(filters).length > 0 ? JSON.stringify(filters) : undefined,
    }),
    [page, limit, search, sort, filters],
  );

  // Đồng bộ hydrated state khi SSR/test không cần làm gì thêm.
  useEffect(() => {
    // no-op: giữ hook ổn định khi defaultSort/defaultFilters thay đổi theo route.
  }, [defaultSort, defaultFilters]);

  return {
    page,
    limit,
    search,
    sort,
    filters,
    setPageAndLimit,
    setSearch,
    setFilters,
    setSort,
    resetAll,
    apiParams,
  };
}
