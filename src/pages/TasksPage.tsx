import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { scopeUrl, taskUrl } from '../app/urls';
import { DifficultyPill } from '../components/DifficultyPill';
import { Pill } from '../components/Pill';
import { resolveScope, tasksInScope } from '../content/registry';
import { scopeTitleParts } from '../content/scopeTitle';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import { NotFound } from './NotFound';
import styles from './pages.module.css';

export function TasksPage() {
  const t = useT();
  const l = useL();
  const lang = useLang();
  const scope = useParams()['*'] ?? '';
  const progress = useAppSelector((state) => state.progress.tasks);
  const reminders = useAppSelector((state) => state.reminders);
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  if (!resolveScope(scope)) return <NotFound />;

  const tasks = tasksInScope(scope).filter((task) => !onlyUnsolved || !progress[task.key]?.solved);
  const groups = Map.groupBy(tasks, (task) => task.path);
  const title = scope === '' ? t('allTopics') : scopeTitleParts(scope, lang).join(' › ');

  return (
    <>
      {scope && (
        <div className={ui.breadcrumbs}>
          <Link to={scopeUrl(scope)}>{title}</Link>
        </div>
      )}
      <h1 className={ui.pageTitle}>{t('tasksTitle')}: {title}</h1>
      <label className={ui.actions} style={{ margin: '12px 0 20px' }}>
        <input type="checkbox" checked={onlyUnsolved} onChange={(event) => setOnlyUnsolved(event.target.checked)} />
        {t('tasksOnlyUnsolved')}
      </label>
      {tasks.length === 0 ? (
        <div className={ui.empty}>{t('tasksEmpty')}</div>
      ) : (
        [...groups].map(([path, items]) => (
          <section key={path} className={`${ui.card} ${styles.sectionBlock}`}>
            <div className={styles.sectionHead}>
              <h3><Link to={scopeUrl(path)}>{scopeTitleParts(path, lang).join(' › ')}</Link></h3>
            </div>
            <ul className={styles.list}>
              {items.map((task) => (
                <li key={task.key} className={styles.listItem}>
                  <Link to={taskUrl(task.key)}>{l(task.def.title)}</Link>
                  <span className={ui.actions}>
                    <DifficultyPill difficulty={task.def.difficulty} />
                    {progress[task.key]?.solved ? (
                      <Pill tone="success">✓ {t('taskSolved')}</Pill>
                    ) : reminders[path]?.tasks.includes(task.key) ? (
                      <Pill tone="danger">✗</Pill>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
