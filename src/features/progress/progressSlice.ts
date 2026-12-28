import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { progressReset, stateImported } from '../persistence/actions';
import { runCompleted } from '../sandbox/sandboxSlice';

export interface QuestionStat {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  lastAt: number;
}

export interface TaskStat {
  attempts: number;
  solved: boolean;
  lastRunAt: number;
}

export interface QuizAttempt {
  id: string;
  scope: string;
  review: boolean;
  finishedAt: number;
  total: number;
  correct: number;
  /** Keys of the questions answered wrong. */
  wrong: string[];
}

export interface QuizFinishedPayload {
  attempt: QuizAttempt;
  answers: { key: string; correct: boolean }[];
}

export interface ProgressState {
  /** Article path → when it was marked read. */
  readArticles: Record<string, number>;
  questions: Record<string, QuestionStat>;
  tasks: Record<string, TaskStat>;
  drafts: Record<string, string>;
  attempts: QuizAttempt[];
}

const MAX_ATTEMPTS = 300;

export const quizFinished = createAction<QuizFinishedPayload>('progress/quizFinished');

const initialState: ProgressState = { readArticles: {}, questions: {}, tasks: {}, drafts: {}, attempts: [] };

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    articleReadToggled: (state, action: PayloadAction<{ path: string; at: number }>) => {
      const { path, at } = action.payload;
      if (state.readArticles[path]) delete state.readArticles[path];
      else state.readArticles[path] = at;
    },
    draftSaved: (state, action: PayloadAction<{ key: string; code: string }>) => {
      state.drafts[action.payload.key] = action.payload.code;
    },
    draftCleared: (state, action: PayloadAction<string>) => {
      delete state.drafts[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(quizFinished, (state, action) => {
        const { attempt, answers } = action.payload;
        for (const { key, correct } of answers) {
          const stat = (state.questions[key] ??= { attempts: 0, correct: 0, lastCorrect: false, lastAt: 0 });
          stat.attempts += 1;
          stat.correct += correct ? 1 : 0;
          stat.lastCorrect = correct;
          stat.lastAt = attempt.finishedAt;
        }
        state.attempts.unshift(attempt);
        state.attempts.length = Math.min(state.attempts.length, MAX_ATTEMPTS);
      })
      .addCase(runCompleted, (state, action) => {
        const { key, result, at } = action.payload;
        const stat = (state.tasks[key] ??= { attempts: 0, solved: false, lastRunAt: 0 });
        stat.attempts += 1;
        stat.solved ||= result.status === 'passed';
        stat.lastRunAt = at;
      })
      .addCase(stateImported, (state, action) => action.payload.progress ?? state)
      .addCase(progressReset, () => initialState);
  },
});

export const { articleReadToggled, draftSaved, draftCleared } = progressSlice.actions;
export const progressReducer = progressSlice.reducer;
