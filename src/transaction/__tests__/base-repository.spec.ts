import { DataSource, EntityManager, Repository } from 'typeorm';
import { BaseRepository } from '../base-repository';
import { ENTITY_MANAGER_KEY } from '../transaction.constants';

// Concrete implementation for testing
class TestRepository extends BaseRepository {
  constructor(dataSource: DataSource, request: any) {
    super(dataSource, request);
  }

  // Expose protected methods for testing
  public testGetRepository<T extends object>(entityCls: new () => T): Repository<T> {
    return this.getRepository(entityCls);
  }

  public testGetEntityManager(): EntityManager {
    return this.getEntityManager();
  }

  public testIsTransactionActive(): boolean {
    return this.isTransactionActive();
  }
}

// Test entity
class TestEntity {}

describe('BaseRepository', () => {
  let mockDataSource: DataSource;
  let mockDataSourceManager: EntityManager;
  let mockTransactionManager: EntityManager;
  let mockRepository: Repository<TestEntity>;

  beforeEach(() => {
    mockRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    } as any;

    mockDataSourceManager = {
      getRepository: jest.fn().mockReturnValue(mockRepository),
    } as any;

    mockTransactionManager = {
      getRepository: jest.fn().mockReturnValue(mockRepository),
    } as any;

    mockDataSource = {
      manager: mockDataSourceManager,
    } as any;
  });

  describe('getRepository', () => {
    it('should use DataSource manager when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockDataSource, request);

      repo.testGetRepository(TestEntity);

      expect(mockDataSourceManager.getRepository).toHaveBeenCalledWith(TestEntity);
    });

    it('should use transaction manager when transaction is active', () => {
      const request = {
        [ENTITY_MANAGER_KEY]: mockTransactionManager,
      };
      const repo = new TestRepository(mockDataSource, request);

      repo.testGetRepository(TestEntity);

      expect(mockTransactionManager.getRepository).toHaveBeenCalledWith(TestEntity);
    });

    it('should use DataSource manager when request is null', () => {
      const repo = new TestRepository(mockDataSource, null);

      repo.testGetRepository(TestEntity);

      expect(mockDataSourceManager.getRepository).toHaveBeenCalledWith(TestEntity);
    });

    it('should use DataSource manager when request is undefined', () => {
      const repo = new TestRepository(mockDataSource, undefined);

      repo.testGetRepository(TestEntity);

      expect(mockDataSourceManager.getRepository).toHaveBeenCalledWith(TestEntity);
    });
  });

  describe('getEntityManager', () => {
    it('should return DataSource manager when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockDataSource, request);

      const result = repo.testGetEntityManager();

      expect(result).toBe(mockDataSourceManager);
    });

    it('should return transaction manager when transaction is active', () => {
      const request = {
        [ENTITY_MANAGER_KEY]: mockTransactionManager,
      };
      const repo = new TestRepository(mockDataSource, request);

      const result = repo.testGetEntityManager();

      expect(result).toBe(mockTransactionManager);
    });
  });

  describe('isTransactionActive', () => {
    it('should return false when no transaction is active', () => {
      const request = {};
      const repo = new TestRepository(mockDataSource, request);

      expect(repo.testIsTransactionActive()).toBe(false);
    });

    it('should return true when transaction is active', () => {
      const request = {
        [ENTITY_MANAGER_KEY]: mockTransactionManager,
      };
      const repo = new TestRepository(mockDataSource, request);

      expect(repo.testIsTransactionActive()).toBe(true);
    });

    it('should return false when request is null', () => {
      const repo = new TestRepository(mockDataSource, null);

      expect(repo.testIsTransactionActive()).toBe(false);
    });
  });
});
