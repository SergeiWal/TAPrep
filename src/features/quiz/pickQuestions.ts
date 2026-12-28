import type { QuestionEntry } from '../../content/registry';
import type { QuestionStat } from '../progress/progressSlice';

export const shuffle = <T>(items: readonly T[], random: () => number = Math.random): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** Never answered or last answered wrong comes first; random within each group. */
export function pickQuestions(
  pool: readonly QuestionEntry[],
  count: number,
  stats: Record<string, QuestionStat>,
  weakFirst: boolean,
  random: () => number = Math.random,
): string[] {
  const shuffled = shuffle(pool, random);
  const ordered = weakFirst
    ? [
        ...shuffled.filter((entry) => stats[entry.key]?.lastCorrect === false),
        ...shuffled.filter((entry) => !stats[entry.key]),
        ...shuffled.filter((entry) => stats[entry.key]?.lastCorrect === true),
      ]
    : shuffled;
  return ordered.slice(0, count).map((entry) => entry.key);
}

export const sameAnswer = (selected: readonly string[], correct: readonly string[]) =>
  selected.length === correct.length && selected.every((id) => correct.includes(id));
