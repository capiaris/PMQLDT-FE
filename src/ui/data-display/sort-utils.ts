import type { SortState } from '@/core/hooks/use-list-query';

/** '-createdAt,name' -> [{ field: 'createdAt', direction: 'desc' }, { field: 'name', direction: 'asc' }] */
export function parseSortString(value: string): SortState[] {
  return value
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
