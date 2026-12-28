import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { scopeUrl, taskUrl } from '../app/urls';
import { DifficultyPill } from '../components/DifficultyPill';
import { Markdown } from '../components/Markdown';
import { Pill } from '../components/Pill';
import { allArticles, loadArticleBody, resolveScope, tasksInScope } from '../content/registry';
import { articleReadToggled } from '../features/progress/progressSlice';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import { NotFound } from './NotFound';
import { ScopeActions } from './ScopeActions';
import styles from './pages.module.css';
import { TopicSidebar } from './TopicSidebar';

function useArticleBody(path: string) {
  const lang = useLang();
  const [body, setBody] = useState<{ path: string; lang: string; text: string | null } | null>(null);
  useEffect(() => {
    let active = true;
    loadArticleBody(path, lang).then((text) => {
      if (active) setBody({ path, lang, text });
    });
    return () => {
      active = false;
    };
  }, [path, lang]);
  return body?.path === path && body.lang === lang ? { loaded: true, text: body.text } : { loaded: false, text: null };
}

export function ArticlePage() {
  const t = useT();
  const l = useL();
  const dispatch = useAppDispatch();
  const { topicId = '', sectionId = '', articleId = '' } = useParams();
  const path = `${topicId}/${sectionId}/${articleId}`;
  const scope = resolveScope(path);
  const body = useArticleBody(path);
  const readAt = useAppSelector((state) => state.progress.readArticles[path]);
  const solvedTasks = useAppSelector((state) => state.progress.tasks);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  if (!scope?.article || !scope.topic || !scope.section) return <NotFound />;
  const { topic, section, article } = scope;
  const tasks = tasksInScope(path);
  const index = allArticles.findIndex((entry) => entry.path === path);
  const previous = allArticles[index - 1]?.topic.id === topic.id ? allArticles[index - 1] : undefined;
  const next = allArticles[index + 1]?.topic.id === topic.id ? allArticles[index + 1] : undefined;

  return (
    <div className={styles.withSidebar}>
      <TopicSidebar topic={topic} />
      <article>
        <div className={ui.breadcrumbs}>
          <Link to={scopeUrl(topic.id)}>{l(topic.title)}</Link>
          <span>/</span>
          <Link to={scopeUrl(`${topic.id}/${section.id}`)}>{l(section.title)}</Link>
        </div>
        <div className={styles.articleHeader}>
          <div>
            <h1 className={ui.pageTitle}>{l(article.title)}</h1>
            {article.summary && <p className={ui.lead}>{l(article.summary)}</p>}
          </div>
          <button
            type="button"
            className={`${ui.button} ${readAt ? '' : ui.primary}`}
            aria-pressed={Boolean(readAt)}
            onClick={() => dispatch(articleReadToggled({ path, at: Date.now() }))}
          >
            {readAt ? `✓ ${t('markedRead')}` : t('markRead')}
          </button>
        </div>
        <div className={styles.articleBody}>
          {!body.loaded ? (
            <p className={ui.muted}>{t('loading')}</p>
          ) : body.text ? (
            <Markdown>{body.text}</Markdown>
          ) : (
            <div className={ui.empty}>{t('bodyMissing')}</div>
          )}
        </div>
        {article.sources && article.sources.length > 0 && (
          <div className={styles.practiceBox}>
            <strong>{t('sources')}</strong>
            <ul className={styles.sources}>
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className={`${ui.card} ${styles.practiceBox}`}>
          <ScopeActions path={path} quizLabel="articleQuiz" tasksLabel="articleTasks" primary />
          {tasks.length > 0 && (
            <ul className={styles.list}>
              {tasks.map((task) => (
                <li key={task.key} className={styles.listItem}>
                  <Link to={taskUrl(task.key)}>{l(task.def.title)}</Link>
                  <span className={ui.actions}>
                    <DifficultyPill difficulty={task.def.difficulty} />
                    {solvedTasks[task.key]?.solved && <Pill tone="success">✓ {t('taskSolved')}</Pill>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav className={styles.pager}>
          {previous && (
            <Link to={scopeUrl(previous.path)} className={`${ui.card} ${styles.pagerLink}`}>
              <small className={ui.muted}>← {t('previous')}</small>
              {l(previous.article.title)}
            </Link>
          )}
          {next && (
            <Link to={scopeUrl(next.path)} className={`${ui.card} ${styles.pagerLink} ${styles.pagerNext}`}>
              <small className={ui.muted}>{t('next')} →</small>
              {l(next.article.title)}
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
