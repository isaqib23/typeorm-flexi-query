import { applyFiltersToQueryBuilder } from '../queryBuilder-filter.utils';
import { Filtering, FilterRule } from '../../decorators/filtering.decorator';

// Mock SelectQueryBuilder
const createMockQueryBuilder = () => {
  const qb = {
    andWhere: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
  };
  return qb as any;
};

describe('applyFiltersToQueryBuilder', () => {
  let mockQueryBuilder: ReturnType<typeof createMockQueryBuilder>;

  beforeEach(() => {
    mockQueryBuilder = createMockQueryBuilder();
  });

  describe('when filters is null or empty', () => {
    it('should return query builder unchanged for null filters', () => {
      const result = applyFiltersToQueryBuilder(mockQueryBuilder, null, 'entity');
      expect(result).toBe(mockQueryBuilder);
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalled();
    });

    it('should return query builder unchanged for undefined filters', () => {
      const result = applyFiltersToQueryBuilder(mockQueryBuilder, undefined, 'entity');
      expect(result).toBe(mockQueryBuilder);
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalled();
    });

    it('should return query builder unchanged for empty array', () => {
      const result = applyFiltersToQueryBuilder(mockQueryBuilder, [], 'entity');
      expect(result).toBe(mockQueryBuilder);
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalled();
    });
  });

  describe('EQUALS filter', () => {
    it('should add equals condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.status = :status0',
        { status0: 'active' }
      );
    });
  });

  describe('NOT_EQUALS filter', () => {
    it('should add not equals condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_EQUALS, value: 'deleted' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.status != :status0',
        { status0: 'deleted' }
      );
    });
  });

  describe('comparison filters', () => {
    it('should handle GREATER_THAN', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN, value: '18' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.age > :age0',
        { age0: '18' }
      );
    });

    it('should handle GREATER_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN_OR_EQUALS, value: '21' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.age >= :age0',
        { age0: '21' }
      );
    });

    it('should handle LESS_THAN', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN, value: '100' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.price < :price0',
        { price0: '100' }
      );
    });

    it('should handle LESS_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN_OR_EQUALS, value: '50' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.price <= :price0',
        { price0: '50' }
      );
    });
  });

  describe('LIKE filters', () => {
    it('should handle LIKE filter with ILIKE', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.LIKE, value: 'john' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.name ILIKE :name0',
        { name0: '%john%' }
      );
    });

    it('should handle NOT_LIKE filter', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.NOT_LIKE, value: 'test' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.name NOT ILIKE :name0',
        { name0: '%test%' }
      );
    });
  });

  describe('IN filters', () => {
    it('should handle IN filter with spread operator', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.IN, value: 'active,pending' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.status IN (:...status0)',
        { status0: ['active', 'pending'] }
      );
    });

    it('should handle NOT_IN filter', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_IN, value: 'deleted,archived' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.status NOT IN (:...status0)',
        { status0: ['deleted', 'archived'] }
      );
    });
  });

  describe('NULL filters', () => {
    it('should handle IS_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'deletedAt', rule: FilterRule.IS_NULL, value: '' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.deletedAt IS NULL'
      );
    });

    it('should handle IS_NOT_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'email', rule: FilterRule.IS_NOT_NULL, value: '' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'entity.email IS NOT NULL'
      );
    });
  });

  describe('table alias handling', () => {
    it('should use filter tableAlias instead of default', () => {
      const filters: Filtering[] = [
        {
          property: 'name',
          rule: FilterRule.EQUALS,
          value: 'test',
          tableAlias: 'user',
        },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'user.name = :name0',
        { name0: 'test' }
      );
    });
  });

  describe('JSON filter', () => {
    it('should handle JSON filter with equals operator', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"=","value":"dark"}',
        },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        "entity.settings ->> 'theme' = :settings0",
        { settings0: 'dark' }
      );
    });

    it('should handle JSON filter with not equals operator', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"!=","value":"light"}',
        },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        "entity.settings ->> 'theme' != :settings0",
        { settings0: 'light' }
      );
    });

    it('should handle JSON filter with comparison operators', () => {
      const filters: Filtering[] = [
        {
          property: 'data',
          rule: FilterRule.JSON,
          value: '{"property":"count","rule":">","value":5}',
        },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        "entity.data ->> 'count' > :data0",
        { data0: 5 }
      );
    });

    it('should throw error for invalid JSON format', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: 'invalid-json',
        },
      ];
      expect(() =>
        applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity')
      ).toThrow();
    });

    it('should throw error for invalid JSON operator', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"LIKE","value":"dark"}',
        },
      ];
      expect(() =>
        applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity')
      ).toThrow();
    });
  });

  describe('multiple filters', () => {
    it('should apply multiple filters', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
        { property: 'name', rule: FilterRule.LIKE, value: 'john' },
      ];
      applyFiltersToQueryBuilder(mockQueryBuilder, filters, 'entity');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(2);
    });
  });
});
