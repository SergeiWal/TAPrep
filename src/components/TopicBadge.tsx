import type { CSSProperties } from 'react';
import type { TopicDef } from '../content/types';
import styles from './ui.module.css';

export function TopicBadge({ topic }: { topic: TopicDef }) {
  return (
    <span className={styles.topicBadge} style={{ '--hue': topic.hue } as CSSProperties} aria-hidden>
      {topic.badge}
    </span>
  );
}
