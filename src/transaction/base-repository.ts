import { Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ENTITY_MANAGER_KEY } from './transaction.constants';

/**
 * Abstract base repository that provides transaction-aware database access.
 *
 * When used with TransactionInterceptor, all repository operations within a request
 * will automatically participate in the same transaction. If no transaction is active,
 * operations use the default DataSource manager.
 *
 * IMPORTANT: Repositories extending this class must be registered with Scope.REQUEST
 * to ensure each request gets its own instance with the correct transaction context.
 *
 * @example
 * // Repository implementation
 * @Injectable({ scope: Scope.REQUEST })
 * export class UserRepository extends BaseRepository {
 *   constructor(dataSource: DataSource, @Inject(REQUEST) request: any) {
 *     super(dataSource, request);
 *   }
 *
 *   async findById(id: string): Promise<User | null> {
 *     return this.getRepository(User).findOne({ where: { id } });
 *   }
 *
 *   async create(data: CreateUserDto): Promise<User> {
 *     const user = this.getRepository(User).create(data);
 *     return this.getRepository(User).save(user);
 *   }
 * }
 *
 * @example
 * // Module registration
 * @Module({
 *   providers: [
 *     {
 *       provide: UserRepository,
 *       useClass: UserRepository,
 *       scope: Scope.REQUEST,
 *     },
 *   ],
 *   exports: [UserRepository],
 * })
 * export class UserModule {}
 */
export abstract class BaseRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly request: any,
  ) {}

  /**
   * Gets a repository for the specified entity class.
   *
   * If a transaction is active (via TransactionInterceptor), the repository
   * will use the transaction's EntityManager. Otherwise, it uses the default
   * DataSource manager.
   *
   * @param entityCls - The entity class to get a repository for
   * @returns A TypeORM Repository instance for the entity
   *
   * @example
   * const userRepo = this.getRepository(User);
   * const users = await userRepo.find();
   */
  protected getRepository<T extends object>(entityCls: new () => T): Repository<T> {
    const entityManager: EntityManager =
      this.request?.[ENTITY_MANAGER_KEY] ?? this.dataSource.manager;
    return entityManager.getRepository(entityCls);
  }

  /**
   * Gets the current EntityManager.
   *
   * If a transaction is active, returns the transaction's EntityManager.
   * Otherwise, returns the default DataSource manager.
   *
   * @returns The current EntityManager
   */
  protected getEntityManager(): EntityManager {
    return this.request?.[ENTITY_MANAGER_KEY] ?? this.dataSource.manager;
  }

  /**
   * Checks if a transaction is currently active for this request.
   *
   * @returns true if a transaction is active, false otherwise
   */
  protected isTransactionActive(): boolean {
    return !!this.request?.[ENTITY_MANAGER_KEY];
  }
}

/**
 * Decorator to mark a repository class as request-scoped.
 * This is a convenience decorator that combines @Injectable({ scope: Scope.REQUEST })
 *
 * @example
 * @RequestScoped()
 * export class UserRepository extends BaseRepository {
 *   // ...
 * }
 */
export function RequestScoped(): ClassDecorator {
  return (target: any) => {
    Reflect.defineMetadata('scope', Scope.REQUEST, target);
    return target;
  };
}
