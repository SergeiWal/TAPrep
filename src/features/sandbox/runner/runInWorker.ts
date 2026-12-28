import { Observable, timeout } from 'rxjs';
import type { RunRequest, RunResult } from './core';

const WORKER_TIMEOUT_MS = 10_000;

/** Emits one result. Unsubscribing or timing out terminates the worker, which stops an endless loop. */
export const runInWorker = (request: RunRequest): Observable<RunResult> =>
  new Observable<RunResult>((subscriber) => {
    const worker = new Worker(new URL('./sandbox.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<RunResult>) => {
      subscriber.next(event.data);
      subscriber.complete();
    };
    worker.onerror = (event) => subscriber.error(new Error(event.message || 'Worker failed'));
    worker.postMessage(request);
    return () => worker.terminate();
  }).pipe(
    timeout({
      first: WORKER_TIMEOUT_MS,
      with: () => {
        throw new Error(`Execution stopped after ${WORKER_TIMEOUT_MS / 1000} s: endless loop or a promise that never settles?`);
      },
    }),
  );
