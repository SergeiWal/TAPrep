import { combineReducers, configureStore, type Action } from '@reduxjs/toolkit';
import { createEpicMiddleware } from 'redux-observable';
import { progressReducer } from '../features/progress/progressSlice';
import { remindersReducer } from '../features/progress/remindersSlice';
import { quizReducer } from '../features/quiz/quizSlice';
import { sandboxReducer } from '../features/sandbox/sandboxSlice';
import { settingsReducer } from '../features/settings/settingsSlice';
import { rootEpic, type EpicDependencies } from './rootEpic';

const rootReducer = combineReducers({
  settings: settingsReducer,
  progress: progressReducer,
  reminders: remindersReducer,
  quiz: quizReducer,
  sandbox: sandboxReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createStore(dependencies: EpicDependencies) {
  const epicMiddleware = createEpicMiddleware<Action, Action, RootState, EpicDependencies>({ dependencies });
  const persisted = dependencies.storage.load();
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: persisted as Partial<RootState> | undefined,
    middleware: (getDefault) => getDefault().concat(epicMiddleware),
  });
  epicMiddleware.run(rootEpic);
  return store;
}

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
