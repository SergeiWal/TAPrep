import type { Action } from '@reduxjs/toolkit';
import { debounceTime, distinctUntilChanged, ignoreElements, map, tap } from 'rxjs';
import type { Epic } from 'redux-observable';
import type { EpicDependencies } from '../../app/rootEpic';
import type { RootState } from '../../app/store';
import type { PersistedState } from './actions';

export const selectPersisted = (state: RootState): PersistedState => ({
  settings: state.settings,
  progress: state.progress,
  reminders: state.reminders,
  quiz: state.quiz,
});

const sameSlices = (a: PersistedState, b: PersistedState) =>
  a.settings === b.settings && a.progress === b.progress && a.reminders === b.reminders && a.quiz === b.quiz;

export const persistEpic: Epic<Action, Action, RootState, EpicDependencies> = (_action$, state$, { storage }) =>
  state$.pipe(
    map(selectPersisted),
    distinctUntilChanged(sameSlices),
    debounceTime(400),
    tap((state) => storage.save(state)),
    ignoreElements(),
  );
