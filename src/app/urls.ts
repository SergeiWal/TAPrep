import type { ScopePath } from '../content/registry';

export const scopeUrl = (path: ScopePath) => (path ? `/t/${path}` : '/');
export const quizUrl = (path: ScopePath) => (path ? `/quiz/${path}` : '/quiz');
export const reviewQuizUrl = (path: ScopePath = '') => `${quizUrl(path)}?review=1`;
export const tasksUrl = (path: ScopePath) => (path ? `/tasks/${path}` : '/tasks');
export const taskUrl = (key: string) => `/task/${encodeURIComponent(key)}`;
