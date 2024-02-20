# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-12-28

### Added

- Transaction management module with automatic commit/rollback
- `TransactionInterceptor` - NestJS interceptor for wrapping methods in database transactions
- `BaseRepository` - Abstract class for transaction-aware repository access
- `createTransactionInterceptor()` - Factory for creating custom transaction interceptors
- Request adapters for Express and Fastify support:
  - `DefaultRequestAdapter` - Auto-detects framework
  - `ExpressRequestAdapter` - Express-specific adapter
  - `FastifyRequestAdapter` - Fastify-specific adapter
- `detectRequestType()` utility function
- `ENTITY_MANAGER_KEY` constant for transaction context
- 27 new tests for transaction module (80 total tests)

### Changed

- Updated documentation with Transaction Management section
- Bumped version to 1.1.0

## [1.0.0] - 2024-12-28

### Added

- Initial open-source release
- `@PaginationParams()` decorator for extracting pagination from query strings
- `@SortingParams()` decorator for extracting and validating sort parameters
- `@FilteringParams()` decorator for extracting and validating filter parameters
- `applySorting()` utility for TypeORM order format
- `applyFiltersToRepository()` utility for TypeORM repository where conditions
- `applyFiltersToQueryBuilder()` utility for TypeORM query builder
- `PaginatedResource<T>` type for paginated responses
- Support for 15 filter rules:
  - `eq`, `neq` - equality
  - `gt`, `gte`, `lt`, `lte` - comparison
  - `like`, `nlike` - pattern matching
  - `in`, `nin` - list membership
  - `isnull`, `isnotnull` - null checks
  - `oreq`, `orlike` - OR conditions
  - `json` - JSON field filtering
- Full TypeScript support with proper type definitions
- Comprehensive test suite with 53 tests
- MIT License

### Changed

- Renamed package from `@oxinus-io/flexi-query` to `typeorm-flexi-query`
- Replaced `any` types with proper TypeORM generic types
- Removed lodash dependency - now uses native JavaScript
- Updated TypeORM to v0.3.28 for security fixes
- Improved JSDoc documentation throughout codebase

### Removed

- Removed lodash dependency
- Removed internal company references

### Security

- Updated TypeORM to 0.3.28 to fix SQL injection vulnerability
- Removed exposed npm auth token from .npmrc
