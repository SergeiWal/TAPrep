import type { Action } from '@reduxjs/toolkit';
import { filter, map, withLatestFrom } from 'rxjs';
import type { Epic } from 'redux-observable';
import { getQuestion } from '../../content/registry';
import { quizFinished } from '../progress/progressSlice';
import type { RootState } from '../../app/store';
import type { EpicDependencies } from '../../app/rootEpic';
import { sameAnswer } from './pickQuestions';
import { finishQuiz, type QuizSession } from './quizSlice';

/** Grades the open session; progress and reminders reduce the resulting `quizFinished`. */
export const finishQuizEpic: Epic<Action, Action, RootState, EpicDependencies> = (action$, state$, { now }) =>
  action$.pipe(
    filter(finishQuiz.match),
    withLatestFrom(state$),
    map(([, state]) => state.quiz.session),
    filter((session): session is QuizSession => session !== null && !session.finished),
    map((session) => {
      const answers = session.questionKeys
        .filter((key) => session.answers[key])
        .map((key) => ({
          key,
          correct: sameAnswer(session.answers[key], getQuestion(key)?.def.correct ?? []),
        }));
      return quizFinished({
        attempt: {
          id: session.id,
          scope: session.scope,
          review: session.review,
          finishedAt: now(),
          total: answers.length,
          correct: answers.filter((answer) => answer.correct).length,
          wrong: answers.filter((answer) => !answer.correct).map((answer) => answer.key),
        },
        answers,
      });
    }),
  );
