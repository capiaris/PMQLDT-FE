export type { AppFilterField } from './AppFilterBar';
import type { AppFilterField } from './AppFilterBar';

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).every(
      (item) => item === undefined || item === '',
    );
  }
  return false;
}

/** Chuyển giá trị UI thô -> filters JSON của backend DynamicQueryBuilder. */
export function buildBackendFilters(
  fields: AppFilterField[],
  values: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = values[field.key];
    if (isEmpty(raw)) continue;

    if (field.type === 'date-range' || field.type === 'number-range') {
      const range = raw as { from?: unknown; to?: unknown };
      const condition: Record<string, unknown> = {};
      if (range.from !== undefined && range.from !== null && range.from !== '') {
        condition.gte = range.from;
      }
      if (range.to !== undefined && range.to !== null && range.to !== '') {
        condition.lte = range.to;
      }
      if (Object.keys(condition).length > 0) result[field.key] = condition;
      continue;
    }
    if (field.type === 'multi-select') {
      result[field.key] = { in: raw };
      continue;
    }
    if (field.type === 'text') {
      result[field.key] = { [field.operator ?? 'contains']: raw };
      continue;
    }
    result[field.key] = { [field.operator ?? 'eq']: raw };
  }
  return result;
}
