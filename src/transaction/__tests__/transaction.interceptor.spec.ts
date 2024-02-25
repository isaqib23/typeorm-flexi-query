import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { DataSource, QueryRunner, EntityManager } from 'typeorm';
import { TransactionInterceptor, createTransactionInterceptor } from '../transaction.interceptor';
import { ENTITY_MANAGER_KEY } from '../transaction.constants';

describe('TransactionInterceptor', () => {
  let interceptor: TransactionInterceptor;
  let mockDataSource: jest.Mocked<DataSource>;
  let mockQueryRunner: jest.Mocked<QueryRunner>;
  let mockEntityManager: jest.Mocked<EntityManager>;
  let mockContext: ExecutionContext;
  let mockRequest: any;
  let mockCallHandler: jest.Mocked<CallHandler>;

  beforeEach(() => {
    mockEntityManager = {} as jest.Mocked<EntityManager>;

    mockQueryRunner = {
      connect: jest.fn().mockResolvedValue(undefined),
      startTransaction: jest.fn().mockResolvedValue(undefined),
      commitTransaction: jest.fn().mockResolvedValue(undefined),
      rollbackTransaction: jest.fn().mockResolvedValue(undefined),
      release: jest.fn().mockResolvedValue(undefined),
      manager: mockEntityManager,
    } as any;

    mockDataSource = {
      createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
    } as any;

    mockRequest = {};
    mockContext = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as ExecutionContext;

    mockCallHandler = {
      handle: jest.fn().mockReturnValue(of({ success: true })),
    } as any;

    interceptor = new TransactionInterceptor(mockDataSource);
  });

  describe('intercept', () => {
    it('should create query runner and start transaction', async () => {
      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockDataSource.createQueryRunner).toHaveBeenCalled();
      expect(mockQueryRunner.connect).toHaveBeenCalled();
      expect(mockQueryRunner.startTransaction).toHaveBeenCalled();
    });

    it('should attach entity manager to request', async () => {
      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockRequest[ENTITY_MANAGER_KEY]).toBe(mockEntityManager);
    });

    it('should commit transaction on success', async () => {
      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.rollbackTransaction).not.toHaveBeenCalled();
    });

    it('should rollback transaction on error', async () => {
      const error = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      const observable = await interceptor.intercept(mockContext, mockCallHandler);

      await expect(observable.toPromise()).rejects.toThrow('Test error');
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('should always release query runner', async () => {
      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise();

      expect(mockQueryRunner.release).toHaveBeenCalled();
    });

    it('should release query runner even on error', async () => {
      const error = new Error('Test error');
      mockCallHandler.handle.mockReturnValue(throwError(() => error));

      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      await observable.toPromise().catch(() => {});

      expect(mockQueryRunner.release).toHaveBeenCalled();
    });

    it('should return handler result on success', async () => {
      const expectedResult = { id: 1, name: 'Test' };
      mockCallHandler.handle.mockReturnValue(of(expectedResult));

      const observable = await interceptor.intercept(mockContext, mockCallHandler);
      const result = await observable.toPromise();

      expect(result).toEqual(expectedResult);
    });
  });

  describe('createTransactionInterceptor', () => {
    it('should create interceptor class with custom options', () => {
      const CustomInterceptor = createTransactionInterceptor({});
      const instance = new CustomInterceptor(mockDataSource);

      expect(instance).toBeInstanceOf(TransactionInterceptor);
    });
  });
});
