/**
 * Worker message protocol
 */

import { Slate, Analysis } from './models';
import { ViewConfig } from './filters';

export interface AnalyzeViewSlateRequest {
  type: 'ANALYZE_VIEW_SLATE';
  slate_hash: string;
  slate: Slate;
  view: ViewConfig;
}

export interface AnalyzeViewSlateResponse {
  type: 'ANALYZE_VIEW_RESULT';
  slate_hash: string;
  from_cache: boolean;
  analysis: Analysis;
}

export type WorkerRequest = AnalyzeViewSlateRequest;
export type WorkerResponse = AnalyzeViewSlateResponse;
