import type { Action } from '@reduxjs/toolkit';
import { combineEpics, type Epic } from 'redux-observable';
import type { Observable } from 'rxjs';
import { persistEpic } from '../features/persistence/persistEpic';
import type { Storage } from '../features/persistence/storage';
import { finishQuizEpic } from '../features/quiz/quizEpics';
import type { RunRequest, RunResult } from '../features/sandbox/runner/core';
import { runTaskEpic } from '../features/sandbox/sandboxEpics';
import type { RootState } from './store';

export interface EpicDependencies {
  runInWorker: (request: RunRequest) => Observable<RunResult>;
  storage: Storage;
  now: () => number;
}

export const rootEpic: Epic<Action, Action, RootState, EpicDependencies> = combineEpics(
  finishQuizEpic,
  runTaskEpic,
  persistEpic,
);
