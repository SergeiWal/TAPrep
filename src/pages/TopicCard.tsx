import { Link } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { ProgressBar } from '../components/ProgressBar';
import { StatsLine } from '../components/StatsLine';
import { TopicBadge } from '../components/TopicBadge';
import type { TopicDef } from '../content/types';
import { selectScopeStats } from '../features/progress/selectors';
import { useL } from '../i18n/useT';
import ui from '../components/ui.module.css';
import styles from './pages.module.css';

export function TopicCard({ topic }: { topic: TopicDef }) {
  const l = useL();
  const stats = useAppSelector((state) => selectScopeStats(state, topic.id));
  return (
    <Link to={scopeUrl(topic.id)} className={`${ui.card} ${styles.topicCard}`}>
      <div className={styles.topicHead}>
        <TopicBadge topic={topic} />
        <h2 className={styles.topicTitle}>{l(topic.title)}</h2>
      </div>
      <p className={styles.topicSummary}>{l(topic.summary)}</p>
      <div className={styles.cardFooter}>
        <div className={styles.row}>
          <StatsLine stats={stats} />
          <strong>{stats.percent}%</strong>
        </div>
        <ProgressBar percent={stats.percent} />
      </div>
    </Link>
  );
}
