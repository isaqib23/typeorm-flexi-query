import { ExecutionContext } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import {
  DefaultRequestAdapter,
  ExpressRequestAdapter,
  FastifyRequestAdapter,
  detectRequestType,
} from '../request-adapter';
import { ENTITY_MANAGER_KEY } from '../transaction.constants';

describe('Request Adapters', () => {
  describe('detectRequestType', () => {
    it('should return fastify for requests with raw property', () => {
      const fastifyRequest = { raw: {}, headers: {} };
      expect(detectRequestType(fastifyRequest)).toBe('fastify');
    });

    it('should return express for requests without raw property', () => {
      const expressRequest = { headers: {}, body: {} };
      expect(detectRequestType(expressRequest)).toBe('express');
    });

    it('should return express for null request', () => {
      expect(detectRequestType(null)).toBe('express');
    });

    it('should return express for undefined request', () => {
      expect(detectRequestType(undefined)).toBe('express');
    });
  });

  describe('DefaultRequestAdapter', () => {
    let adapter: DefaultRequestAdapter;
    let mockContext: ExecutionContext;
    let mockRequest: any;

    beforeEach(() => {
      adapter = new DefaultRequestAdapter();
      mockRequest = {};
      mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
        }),
      } as ExecutionContext;
    });

    it('should get request from context', () => {
      const result = adapter.getRequest(mockContext);
      expect(result).toBe(mockRequest);
    });

    it('should set transaction manager on request', () => {
      const mockManager = {} as EntityManager;
      adapter.setTransactionManager(mockRequest, mockManager);
      expect(mockRequest[ENTITY_MANAGER_KEY]).toBe(mockManager);
    });

    it('should get transaction manager from request', () => {
      const mockManager = {} as EntityManager;
      mockRequest[ENTITY_MANAGER_KEY] = mockManager;
      const result = adapter.getTransactionManager(mockRequest);
      expect(result).toBe(mockManager);
    });

    it('should return undefined when no transaction manager is set', () => {
      const result = adapter.getTransactionManager(mockRequest);
      expect(result).toBeUndefined();
    });
  });

  describe('ExpressRequestAdapter', () => {
    let adapter: ExpressRequestAdapter;

    beforeEach(() => {
      adapter = new ExpressRequestAdapter();
    });

    it('should implement RequestAdapter interface', () => {
      expect(adapter.getRequest).toBeDefined();
      expect(adapter.setTransactionManager).toBeDefined();
      expect(adapter.getTransactionManager).toBeDefined();
    });
  });

  describe('FastifyRequestAdapter', () => {
    let adapter: FastifyRequestAdapter;

    beforeEach(() => {
      adapter = new FastifyRequestAdapter();
    });

    it('should implement RequestAdapter interface', () => {
      expect(adapter.getRequest).toBeDefined();
      expect(adapter.setTransactionManager).toBeDefined();
      expect(adapter.getTransactionManager).toBeDefined();
    });
  });
});
