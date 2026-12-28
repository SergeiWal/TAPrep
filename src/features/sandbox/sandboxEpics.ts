import type { Action } from '@reduxjs/toolkit';
import { catchError, filter, groupBy, map, mergeMap, of, switchMap, takeUntil } from 'rxjs';
import type { Epic } from 'redux-observable';
import { getTask } from '../../content/registry';
import type { EpicDependencies } from '../../app/rootEpic';
import type { RootState } from '../../app/store';
import { runCancelled, runCompleted, runRequested } from './sandboxSlice';

/** One run per task at a time: a new run of the same task replaces the previous one. */
export const runTaskEpic: Epic<Action, Action, RootState, EpicDependencies> = (action$, _state$, { runInWorker, now }) =>
  action$.pipe(
    filter(runRequested.match),
    groupBy((action) => action.payload.key),
    mergeMap((runs$) =>
      runs$.pipe(
        switchMap(({ payload: { key, code } }) => {
          const task = getTask(key);
          if (!task) {
            return of(runCompleted({ key, at: now(), result: { status: 'error', tests: [], logs: [], error: `Unknown task ${key}` } }));
          }
          return runInWorker({ language: task.def.language, code, tests: task.def.tests }).pipe(
            map((result) => runCompleted({ key, result, at: now() })),
            catchError((error: unknown) =>
              of(
                runCompleted({
                  key,
                  at: now(),
                  result: { status: 'error', tests: [], logs: [], error: error instanceof Error ? error.message : String(error) },
                }),
              ),
            ),
            takeUntil(action$.pipe(filter(runCancelled.match), filter((action) => action.payload === key))),
          );
        }),
      ),
    ),
  );
