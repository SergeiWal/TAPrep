import { Link } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { quizUrl, reviewQuizUrl, tasksUrl } from '../app/urls';
import { ProgressBar } from '../components/ProgressBar';
import { StatsLine } from '../components/StatsLine';
import { topics } from '../content/registry';
import { selectReviewQuestionKeys, selectScopeStats } from '../features/progress/selectors';
import { useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import styles from './pages.module.css';
import { TopicCard } from './TopicCard';

export function HomePage() {
  const t = useT();
  const stats = useAppSelector((state) => selectScopeStats(state, ''));
  const review = useAppSelector(selectReviewQuestionKeys).length;

  return (
    <>
      <section className={styles.hero}>
        <div>
          <h1 className={styles.heroTitle}>{t('heroTitle')}</h1>
          <p className={ui.lead}>{t('heroText')}</p>
          <div className={ui.actions}>
            <Link to={quizUrl('')} className={`${ui.button} ${ui.primary}`}>{t('globalQuiz')}</Link>
            <Link to={tasksUrl('')} className={ui.button}>{t('allTasks')}</Link>
            {review > 0 && <Link to={reviewQuizUrl()} className={`${ui.button} ${ui.danger}`}>{t('reviewMistakes')} · {review}</Link>}
          </div>
        </div>
        <div className={`${ui.card} ${styles.heroStat}`}>
          <span className={ui.muted}>{t('overallProgress')}</span>
          <span className={styles.bigNumber}>{stats.percent}%</span>
          <ProgressBar percent={stats.percent} label={t('overallProgress')} />
          <StatsLine stats={stats} />
        </div>
      </section>
      <div className={styles.grid}>
        {topics.map((topic) => <TopicCard key={topic.id} topic={topic} />)}
      </div>
    </>
  );
}
