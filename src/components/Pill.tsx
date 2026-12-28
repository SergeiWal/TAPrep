import type { ReactNode } from 'react';
import styles from './ui.module.css';

const tones = { neutral: '', success: styles.pillSuccess, warning: styles.pillWarning, danger: styles.pillDanger };

export function Pill({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`${styles.pill} ${tones[tone]}`}>{children}</span>;
}
