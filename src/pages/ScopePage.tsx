import { Link, useParams } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { ProgressBar } from '../components/ProgressBar';
import { Pill } from '../components/Pill';
import { StatsLine } from '../components/StatsLine';
import { resolveScope, questionsInScope } from '../content/registry';
import type { ArticleDef, SectionDef, TopicDef } from '../content/types';
import { selectScopeStats } from '../features/progress/selectors';
import { useL, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import { NotFound } from './NotFound';
import { ScopeActions } from './ScopeActions';
import styles from './pages.module.css';
import { TopicSidebar } from './TopicSidebar';

function ArticleRow({ path, article }: { path: string; article: ArticleDef }) {
  const l = useL();
  const isRead = useAppSelector((state) => Boolean(state.progress.readArticles[path]));
  const stats = useAppSelector((state) => selectScopeStats(state, path));
  const hasReminder = useAppSelector((state) => Boolean(state.reminders[path]));
  return (
    <li className={styles.articleItem}>
      <Link to={scopeUrl(path)}>
        <span className={styles.check}>{isRead ? '✓' : ''}</span>
        {l(article.title)}
      </Link>
      <span className={styles.articleMeta}>
        {hasReminder && <Pill tone="danger">!</Pill>}
        {stats.questions > 0 && <Pill tone={stats.mastered === stats.questions ? 'success' : 'neutral'}>{stats.mastered}/{stats.questions}</Pill>}
      </span>
    </li>
  );
}

function SectionBlock({ topic, section, asLink }: { topic: TopicDef; section: SectionDef; asLink: boolean }) {
  const l = useL();
  const path = `${topic.id}/${section.id}`;
  const stats = useAppSelector((state) => selectScopeStats(state, path));
  return (
    <section className={`${ui.card} ${styles.sectionBlock}`}>
      <div className={styles.sectionHead}>
        <h2>{asLink ? <Link to={scopeUrl(path)}>{l(section.title)}</Link> : l(section.title)}</h2>
        <ScopeActions path={path} quizLabel="sectionQuiz" tasksLabel="sectionTasks" small />
      </div>
      {section.summary && <p className={ui.muted}>{l(section.summary)}</p>}
      <ProgressBar percent={stats.percent} />
      <ul className={styles.articleList} style={{ marginTop: 12 }}>
        {section.articles.map((article) => (
          <ArticleRow key={article.id} path={`${path}/${article.id}`} article={article} />
        ))}
      </ul>
    </section>
  );
}

export function ScopePage() {
  const t = useT();
  const l = useL();
  const { topicId = '', sectionId } = useParams();
  const path = sectionId ? `${topicId}/${sectionId}` : topicId;
  const scope = resolveScope(path);
  const stats = useAppSelector((state) => selectScopeStats(state, path));
  if (!scope?.topic) return <NotFound />;
  const { topic, section } = scope;

  return (
    <div className={styles.withSidebar}>
      <TopicSidebar topic={topic} />
      <div>
        <div className={ui.breadcrumbs}>
          <Link to="/">{t('navTopics')}</Link>
          {section && (
            <>
              <span>/</span>
              <Link to={scopeUrl(topic.id)}>{l(topic.title)}</Link>
            </>
          )}
        </div>
        <h1 className={ui.pageTitle}>{l(section?.title ?? topic.title)}</h1>
        <p className={ui.lead}>{l(section?.summary ?? topic.summary)}</p>
        <div className={`${ui.card} ${styles.heroStat}`} style={{ marginBottom: 24 }}>
          <div className={styles.row}>
            <StatsLine stats={stats} />
            <strong>{stats.percent}%</strong>
          </div>
          <ProgressBar percent={stats.percent} />
          <ScopeActions
            path={path}
            quizLabel={section ? 'sectionQuiz' : 'topicQuiz'}
            tasksLabel={section ? 'sectionTasks' : 'topicTasks'}
            primary
          />
        </div>
        {section ? (
          <SectionBlock topic={topic} section={section} asLink={false} />
        ) : topic.sections.length === 0 && questionsInScope(topic.id).length === 0 ? (
          <div className={ui.empty}>{t('noContentYet')}</div>
        ) : (
          topic.sections.map((item) => <SectionBlock key={item.id} topic={topic} section={item} asLink />)
        )}
      </div>
    </div>
  );
}
