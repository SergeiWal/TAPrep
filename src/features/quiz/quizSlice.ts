import { createAction, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { getQuestion } from '../../content/registry';
import { quizFinished } from '../progress/progressSlice';
import { shuffle } from './pickQuestions';

export interface QuizSession {
  id: string;
  scope: string;
  review: boolean;
  questionKeys: string[];
  /** Option ids per question in the order they are shown. */
  optionOrder: Record<string, string[]>;
  index: number;
  answers: Record<string, string[]>;
  finished: boolean;
}

export interface QuizState {
  session: QuizSession | null;
}

export const finishQuiz = createAction('quiz/finish');

const quizSlice = createSlice({
  name: 'quiz',
  initialState: { session: null } as QuizState,
  reducers: {
    quizStarted: {
      reducer: (state, action: PayloadAction<QuizSession>) => {
        state.session = action.payload;
      },
      prepare: (params: { scope: string; review: boolean; questionKeys: string[] }) => ({
        payload: {
          ...params,
          id: nanoid(),
          index: 0,
          answers: {},
          finished: false,
          optionOrder: Object.fromEntries(
            params.questionKeys.map((key) => [key, shuffle(getQuestion(key)?.def.options.map((o) => o.id) ?? [])]),
          ),
        },
      }),
    },
    answerSubmitted: (state, action: PayloadAction<{ key: string; selected: string[] }>) => {
      if (state.session && !state.session.answers[action.payload.key]) {
        state.session.answers[action.payload.key] = action.payload.selected;
      }
    },
    nextQuestion: (state) => {
      if (state.session && state.session.index < state.session.questionKeys.length - 1) state.session.index += 1;
    },
    quizClosed: (state) => {
      state.session = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(quizFinished, (state, action) => {
      if (state.session?.id === action.payload.attempt.id) state.session.finished = true;
    });
  },
});

export const { quizStarted, answerSubmitted, nextQuestion, quizClosed } = quizSlice.actions;
export const quizReducer = quizSlice.reducer;
