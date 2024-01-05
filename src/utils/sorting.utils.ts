import { Sorting } from '../decorators/sorting.decorator';

/**
 * Sort direction type
 */
export type SortDirection = 'asc' | 'desc' | 'ASC' | 'DESC';

/**
 * Sort order result type compatible with TypeORM
 */
export type SortOrder = Record<string, SortDirection>;

/**
 * Converts a Sorting object to TypeORM order format
 * @param sort - The Sorting object containing property and direction
 * @param tableAlias - Optional table alias to prefix the property
 * @returns An object suitable for TypeORM's order option
 *
 * @example
 * // Without table alias
 * applySorting({ property: 'name', direction: 'asc' })
 * // Returns: { name: 'asc' }
 *
 * @example
 * // With table alias from sort object
 * applySorting({ property: 'name', direction: 'asc', tableAlias: 'user' })
 * // Returns: { 'user.name': 'asc' }
 *
 * @example
 * // With explicit table alias parameter
 * applySorting({ property: 'name', direction: 'asc' }, 'user')
 * // Returns: { 'user.name': 'asc' }
 */
export function applySorting(
  sort: Sorting | null | undefined,
  tableAlias?: string
): SortOrder {
  if (!sort) {
    return {};
  }

  const direction = sort.direction as SortDirection;

  // If sort has its own tableAlias, use it
  if (sort.tableAlias !== undefined && sort.tableAlias !== null) {
    return { [`${sort.tableAlias}.${sort.property}`]: direction };
  }

  // If a tableAlias parameter is provided, use it
  if (tableAlias) {
    return { [`${tableAlias}.${sort.property}`]: direction };
  }

  // No table alias, just use the property
  return { [sort.property]: direction };
}
