import { Filtering, FilterRule } from '../decorators/filtering.decorator';
import {
  And,
  Equal,
  FindOperator,
  FindOptionsWhere,
  ILike,
  In,
  IsNull,
  JsonContains,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Not,
  ObjectLiteral,
} from 'typeorm';

/**
 * Helper function to get a nested property value from an object using dot notation
 * @param obj - The object to get the value from
 * @param path - The dot-notation path to the property
 * @returns The value at the path, or undefined if not found
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((current: unknown, key: string) => {
    if (current && typeof current === 'object' && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

/**
 * Helper function to set a nested property value in an object using dot notation
 * @param obj - The object to set the value in
 * @param path - The dot-notation path to the property
 * @param value - The value to set
 */
function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown
): void {
  const keys = path.split('.');
  let current: Record<string, unknown> = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }

  current[keys[keys.length - 1]] = value;
}

/**
 * Deep merge two objects
 * @param target - The target object
 * @param source - The source object to merge
 * @returns A new merged object
 */
function deepMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...target };

  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      !(source[key] instanceof FindOperator)
    ) {
      result[key] = deepMerge(
        (result[key] as Record<string, unknown>) || {},
        source[key] as Record<string, unknown>
      );
    } else {
      result[key] = source[key];
    }
  }

  return result;
}

/**
 * Applies filters to generate TypeORM repository where conditions
 * @param filters - Array of Filtering objects to apply
 * @returns TypeORM FindOptionsWhere object or array for OR conditions
 */
export function applyFiltersToRepository<T extends ObjectLiteral>(
  filters: Filtering[] | null | undefined
): FindOptionsWhere<T> | FindOptionsWhere<T>[] {
  if (!filters || filters.length === 0) return {} as FindOptionsWhere<T>;

  const queryConditions: Record<string, unknown> = {};
  let isOrConditionFlag = false;
  const orConditionfilters: Array<Filtering> = [];
  const whereQuery: Record<string, unknown>[] = [];
  let valuePattern: Array<string | FindOperator<string>>;

  const appendCondition = (
    property: string,
    newCondition: unknown,
    conditionalObject: Record<string, unknown> = queryConditions
  ): void => {
    const value = getNestedValue(conditionalObject, property);
    if (value) {
      setNestedValue(
        conditionalObject,
        property,
        And(value as FindOperator<unknown>, newCondition as FindOperator<unknown>)
      );
    } else {
      setNestedValue(conditionalObject, property, newCondition);
    }
  };

  filters.forEach((filter: Filtering) => {
    let property = filter.property;
    if (filter.tableAlias && filter.tableAlias.trim() !== '') {
      property = `${filter.tableAlias}.${filter.property}`;
    }
    switch (filter.rule) {
      case FilterRule.IS_NULL:
        appendCondition(property, IsNull());
        break;
      case FilterRule.IS_NOT_NULL:
        appendCondition(property, Not(IsNull()));
        break;
      case FilterRule.EQUALS:
        appendCondition(property, Equal(filter.value));
        break;
      case FilterRule.NOT_EQUALS:
        appendCondition(property, Not(filter.value));
        break;
      case FilterRule.GREATER_THAN:
        appendCondition(property, MoreThan(filter.value));
        break;
      case FilterRule.GREATER_THAN_OR_EQUALS:
        appendCondition(property, MoreThanOrEqual(filter.value));
        break;
      case FilterRule.LESS_THAN:
        appendCondition(property, LessThan(filter.value));
        break;
      case FilterRule.LESS_THAN_OR_EQUALS:
        appendCondition(property, LessThanOrEqual(filter.value));
        break;
      case FilterRule.LIKE:
        appendCondition(property, ILike(`%${filter.value}%`));
        break;
      case FilterRule.NOT_LIKE:
        appendCondition(property, Not(ILike(`%${filter.value}%`)));
        break;
      case FilterRule.IN:
        appendCondition(property, In(filter.value.split(',')));
        break;
      case FilterRule.NOT_IN:
        appendCondition(property, Not(In(filter.value.split(','))));
        break;
      case FilterRule.OR_EQUALS:
        isOrConditionFlag = true;
        orConditionfilters.push(filter);
        valuePattern = [filter.value];
        break;
      case FilterRule.OR_LIKE:
        isOrConditionFlag = true;
        orConditionfilters.push(filter);
        const keywords = filter.value.split(' ');
        valuePattern = keywords.map((keyword) => ILike(`%${keyword}%`));
        break;
      case FilterRule.JSON:
        const VALID_OPERATORS = ['=', '!='];
        const INVALID_OPERATOR_ERROR = 'Invalid operator in filter value';
        const INVALID_JSON_FILTER_ERROR = 'Invalid JSON filter format';

        try {
          const filterValue = JSON.parse(filter.value);

          // Extract the JSON key, operator, and value from the parsed filter object
          const {
            property: jsonKey,
            rule: operator,
            value: jsonValue,
          } = filterValue;

          // Validate the operator
          if (!VALID_OPERATORS.includes(operator)) {
            throw new Error(`${INVALID_OPERATOR_ERROR}: ${operator}`);
          }
          const formattedJsonKey = jsonKey.trim();

          // Construct the JSON condition based on the operator
          let jsonCondition;
          switch (operator) {
            case '=':
              jsonCondition = JsonContains({ [formattedJsonKey]: jsonValue });
              break;
            case '!=':
              jsonCondition = Not(
                JsonContains({ [formattedJsonKey]: jsonValue })
              );
              break;
            default:
              throw new Error(`${INVALID_OPERATOR_ERROR}: ${operator}`);
          }
          appendCondition(property, jsonCondition);
        } catch (error) {
          throw new Error(
            `${INVALID_JSON_FILTER_ERROR}: ${filter.value}. ${error}`
          );
        }
        break;
    }
  });

  if (isOrConditionFlag && orConditionfilters.length) {
    orConditionfilters.forEach((filter) => {
      const propertyArray = filter.property.split(',');

      propertyArray.forEach((prop) => {
        let property = prop.trim();

        if (filter.tableAlias && filter.tableAlias.trim() !== '') {
          property = `${filter.tableAlias}.${prop.trim()}`;
        }
        valuePattern.forEach((value) => {
          const condition: Record<string, unknown> = {};
          appendCondition(property, value, condition);
          whereQuery.push(deepMerge({}, deepMerge(condition, queryConditions)));
        });
      });
    });
  }

  return (Array.isArray(whereQuery) && whereQuery.length > 0
    ? whereQuery
    : queryConditions) as FindOptionsWhere<T> | FindOptionsWhere<T>[];
}
