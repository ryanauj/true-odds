/**
 * Worker hook for communicating with the analysis worker
 */

import { useEffect, useRef, useCallback } from 'react';
import { Slate } from '../types/models';
import { ViewConfig } from '../types/filters';
import { WorkerRequest, WorkerResponse } from '../types/worker';
import { generateSlateHash } from '../lib/utils';

export function useAnalysisWorker() {
  const workerRef = useRef<Worker | null>(null);
  const callbacksRef = useRef<Map<string, (response: WorkerResponse) => void>>(new Map());

  useEffect(() => {
    // Create worker
    workerRef.current = new Worker(
      new URL('../worker/analysis.worker.ts', import.meta.url),
      { type: 'module' }
    );

    // Handle messages from worker
    workerRef.current.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data;
      const callback = callbacksRef.current.get(response.slate_hash);
      if (callback) {
        callback(response);
        callbacksRef.current.delete(response.slate_hash);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const analyzeSlate = useCallback((
    slate: Slate,
    view: ViewConfig,
    callback: (response: WorkerResponse) => void
  ) => {
    if (!workerRef.current) return;

    const slateHash = generateSlateHash(slate);
    callbacksRef.current.set(slateHash, callback);

    const request: WorkerRequest = {
      type: 'ANALYZE_VIEW_SLATE',
      slate_hash: slateHash,
      slate,
      view
    };

    workerRef.current.postMessage(request);
  }, []);

  return { analyzeSlate };
}
