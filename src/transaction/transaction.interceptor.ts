import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { catchError, concatMap, finalize, Observable } from 'rxjs';
import { DataSource } from 'typeorm';
import { DefaultRequestAdapter, RequestAdapter } from './request-adapter';

/**
 * Options for configuring the TransactionInterceptor
 */
export interface TransactionInterceptorOptions {
  /**
   * Custom request adapter for handling different HTTP frameworks
   * If not provided, uses DefaultRequestAdapter which works with both Express and Fastify
   */
  requestAdapter?: RequestAdapter;
}

/**
 * NestJS interceptor that wraps controller methods in a database transaction.
 *
 * Features:
 * - Automatically starts a transaction before the handler executes
 * - Commits the transaction on successful completion
 * - Rolls back the transaction on any error
 * - Properly releases the query runner in all cases
 * - Works with both Express and Fastify
 *
 * @example
 * // Controller usage
 * @Controller('users')
 * @UseInterceptors(TransactionInterceptor)
 * export class UsersController {
 *   // All methods in this controller will be wrapped in a transaction
 * }
 *
 * @example
 * // Single method usage
 * @Controller('users')
 * export class UsersController {
 *   @Post()
 *   @UseInterceptors(TransactionInterceptor)
 *   async createUser(@Body() dto: CreateUserDto) {
 *     // This method will be wrapped in a transaction
 *   }
 * }
 */
@Injectable()
export class TransactionInterceptor implements NestInterceptor {
  protected readonly requestAdapter: RequestAdapter;

  constructor(
    protected readonly dataSource: DataSource,
    options?: TransactionInterceptorOptions,
  ) {
    this.requestAdapter = options?.requestAdapter ?? new DefaultRequestAdapter();
  }

  async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    // Get request object using the adapter
    const request = this.requestAdapter.getRequest(context);

    // Create and connect query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    // Attach the entity manager to the request
    this.requestAdapter.setTransactionManager(request, queryRunner.manager);

    return next.handle().pipe(
      // Commit transaction on successful completion
      concatMap(async (data) => {
        await queryRunner.commitTransaction();
        return data;
      }),
      // Rollback transaction on error
      catchError(async (error) => {
        await queryRunner.rollbackTransaction();
        throw error;
      }),
      // Always release the query runner
      finalize(async () => {
        await queryRunner.release();
      }),
    );
  }
}

/**
 * Factory function to create a TransactionInterceptor class with custom options.
 * Returns a class that can be used with @UseInterceptors decorator.
 *
 * @example
 * // Using with a custom request adapter
 * const CustomInterceptor = createTransactionInterceptor({
 *   requestAdapter: new FastifyRequestAdapter()
 * });
 *
 * @UseInterceptors(CustomInterceptor)
 * export class MyController {}
 */
export function createTransactionInterceptor(
  options: TransactionInterceptorOptions,
): new (dataSource: DataSource) => TransactionInterceptor {
  @Injectable()
  class ConfiguredTransactionInterceptor extends TransactionInterceptor {
    constructor(dataSource: DataSource) {
      super(dataSource, options);
    }
  }
  return ConfiguredTransactionInterceptor;
}
