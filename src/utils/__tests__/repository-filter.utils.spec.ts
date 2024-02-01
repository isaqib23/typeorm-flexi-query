import { applyFiltersToRepository } from '../repository-filter.utils';
import { Filtering, FilterRule } from '../../decorators/filtering.decorator';
import {
  Equal,
  ILike,
  In,
  IsNull,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Not,
} from 'typeorm';

describe('applyFiltersToRepository', () => {
  describe('when filters is null or empty', () => {
    it('should return empty object for null filters', () => {
      const result = applyFiltersToRepository(null);
      expect(result).toEqual({});
    });

    it('should return empty object for undefined filters', () => {
      const result = applyFiltersToRepository(undefined);
      expect(result).toEqual({});
    });

    it('should return empty object for empty array', () => {
      const result = applyFiltersToRepository([]);
      expect(result).toEqual({});
    });
  });

  describe('EQUALS filter', () => {
    it('should create Equal condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('status');
    });
  });

  describe('NOT_EQUALS filter', () => {
    it('should create Not condition', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_EQUALS, value: 'deleted' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('status');
    });
  });

  describe('comparison filters', () => {
    it('should handle GREATER_THAN', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN, value: '18' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('age');
    });

    it('should handle GREATER_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'age', rule: FilterRule.GREATER_THAN_OR_EQUALS, value: '21' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('age');
    });

    it('should handle LESS_THAN', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN, value: '100' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('price');
    });

    it('should handle LESS_THAN_OR_EQUALS', () => {
      const filters: Filtering[] = [
        { property: 'price', rule: FilterRule.LESS_THAN_OR_EQUALS, value: '50' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('price');
    });
  });

  describe('LIKE filters', () => {
    it('should handle LIKE filter', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.LIKE, value: 'john' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('name');
    });

    it('should handle NOT_LIKE filter', () => {
      const filters: Filtering[] = [
        { property: 'name', rule: FilterRule.NOT_LIKE, value: 'test' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('name');
    });
  });

  describe('IN filters', () => {
    it('should handle IN filter with comma-separated values', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.IN, value: 'active,pending' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('status');
    });

    it('should handle NOT_IN filter', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.NOT_IN, value: 'deleted,archived' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('status');
    });
  });

  describe('NULL filters', () => {
    it('should handle IS_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'deletedAt', rule: FilterRule.IS_NULL, value: '' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('deletedAt');
    });

    it('should handle IS_NOT_NULL filter', () => {
      const filters: Filtering[] = [
        { property: 'email', rule: FilterRule.IS_NOT_NULL, value: '' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('email');
    });
  });

  describe('table alias handling', () => {
    it('should prefix property with table alias', () => {
      const filters: Filtering[] = [
        {
          property: 'name',
          rule: FilterRule.EQUALS,
          value: 'test',
          tableAlias: 'user',
        },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('user');
    });
  });

  describe('multiple filters', () => {
    it('should combine multiple filters', () => {
      const filters: Filtering[] = [
        { property: 'status', rule: FilterRule.EQUALS, value: 'active' },
        { property: 'name', rule: FilterRule.LIKE, value: 'john' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('name');
    });
  });

  describe('OR condition filters', () => {
    it('should handle OR_EQUALS filter', () => {
      const filters: Filtering[] = [
        { property: 'first_name,last_name', rule: FilterRule.OR_EQUALS, value: 'john' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle OR_LIKE filter', () => {
      const filters: Filtering[] = [
        { property: 'title,description', rule: FilterRule.OR_LIKE, value: 'search term' },
      ];
      const result = applyFiltersToRepository(filters);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('JSON filter', () => {
    it('should handle JSON equals filter', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"=","value":"dark"}',
        },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('settings');
    });

    it('should handle JSON not equals filter', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"theme","rule":"!=","value":"light"}',
        },
      ];
      const result = applyFiltersToRepository(filters);
      expect(result).toHaveProperty('settings');
    });

    it('should throw error for invalid JSON operator', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: '{"property":"count","rule":">","value":5}',
        },
      ];
      expect(() => applyFiltersToRepository(filters)).toThrow();
    });

    it('should throw error for invalid JSON format', () => {
      const filters: Filtering[] = [
        {
          property: 'settings',
          rule: FilterRule.JSON,
          value: 'invalid-json',
        },
      ];
      expect(() => applyFiltersToRepository(filters)).toThrow();
    });
  });
});
