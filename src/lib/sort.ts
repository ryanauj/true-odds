/**
 * Sort strategy implementation
 * Applies stable multi-field sorting to scenarios
 */

import { Scenario } from '../types/models';
import { SortConfig, SortField } from '../types/filters';

/**
 * Compare two values for sorting
 */
function compareValues(a: number, b: number, direction: 'asc' | 'desc'): number {
  if (a < b) return direction === 'asc' ? -1 : 1;
  if (a > b) return direction === 'asc' ? 1 : -1;
  return 0;
}

/**
 * Get the value of a field from a scenario
 */
function getFieldValue(scenario: Scenario, field: SortField): number {
  return scenario[field];
}

/**
 * Sort scenarios based on sort configuration
 * Applies sorts in order, with stable sorting
 */
export function sortScenarios(scenarios: Scenario[], sortConfigs: SortConfig[]): Scenario[] {
  if (sortConfigs.length === 0) {
    return scenarios;
  }
  
  // Create a copy to avoid mutating the original
  const sorted = [...scenarios];
  
  sorted.sort((a, b) => {
    // Apply each sort config in order until we find a difference
    for (const config of sortConfigs) {
      const aValue = getFieldValue(a, config.field);
      const bValue = getFieldValue(b, config.field);
      const comparison = compareValues(aValue, bValue, config.direction);
      
      if (comparison !== 0) {
        return comparison;
      }
    }
    
    // All fields are equal - maintain stable sort
    return 0;
  });
  
  return sorted;
}
