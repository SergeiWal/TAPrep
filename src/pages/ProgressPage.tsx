import { useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router';
import { useAppDispatch, useAppSelector, useAppStore } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { ProgressBar } from '../components/ProgressBar';
import { Pill } from '../components/Pill';
import { TopicBadge } from '../components/TopicBadge';
import { topics } from '../content/registry';
import { scopeTitleParts } from '../content/scopeTitle';
import type { TopicDef } from '../content/types';
import { progressReset, stateImported, type PersistedState } from '../features/persistence/actions';
import { selectPersisted } from '../features/persistence/persistEpic';
import { selectScopeStats } from '../features/progress/selectors';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import styles from './pages.module.css';

const share = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);

function TopicRow({ topic }: { topic: TopicDef }) {
  const l = useL();
  const stats = useAppSelector((state) => selectScopeStats(state, topic.id));
  return (
    <tr>
      <td>
        <Link to={scopeUrl(topic.id)} className={styles.topicHead}>
          <TopicBadge topic={topic} />
          {l(topic.title)}
        </Link>
      </td>
      <td className={styles.barCell}>
        <ProgressBar percent={share(stats.read, stats.articles)} />
        <small className={ui.muted}>{stats.read}/{stats.articles}</small>
      </td>
      <td className={styles.barCell}>
        <ProgressBar percent={share(stats.mastered, stats.questions)} />
        <small className={ui.muted}>{stats.mastered}/{stats.questions}</small>
      </td>
      <td className={styles.barCell}>
        <ProgressBar percent={share(stats.solved, stats.tasks)} />
        <small className={ui.muted}>{stats.solved}/{stats.tasks}</small>
      </td>
      <td><strong>{stats.percent}%</strong></td>
    </tr>
  );
}

const isPersistedState = (value: unknown): value is PersistedState =>
  typeof value === 'object' && value !== null && ('progress' in value || 'reminders' in value || 'settings' in value);

export function ProgressPage() {
  const t = useT();
  const lang = useLang();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const attempts = useAppSelector((state) => state.progress.attempts);
  const fileInput = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState(false);
  const dateFormat = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' });

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(selectPersisted(store.getState()), null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ta-prep-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const importProgress = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isPersistedState(parsed)) throw new Error('Not a progress export');
      dispatch(stateImported(parsed));
      setImportError(false);
    } catch {
      setImportError(true);
    }
  };
  const reset = () => {
    if (window.confirm(t('progressResetConfirm'))) dispatch(progressReset());
  };

  return (
    <>
      <h1 className={ui.pageTitle}>{t('progressTitle')}</h1>
      <h2 className={styles.sectionTitle}>{t('progressByTopic')}</h2>
      <div className={ui.card} style={{ overflowX: 'auto' }}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th />
              <th>{t('read')}</th>
              <th>{t('mastered')}</th>
              <th>{t('solved')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {topics.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
          </tbody>
        </table>
      </div>
      <h2 className={styles.sectionTitle}>{t('progressHistory')}</h2>
      <div className={ui.card}>
        {attempts.length === 0 ? (
          <p className={ui.muted} style={{ margin: 0 }}>{t('progressNoHistory')}</p>
        ) : (
          <ul className={styles.list}>
            {attempts.slice(0, 50).map((attempt) => {
              const percent = share(attempt.correct, attempt.total);
              return (
                <li key={attempt.id} className={styles.listItem}>
                  <span className={styles.listTitle}>
                    <Link to={scopeUrl(attempt.scope)}>
                      {attempt.scope ? scopeTitleParts(attempt.scope, lang).join(' › ') : t('allTopics')}
                    </Link>
                    <small>
                      {dateFormat.format(attempt.finishedAt)}
                      {attempt.review && ` · ${t('progressReview')}`}
                    </small>
                  </span>
                  <Pill tone={percent >= 80 ? 'success' : percent >= 50 ? 'warning' : 'danger'}>
                    {attempt.correct}/{attempt.total} · {percent}%
                  </Pill>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className={ui.actions} style={{ marginTop: 24 }}>
        <button type="button" className={ui.button} onClick={exportProgress}>{t('progressExport')}</button>
        <button type="button" className={ui.button} onClick={() => fileInput.current?.click()}>{t('progressImport')}</button>
        <button type="button" className={`${ui.button} ${ui.danger}`} onClick={reset}>{t('progressReset')}</button>
        <input ref={fileInput} type="file" accept="application/json" hidden onChange={importProgress} />
      </div>
      {importError && <p style={{ color: 'var(--danger)' }}>{t('progressImportFailed')}</p>}
    </>
  );
}
