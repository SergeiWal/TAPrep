import { of } from 'rxjs';
import { createStore } from '../../app/store';
import { allQuestions } from '../../content/registry';
import type { PersistedState } from '../persistence/actions';
import { answerSubmitted, finishQuiz, quizStarted } from './quizSlice';

const memoryStorage = () => {
  let saved: PersistedState | undefined;
  return { load: () => saved, save: (state: PersistedState) => (saved = state) };
};

describe('finishQuizEpic', () => {
  it('grades the session into progress and reminders', () => {
    const store = createStore({ runInWorker: () => of(), storage: memoryStorage(), now: () => 100 });
    const [first, second] = allQuestions;
    const wrongOption = second.def.options.find((option) => !second.def.correct.includes(option.id))!.id;

    store.dispatch(quizStarted({ scope: '', review: false, questionKeys: [first.key, second.key] }));
    store.dispatch(answerSubmitted({ key: first.key, selected: first.def.correct }));
    store.dispatch(answerSubmitted({ key: second.key, selected: [wrongOption] }));
    store.dispatch(finishQuiz());

    const state = store.getState();
    expect(state.quiz.session?.finished).toBe(true);
    expect(state.progress.attempts[0]).toMatchObject({ total: 2, correct: 1, wrong: [second.key], finishedAt: 100 });
    expect(state.progress.questions[first.key]).toMatchObject({ attempts: 1, lastCorrect: true });
    expect(state.reminders[second.path].questions).toEqual([second.key]);
  });
});
