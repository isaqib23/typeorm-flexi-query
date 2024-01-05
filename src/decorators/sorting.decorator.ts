import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

/**
 * Sorting parameters extracted from query string
 */
export interface Sorting {
  /** The property/column to sort by */
  property: string;
  /** The sort direction ('asc' or 'desc') */
  direction: string;
  /** Optional table alias for query builder usage */
  tableAlias?: string;
}

/**
 * Regular expression pattern for validating sort query parameter format
 * Matches: property:direction or tableAlias.property:direction
 */
const SORT_PATTERN = /^([a-zA-Z0-9_.]+):(asc|desc)$/i;

/**
 * Parameter decorator that extracts and validates sorting parameters from the request query string.
 *
 * @param validParams - Array of valid property names that can be sorted
 * @returns Sorting object or null if no sort parameter provided
 *
 * @throws {BadRequestException} When validParams is not an array
 * @throws {BadRequestException} When sort format is invalid (must be property:direction)
 * @throws {BadRequestException} When sort property is not in validParams
 *
 * @example
 * // In a controller
 * @Get()
 * async getItems(@SortingParams(['name', 'createdAt']) sort?: Sorting) {
 *   // sort = { property: 'name', direction: 'asc' }
 * }
 *
 * @example
 * // With table alias support
 * // Query: ?sort=user.name:asc
 * // Returns: { property: 'name', direction: 'asc', tableAlias: 'user' }
 */
export const SortingParams = createParamDecorator(
  (validParams: string[], context: ExecutionContext): Sorting | null => {
    const request = context.switchToHttp().getRequest();
    const sort = request.query.sort as string;

    if (!sort) return null;

    // Check if validParams is an array
    if (!Array.isArray(validParams)) {
      throw new BadRequestException('Invalid sort parameter');
    }

    // Check the format of the sort query param
    if (!sort.match(SORT_PATTERN)) {
      throw new BadRequestException('Invalid sort parameter');
    }

    // Extract the property name and direction
    let [property, direction] = sort.split(':');

    // Check if the property is valid
    if (!validParams.includes(property)) {
      throw new BadRequestException(`Invalid sort property: ${property}`);
    }

    // Check for and handle tableAlias.property format
    let tableAlias: string | undefined;
    if (property.includes('.')) {
      [tableAlias, property] = property.split('.');
    }

    return { property, direction, tableAlias };
  }
);
