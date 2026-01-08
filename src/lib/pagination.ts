/**
 * Pagination utilities
 */

import { Scenario } from '../types/models';
import { PaginationConfig } from '../types/filters';

/**
 * Apply pagination to scenarios
 * Returns a slice of scenarios for the requested page
 */
export function paginateScenarios(
  scenarios: Scenario[],
  pagination: PaginationConfig
): { items: Scenario[]; total: number } {
  const { page, page_size } = pagination;
  
  // Calculate start and end indices
  const startIndex = (page - 1) * page_size;
  const endIndex = startIndex + page_size;
  
  // Slice the array
  const items = scenarios.slice(startIndex, endIndex);
  
  return {
    items,
    total: scenarios.length
  };
}
