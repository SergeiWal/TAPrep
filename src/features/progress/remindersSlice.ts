import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ownerPathOf } from '../../content/registry';
import { progressReset, stateImported } from '../persistence/actions';
import { runCompleted } from '../sandbox/sandboxSlice';
import { quizFinished } from './progressSlice';

/** Something to study again: the article (or section/topic) that owns a failed question or task. */
export interface Reminder {
  path: string;
  createdAt: number;
  updatedAt: number;
  /** Failed question keys not yet answered right since. */
  questions: string[];
  /** Failed task keys not yet solved since. */
  tasks: string[];
}

export type RemindersState = Record<string, Reminder>;

const add = (state: RemindersState, key: string, kind: 'questions' | 'tasks', at: number) => {
  const path = ownerPathOf(key);
  const reminder = (state[path] ??= { path, createdAt: at, updatedAt: at, questions: [], tasks: [] });
  if (!reminder[kind].includes(key)) reminder[kind].push(key);
  reminder.updatedAt = at;
};

const resolve = (state: RemindersState, key: string, kind: 'questions' | 'tasks') => {
  const path = ownerPathOf(key);
  const reminder = state[path];
  if (!reminder) return;
  reminder[kind] = reminder[kind].filter((item) => item !== key);
  if (reminder.questions.length === 0 && reminder.tasks.length === 0) delete state[path];
};

const remindersSlice = createSlice({
  name: 'reminders',
  initialState: {} as RemindersState,
  reducers: {
    reminderDismissed: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(quizFinished, (state, action) => {
        const at = action.payload.attempt.finishedAt;
        for (const { key, correct } of action.payload.answers) {
          if (correct) resolve(state, key, 'questions');
          else add(state, key, 'questions', at);
        }
      })
      .addCase(runCompleted, (state, action) => {
        const { key, result, at } = action.payload;
        if (result.status === 'passed') resolve(state, key, 'tasks');
        else add(state, key, 'tasks', at);
      })
      .addCase(stateImported, (state, action) => action.payload.reminders ?? state)
      .addCase(progressReset, () => ({}));
  },
});

export const { reminderDismissed } = remindersSlice.actions;
export const remindersReducer = remindersSlice.reducer;
