import { runCompleted } from '../sandbox/sandboxSlice';
import { quizFinished } from './progressSlice';
import { remindersReducer } from './remindersSlice';

const finished = (answers: { key: string; correct: boolean }[], at = 1) =>
  quizFinished({
    attempt: { id: 'a', scope: '', review: false, finishedAt: at, total: answers.length, correct: 0, wrong: [] },
    answers,
  });

describe('remindersReducer', () => {
  it('adds a reminder for the article that owns a wrong answer', () => {
    const state = remindersReducer({}, finished([{ key: 'js/scope/closures:loop', correct: false }]));
    expect(state['js/scope/closures']).toMatchObject({ questions: ['js/scope/closures:loop'], tasks: [] });
  });

  it('removes the reminder once every failed question is answered right', () => {
    let state = remindersReducer({}, finished([{ key: 'js/s/a:q1', correct: false }, { key: 'js/s/a:q2', correct: false }]));
    state = remindersReducer(state, finished([{ key: 'js/s/a:q1', correct: true }], 2));
    expect(state['js/s/a'].questions).toEqual(['js/s/a:q2']);
    state = remindersReducer(state, finished([{ key: 'js/s/a:q2', correct: true }], 3));
    expect(state).toEqual({});
  });

  it('tracks failed tasks until they pass', () => {
    const failed = runCompleted({ key: 'js/s:task', at: 1, result: { status: 'failed', tests: [], logs: [] } });
    const passed = runCompleted({ key: 'js/s:task', at: 2, result: { status: 'passed', tests: [], logs: [] } });
    const state = remindersReducer({}, failed);
    expect(state['js/s'].tasks).toEqual(['js/s:task']);
    expect(remindersReducer(state, passed)).toEqual({});
  });
});
