/**
 * Filter expression types for scenario filtering
 * Implements Specification Pattern
 */

export type ComparisonOperator = '=' | '!=' | '>' | '>=' | '<' | '<=';
export type SemanticOperator = 'IN' | 'NOT_IN';
export type LogicalOperator = 'AND' | 'OR' | 'NOT';

export type NumericField = 'net_profit' | 'gross_payout' | 'probability';
export type SemanticField = 'includes_outcome' | 'includes_any_outcome' | 'includes_bet' | 'includes_any_bet';

export interface NumericCondition {
  field: NumericField;
  op: ComparisonOperator;
  value: number;
}

export interface SemanticCondition {
  field: SemanticField;
  op: SemanticOperator;
  value: string | string[];
}

export type FilterCondition = NumericCondition | SemanticCondition;

export interface FilterExpression {
  op: LogicalOperator;
  conditions: (FilterCondition | FilterExpression)[];
}

/**
 * Sort configuration
 */

export type SortField = 'net_profit' | 'gross_payout' | 'probability';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

/**
 * Pagination configuration
 */

export interface PaginationConfig {
  page: number;
  page_size: number;
}

/**
 * View configuration combining filter, sort, and pagination
 */

export interface ViewConfig {
  filter: FilterExpression | null;
  sort: SortConfig[];
  pagination: PaginationConfig;
}
