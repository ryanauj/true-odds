/**
 * Filter evaluator implementing Specification Pattern
 * Evaluates filter expressions against scenarios
 */

import { Scenario } from '../types/models';
import {
  FilterExpression,
  FilterCondition,
  NumericCondition,
  SemanticCondition,
  ComparisonOperator
} from '../types/filters';

/**
 * Check if a condition is a numeric condition
 */
function isNumericCondition(condition: FilterCondition): condition is NumericCondition {
  return ['net_profit', 'gross_payout', 'probability'].includes(condition.field);
}

/**
 * Check if a condition is a semantic condition
 */
function isSemanticCondition(condition: FilterCondition): condition is SemanticCondition {
  return ['includes_outcome', 'includes_any_outcome', 'includes_bet', 'includes_any_bet'].includes(condition.field);
}

/**
 * Check if a condition/expression is a FilterExpression
 */
function isFilterExpression(item: FilterCondition | FilterExpression): item is FilterExpression {
  return 'op' in item && ['AND', 'OR', 'NOT'].includes(item.op);
}

/**
 * Evaluate a numeric comparison
 */
function evaluateNumericComparison(value: number, op: ComparisonOperator, target: number): boolean {
  switch (op) {
    case '=': return value === target;
    case '!=': return value !== target;
    case '>': return value > target;
    case '>=': return value >= target;
    case '<': return value < target;
    case '<=': return value <= target;
    default: return false;
  }
}

/**
 * Evaluate a semantic condition
 */
function evaluateSemanticCondition(scenario: Scenario, condition: SemanticCondition): boolean {
  const values = Array.isArray(condition.value) ? condition.value : [condition.value];
  
  switch (condition.field) {
    case 'includes_outcome': {
      // Check if scenario includes specific outcome(s)
      const scenarioOutcomes = Object.values(scenario.market_outcomes);
      if (condition.op === 'IN') {
        return values.every(v => scenarioOutcomes.includes(v));
      } else { // NOT_IN
        return values.every(v => !scenarioOutcomes.includes(v));
      }
    }
    case 'includes_any_outcome': {
      // Check if scenario includes any of the specified outcomes
      const scenarioOutcomes = Object.values(scenario.market_outcomes);
      if (condition.op === 'IN') {
        return values.some(v => scenarioOutcomes.includes(v));
      } else { // NOT_IN
        return !values.some(v => scenarioOutcomes.includes(v));
      }
    }
    case 'includes_bet': {
      // Check if scenario wins specific bet(s)
      if (condition.op === 'IN') {
        return values.every(v => scenario.winning_bet_ids.includes(v));
      } else { // NOT_IN
        return values.every(v => !scenario.winning_bet_ids.includes(v));
      }
    }
    case 'includes_any_bet': {
      // Check if scenario wins any of the specified bets
      if (condition.op === 'IN') {
        return values.some(v => scenario.winning_bet_ids.includes(v));
      } else { // NOT_IN
        return !values.some(v => scenario.winning_bet_ids.includes(v));
      }
    }
    default:
      return false;
  }
}

/**
 * Evaluate a single condition against a scenario
 */
function evaluateCondition(scenario: Scenario, condition: FilterCondition): boolean {
  if (isNumericCondition(condition)) {
    const value = scenario[condition.field];
    return evaluateNumericComparison(value, condition.op, condition.value);
  } else if (isSemanticCondition(condition)) {
    return evaluateSemanticCondition(scenario, condition);
  }
  return false;
}

/**
 * Evaluate a filter expression against a scenario
 */
export function evaluateFilter(scenario: Scenario, filter: FilterExpression | null): boolean {
  if (!filter) {
    return true;
  }
  
  const results = filter.conditions.map(item => {
    if (isFilterExpression(item)) {
      return evaluateFilter(scenario, item);
    } else {
      return evaluateCondition(scenario, item);
    }
  });
  
  switch (filter.op) {
    case 'AND':
      return results.every(r => r);
    case 'OR':
      return results.some(r => r);
    case 'NOT':
      // NOT should negate all conditions
      return !results.some(r => r);
    default:
      return false;
  }
}

/**
 * Filter scenarios based on filter expression
 */
export function filterScenarios(scenarios: Scenario[], filter: FilterExpression | null): Scenario[] {
  if (!filter) {
    return scenarios;
  }
  
  return scenarios.filter(scenario => evaluateFilter(scenario, filter));
}
