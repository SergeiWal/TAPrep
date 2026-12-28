import type { Difficulty } from '../content/types';
import { useT } from '../i18n/useT';
import { Pill } from './Pill';

const tone = { 1: 'success', 2: 'warning', 3: 'danger' } as const;

export function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  const t = useT();
  return <Pill tone={tone[difficulty]}>{t(`difficulty${difficulty}`)}</Pill>;
}
