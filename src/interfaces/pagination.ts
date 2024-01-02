/**
 * Represents a paginated response containing items and pagination metadata
 * @template T - The type of items in the paginated response
 *
 * @example
 * const response: PaginatedResource<User> = {
 *   totalItems: 100,
 *   items: users,
 *   page: 0,
 *   size: 10
 * };
 */
export type PaginatedResource<T> = {
  /** Total number of items across all pages */
  totalItems: number;
  /** Array of items for the current page */
  items: T[];
  /** Current page number (0-indexed) */
  page: number;
  /** Number of items per page */
  size: number;
};
