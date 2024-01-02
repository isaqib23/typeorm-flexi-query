import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

/**
 * Pagination parameters extracted from query string
 */
export interface Pagination {
  /** Current page number (0-indexed) */
  page?: number;
  /** Number of items per page (alias for size) */
  limit?: number;
  /** Number of items per page */
  size?: number;
  /** Number of items to skip (calculated as page * limit) */
  offset?: number;
}

/**
 * Maximum allowed page size
 */
const MAX_PAGE_SIZE = 100;

/**
 * Parameter decorator that extracts and validates pagination parameters from the request query string.
 *
 * Extracts `page` and `size` from query parameters and calculates `limit` and `offset`.
 *
 * @param required - If true (default), throws BadRequestException when pagination params are missing or invalid
 * @returns Pagination object with page, size, limit, and offset
 *
 * @throws {BadRequestException} When required is true and pagination params are invalid
 * @throws {BadRequestException} When size exceeds MAX_PAGE_SIZE (100)
 *
 * @example
 * // In a controller
 * @Get()
 * async getItems(@PaginationParams() pagination: Pagination) {
 *   // pagination = { page: 0, size: 10, limit: 10, offset: 0 }
 * }
 *
 * @example
 * // Optional pagination
 * @Get()
 * async getItems(@PaginationParams(false) pagination: Pagination) {
 *   // Will not throw if page/size are missing
 * }
 */
export const PaginationParams = createParamDecorator(
  (required: boolean = true, context: ExecutionContext): Pagination => {
    const request = context.switchToHttp().getRequest();
    const page = parseInt(request.query.page as string, 10);
    const size = parseInt(request.query.size as string, 10);

    // Check if page and size are valid
    if (required && (isNaN(page) || page < 0 || isNaN(size) || size < 0)) {
      throw new BadRequestException('Invalid pagination params');
    }

    // Do not allow to fetch large slices of the dataset
    if (size > MAX_PAGE_SIZE) {
      throw new BadRequestException(
        `Invalid pagination params: Max size is ${MAX_PAGE_SIZE}`
      );
    }

    // Calculate pagination parameters
    const limit = size;
    const offset = page * limit;

    return { page, limit, size, offset };
  }
);
