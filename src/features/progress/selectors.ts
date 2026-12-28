import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { articlesInScope, questionsInScope, tasksInScope, type ScopePath } from '../../content/registry';

export interface ScopeStats {
  articles: number;
  read: number;
  questions: number;
  mastered: number;
  tasks: number;
  solved: number;
  /** 0–100: the mean of the read, mastered and solved shares that apply to the scope. */
  percent: number;
}

const selectProgress = (state: RootState) => state.progress;

export const selectScopeStats = createSelector(
  [selectProgress, (_state: RootState, scope: ScopePath) => scope],
  (progress, scope): ScopeStats => {
    const articles = articlesInScope(scope);
    const questions = questionsInScope(scope);
    const tasks = tasksInScope(scope);
    const read = articles.filter((entry) => progress.readArticles[entry.path]).length;
    const mastered = questions.filter((entry) => progress.questions[entry.key]?.lastCorrect).length;
    const solved = tasks.filter((entry) => progress.tasks[entry.key]?.solved).length;
    const shares = [
      [read, articles.length],
      [mastered, questions.length],
      [solved, tasks.length],
    ].filter(([, total]) => total > 0);
    const percent = shares.length ? Math.round((shares.reduce((sum, [done, total]) => sum + done / total, 0) / shares.length) * 100) : 0;
    return { articles: articles.length, read, questions: questions.length, mastered, tasks: tasks.length, solved, percent };
  },
);

export const selectReminders = createSelector([(state: RootState) => state.reminders], (reminders) =>
  Object.values(reminders).sort((a, b) => b.updatedAt - a.updatedAt),
);

export const selectReviewQuestionKeys = createSelector([selectReminders], (reminders) =>
  reminders.flatMap((reminder) => reminder.questions),
);
