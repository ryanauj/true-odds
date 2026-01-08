/**
 * True Odds Analysis Worker
 * Runs heavy computation client-side
 * Implements caching, filtering, sorting, and pagination
 */

import { Analysis } from '../types/models';
import { WorkerRequest, WorkerResponse } from '../types/worker';
import { analyzeSlate, computeSummary, computeBetDiagnostics } from '../lib/analysis';
import { filterScenarios } from '../lib/filter';
import { sortScenarios } from '../lib/sort';
import { paginateScenarios } from '../lib/pagination';

/**
 * Cache for heavy analysis results
 * Key: slate_hash
 * Value: All scenarios computed for that slate
 */
const analysisCache = new Map<string, ReturnType<typeof analyzeSlate>>();

/**
 * Main worker message handler
 */
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  
  if (request.type === 'ANALYZE_VIEW_SLATE') {
    const response = handleAnalyzeViewSlate(request);
    self.postMessage(response);
  }
};

/**
 * Handle ANALYZE_VIEW_SLATE request
 */
function handleAnalyzeViewSlate(request: WorkerRequest): WorkerResponse {
  const { slate_hash, slate, view } = request;
  
  // Check cache for heavy analysis
  let allScenarios = analysisCache.get(slate_hash);
  let fromCache = false;
  
  if (!allScenarios) {
    // Cache miss - perform heavy analysis
    allScenarios = analyzeSlate(slate);
    analysisCache.set(slate_hash, allScenarios);
    fromCache = false;
  } else {
    fromCache = true;
  }
  
  // Apply view transformations (filter, sort, paginate)
  // These are lightweight and never trigger cache recomputation
  let viewScenarios = allScenarios;
  
  // 1. Filter
  if (view.filter) {
    viewScenarios = filterScenarios(viewScenarios, view.filter);
  }
  
  // 2. Sort
  if (view.sort.length > 0) {
    viewScenarios = sortScenarios(viewScenarios, view.sort);
  }
  
  // 3. Paginate
  const { items, total } = paginateScenarios(viewScenarios, view.pagination);
  
  // 4. Compute summary and diagnostics from ALL scenarios (not filtered)
  const summary = computeSummary(allScenarios, slate);
  const betDiagnostics = computeBetDiagnostics(allScenarios, slate);
  
  const analysis: Analysis = {
    summary,
    bets: betDiagnostics,
    scenarios: {
      total_scenarios: total,
      returned_count: items.length,
      page: view.pagination.page,
      page_size: view.pagination.page_size,
      items
    }
  };
  
  return {
    type: 'ANALYZE_VIEW_RESULT',
    slate_hash,
    from_cache: fromCache,
    analysis
  };
}

export {};
