import { Brackets, ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { Filtering, FilterRule } from '../decorators/filtering.decorator';

/**
 * Applies filters to a TypeORM query builder
 * @param queryBuilder - The TypeORM SelectQueryBuilder instance
 * @param filters - Array of Filtering objects to apply
 * @param tableAlias - The table alias used in the query builder
 * @returns The modified query builder with filters applied
 *
 * @example
 * let qb = repository.createQueryBuilder('user');
 * qb = applyFiltersToQueryBuilder(qb, filters, 'user');
 * const [items, total] = await qb.getManyAndCount();
 */
export function applyFiltersToQueryBuilder<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  filters: Filtering[] | null | undefined,
  tableAlias: string
): SelectQueryBuilder<T> {
  if (!filters || filters.length === 0) return queryBuilder;

  let isOrConditionFlag = false;
  const orConditionfilters: Array<Filtering> = [];
  let isOrLike = false;
  let valuePattern: Array<string>;

  filters.forEach((filter: Filtering, index: number) => {
    let operation: string;
    let field = tableAlias + `.${filter.property}`;
    if (filter.tableAlias !== null && filter.tableAlias !== undefined) {
      field = filter.tableAlias + `.${filter.property}`;
    }
    const filterProperty = `${filter.property}${index}`;

    switch (filter.rule) {
      case FilterRule.IS_NULL:
        operation = `${field} IS NULL`;
        queryBuilder.andWhere(operation);
        break;
      case FilterRule.IS_NOT_NULL:
        operation = `${field} IS NOT NULL`;
        queryBuilder.andWhere(operation);
        break;
      case FilterRule.EQUALS:
        queryBuilder.andWhere(`${field} = :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.NOT_EQUALS:
        queryBuilder.andWhere(`${field} != :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.GREATER_THAN:
        queryBuilder.andWhere(`${field} > :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.GREATER_THAN_OR_EQUALS:
        queryBuilder.andWhere(`${field} >= :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.LESS_THAN:
        queryBuilder.andWhere(`${field} < :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.LESS_THAN_OR_EQUALS:
        queryBuilder.andWhere(`${field} <= :${filterProperty}`, {
          [filterProperty]: filter.value,
        });
        break;
      case FilterRule.LIKE:
        queryBuilder.andWhere(`${field} ILIKE :${filterProperty}`, {
          [filterProperty]: `%${filter.value}%`,
        });
        break;
      case FilterRule.NOT_LIKE:
        queryBuilder.andWhere(`${field} NOT ILIKE :${filterProperty}`, {
          [filterProperty]: `%${filter.value}%`,
        });
        break;
      case FilterRule.IN:
        queryBuilder.andWhere(`${field} IN (:...${filterProperty})`, {
          [filterProperty]: filter.value.split(','),
        });
        break;
      case FilterRule.NOT_IN:
        queryBuilder.andWhere(`${field} NOT IN (:...${filterProperty})`, {
          [filterProperty]: filter.value.split(','),
        });
        break;
      case FilterRule.OR_EQUALS:
        isOrConditionFlag = true;
        orConditionfilters.push(filter);
        valuePattern = [filter.value];
        break;
      case FilterRule.OR_LIKE:
        isOrConditionFlag = true;
        isOrLike = true;
        orConditionfilters.push(filter);
        const keywords = filter.value.split(' ');
        valuePattern = keywords.map((keyword) => `%${keyword}%`);
        break;
      case FilterRule.JSON:
        const VALID_OPERATORS = ['=', '!=', '>', '>=', '<', '<='];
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

          // Trim the JSON key to remove any extra spaces
          const formattedJsonKey = jsonKey.trim();

          // Construct the JSON condition based on the operator
          const jsonCondition = `${field.trim()} ->> '${formattedJsonKey}' ${operator} :${filterProperty}`;

          // Add the condition to the query builder
          queryBuilder.andWhere(jsonCondition, {
            [filterProperty]: jsonValue,
          });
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

      queryBuilder.andWhere(
        new Brackets((qb) => {
          propertyArray.forEach((property) => {
            const fieldName =
              filter.tableAlias !== null && filter.tableAlias !== undefined
                ? filter.tableAlias + `.${property}`
                : tableAlias + `.${property}`;
            valuePattern.forEach((pattern: string, index: number) => {
              const condition = isOrLike
                ? `${fieldName} LIKE :${fieldName.replace('.', '_')}${index}`
                : `${fieldName} = :${fieldName.replace('.', '_')}${index}`;
              qb.orWhere(condition, {
                [`${fieldName.replace('.', '_')}${index}`]: pattern,
              });
            });
          });
        })
      );
    });
  }

  return queryBuilder;
}
