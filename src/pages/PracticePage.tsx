import { Link } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { quizUrl, reviewQuizUrl, tasksUrl } from '../app/urls';
import { ProgressBar } from '../components/ProgressBar';
import { TopicBadge } from '../components/TopicBadge';
import { questionsInScope, tasksInScope, topics } from '../content/registry';
import { selectReviewQuestionKeys, selectScopeStats } from '../features/progress/selectors';
import type { TopicDef } from '../content/types';
import { useL, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import styles from './pages.module.css';

function TopicPracticeRow({ topic }: { topic: TopicDef }) {
  const t = useT();
  const l = useL();
  const stats = useAppSelector((state) => selectScopeStats(state, topic.id));
  const questionCount = questionsInScope(topic.id).length;
  const taskCount = tasksInScope(topic.id).length;
  return (
    <tr>
      <td>
        <span className={styles.topicHead}>
          <TopicBadge topic={topic} />
          {l(topic.title)}
        </span>
      </td>
      <td className={styles.barCell}><ProgressBar percent={stats.percent} /></td>
      <td>
        <div className={ui.actions}>
          <Link to={quizUrl(topic.id)} className={`${ui.button} ${ui.small}`}>
            {t('topicQuiz')} · {questionCount}
          </Link>
          <Link to={tasksUrl(topic.id)} className={`${ui.button} ${ui.small}`}>
            {t('topicTasks')} · {taskCount}
          </Link>
        </div>
      </td>
    </tr>
  );
}

export function PracticePage() {
  const t = useT();
  const review = useAppSelector(selectReviewQuestionKeys).length;
  return (
    <>
      <h1 className={ui.pageTitle}>{t('navPractice')}</h1>
      <p className={ui.lead}>{t('heroText')}</p>
      <div className={ui.actions}>
        <Link to={quizUrl('')} className={`${ui.button} ${ui.primary}`}>{t('globalQuiz')} · {questionsInScope('').length}</Link>
        <Link to={tasksUrl('')} className={ui.button}>{t('allTasks')} · {tasksInScope('').length}</Link>
        {review > 0 && <Link to={reviewQuizUrl()} className={`${ui.button} ${ui.danger}`}>{t('reviewMistakes')} · {review}</Link>}
      </div>
      <h2 className={styles.sectionTitle}>{t('navTopics')}</h2>
      <div className={ui.card}>
        <table className={`${styles.table} ${styles.practiceTable}`}>
          <tbody>
            {topics.map((topic) => <TopicPracticeRow key={topic.id} topic={topic} />)}
          </tbody>
        </table>
      </div>
    </>
  );
}
