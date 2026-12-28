import { createAction } from '@reduxjs/toolkit';
import type { ProgressState } from '../progress/progressSlice';
import type { RemindersState } from '../progress/remindersSlice';
import type { QuizState } from '../quiz/quizSlice';
import type { SettingsState } from '../settings/settingsSlice';

export interface PersistedState {
  settings?: SettingsState;
  progress?: ProgressState;
  reminders?: RemindersState;
  /** The open test, so a reload does not lose it. */
  quiz?: QuizState;
}

/** Replaces the persisted slices, from a file the user imported. */
export const stateImported = createAction<PersistedState>('persistence/stateImported');
export const progressReset = createAction('persistence/progressReset');
