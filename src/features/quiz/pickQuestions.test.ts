import type { QuestionEntry } from '../../content/registry';
import { pickQuestions, sameAnswer } from './pickQuestions';

const entry = (key: string) => ({ key, path: 'x', def: {} }) as QuestionEntry;

describe('pickQuestions', () => {
  it('puts wrong, then new, then mastered questions first', () => {
    const pool = ['mastered', 'new', 'wrong'].map(entry);
    const stats = {
      mastered: { attempts: 1, correct: 1, lastCorrect: true, lastAt: 1 },
      wrong: { attempts: 1, correct: 0, lastCorrect: false, lastAt: 1 },
    };
    expect(pickQuestions(pool, 3, stats, true)).toEqual(['wrong', 'new', 'mastered']);
  });

  it('limits the count', () => {
    expect(pickQuestions(['a', 'b', 'c'].map(entry), 2, {}, false)).toHaveLength(2);
  });
});

describe('sameAnswer', () => {
  it('ignores order and rejects partial answers', () => {
    expect(sameAnswer(['b', 'a'], ['a', 'b'])).toBe(true);
    expect(sameAnswer(['a'], ['a', 'b'])).toBe(false);
  });
});
