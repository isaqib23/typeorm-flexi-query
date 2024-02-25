import { ExecutionContext } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { ENTITY_MANAGER_KEY } from './transaction.constants';

/**
 * Interface for request adapters that handle different HTTP frameworks
 */
export interface RequestAdapter {
  /**
   * Extracts the request object from the execution context
   */
  getRequest(context: ExecutionContext): any;

  /**
   * Stores the transaction manager on the request object
   */
  setTransactionManager(request: any, manager: EntityManager): void;

  /**
   * Retrieves the transaction manager from the request object
   */
  getTransactionManager(request: any): EntityManager | undefined;
}

/**
 * Detects whether the request is from Express or Fastify
 * Fastify requests have a 'raw' property that Express requests don't have
 */
export function detectRequestType(request: any): 'express' | 'fastify' {
  if (request && 'raw' in request) {
    return 'fastify';
  }
  return 'express';
}

/**
 * Default request adapter that works with both Express and Fastify
 * Uses a simple property assignment on the request object
 */
export class DefaultRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionManager(request: any, manager: EntityManager): void {
    request[ENTITY_MANAGER_KEY] = manager;
  }

  getTransactionManager(request: any): EntityManager | undefined {
    return request[ENTITY_MANAGER_KEY];
  }
}

/**
 * Express-specific request adapter
 */
export class ExpressRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionManager(request: any, manager: EntityManager): void {
    request[ENTITY_MANAGER_KEY] = manager;
  }

  getTransactionManager(request: any): EntityManager | undefined {
    return request[ENTITY_MANAGER_KEY];
  }
}

/**
 * Fastify-specific request adapter
 */
export class FastifyRequestAdapter implements RequestAdapter {
  getRequest(context: ExecutionContext): any {
    return context.switchToHttp().getRequest();
  }

  setTransactionManager(request: any, manager: EntityManager): void {
    request[ENTITY_MANAGER_KEY] = manager;
  }

  getTransactionManager(request: any): EntityManager | undefined {
    return request[ENTITY_MANAGER_KEY];
  }
}
