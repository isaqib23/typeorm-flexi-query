import { applySorting, SortOrder } from '../sorting.utils';
import { Sorting } from '../../decorators/sorting.decorator';

describe('applySorting', () => {
  describe('when sort is null or undefined', () => {
    it('should return empty object for null sort', () => {
      const result = applySorting(null);
      expect(result).toEqual({});
    });

    it('should return empty object for undefined sort', () => {
      const result = applySorting(undefined);
      expect(result).toEqual({});
    });
  });

  describe('when sort is provided without table alias', () => {
    it('should return sort object with property and direction', () => {
      const sort: Sorting = { property: 'name', direction: 'asc' };
      const result = applySorting(sort);
      expect(result).toEqual({ name: 'asc' });
    });

    it('should handle desc direction', () => {
      const sort: Sorting = { property: 'createdAt', direction: 'desc' };
      const result = applySorting(sort);
      expect(result).toEqual({ createdAt: 'desc' });
    });
  });

  describe('when table alias is provided via parameter', () => {
    it('should prefix property with table alias', () => {
      const sort: Sorting = { property: 'name', direction: 'asc' };
      const result = applySorting(sort, 'user');
      expect(result).toEqual({ 'user.name': 'asc' });
    });
  });

  describe('when table alias is in sort object', () => {
    it('should use table alias from sort object', () => {
      const sort: Sorting = {
        property: 'name',
        direction: 'asc',
        tableAlias: 'entity',
      };
      const result = applySorting(sort);
      expect(result).toEqual({ 'entity.name': 'asc' });
    });

    it('should prefer sort object tableAlias over parameter', () => {
      const sort: Sorting = {
        property: 'name',
        direction: 'asc',
        tableAlias: 'entity',
      };
      const result = applySorting(sort, 'user');
      expect(result).toEqual({ 'entity.name': 'asc' });
    });
  });

  describe('type safety', () => {
    it('should return SortOrder type', () => {
      const sort: Sorting = { property: 'name', direction: 'asc' };
      const result: SortOrder = applySorting(sort);
      expect(typeof result).toBe('object');
    });
  });
});
