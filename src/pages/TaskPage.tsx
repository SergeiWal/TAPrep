import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { scopeUrl, tasksUrl } from '../app/urls';
import { CodeEditor } from '../components/CodeEditor';
import { DifficultyPill } from '../components/DifficultyPill';
import { Markdown } from '../components/Markdown';
import { Pill } from '../components/Pill';
import { getTask } from '../content/registry';
import { scopeTitleParts } from '../content/scopeTitle';
import { draftCleared, draftSaved } from '../features/progress/progressSlice';
import type { RunResult } from '../features/sandbox/runner/core';
import { runCancelled, runRequested } from '../features/sandbox/sandboxSlice';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import { NotFound } from './NotFound';
import styles from './Task.module.css';

const DRAFT_DEBOUNCE_MS = 400;

function RunResultView({ result }: { result: RunResult }) {
  const t = useT();
  const passed = result.tests.filter((test) => test.passed).length;
  return (
    <div className={styles.results}>
      <div className={`${styles.status} ${result.status === 'passed' ? styles.statusPassed : styles.statusFailed}`}>
        {result.status === 'passed'
          ? t('taskPassed')
          : result.status === 'failed'
            ? t('taskFailed', { passed, total: result.tests.length })
            : t('taskError')}
      </div>
      {result.error && <pre className={styles.console}>{result.error}</pre>}
      {result.tests.length > 0 && (
        <ul className={styles.testList}>
          {result.tests.map((test) => (
            <li key={test.name} className={styles.test}>
              <span className={test.passed ? styles.testPassed : styles.testFailed}>{test.passed ? '✓' : '✗'}</span>
              <span>{test.name}</span>
              {test.error && <span className={styles.testError}>{test.error}</span>}
            </li>
          ))}
        </ul>
      )}
      {result.logs.length > 0 && (
        <>
          <strong>{t('taskConsole')}</strong>
          <pre className={styles.console}>
            {result.logs.map((line, index) => (
              <div key={index} className={line.level === 'warn' ? styles.logWarn : line.level === 'error' ? styles.logError : ''}>
                {line.text}
              </div>
            ))}
          </pre>
        </>
      )}
    </div>
  );
}

export function TaskPage() {
  const key = decodeURIComponent(useParams().taskKey ?? '');
  return <TaskView key={key} taskKey={key} />;
}

function TaskView({ taskKey: key }: { taskKey: string }) {
  const t = useT();
  const l = useL();
  const lang = useLang();
  const dispatch = useAppDispatch();
  const task = getTask(key);
  const draft = useAppSelector((state) => state.progress.drafts[key]);
  const run = useAppSelector((state) => state.sandbox[key]);
  const solved = useAppSelector((state) => state.progress.tasks[key]?.solved);
  const [code, setCode] = useState(() => draft ?? task?.def.starter ?? '');
  const [showSolution, setShowSolution] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  if (!task) return <NotFound />;
  const { def } = task;

  const onChange = (value: string) => {
    setCode(value);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => dispatch(draftSaved({ key, code: value })), DRAFT_DEBOUNCE_MS);
  };
  const reset = () => {
    if (!window.confirm(t('taskResetConfirm'))) return;
    clearTimeout(saveTimer.current);
    setCode(def.starter);
    dispatch(draftCleared(key));
  };

  return (
    <>
      <div className={ui.breadcrumbs}>
        <Link to={scopeUrl(task.path)}>{scopeTitleParts(task.path, lang).join(' › ')}</Link>
        <span>/</span>
        <Link to={tasksUrl(task.path)}>{t('tasksTitle')}</Link>
      </div>
      <div className={styles.layout}>
        <section className={styles.panel}>
          <div>
            <h1 className={ui.pageTitle}>{l(def.title)}</h1>
            <div className={ui.actions}>
              <DifficultyPill difficulty={def.difficulty} />
              <Pill>{def.language === 'text' ? def.syntax ?? 'text' : def.language}</Pill>
              {solved && <Pill tone="success">✓ {t('taskSolved')}</Pill>}
            </div>
          </div>
          <div className={ui.card}>
            <Markdown>{l(def.description)}</Markdown>
          </div>
          {def.hints?.map((hint, index) => (
            <details key={index} className={styles.hint}>
              <summary>{t('taskHint', { index: index + 1 })}</summary>
              <Markdown>{l(hint)}</Markdown>
            </details>
          ))}
          <div>
            <button type="button" className={`${ui.button} ${ui.small}`} onClick={() => setShowSolution((value) => !value)}>
              {showSolution ? t('taskHideSolution') : t('taskShowSolution')}
            </button>
            {showSolution && (
              <div style={{ marginTop: 8 }}>
                <CodeEditor value={def.solution} language={def.language} readOnly minHeight="120px" />
              </div>
            )}
          </div>
        </section>
        <section className={styles.panel}>
          <CodeEditor value={code} language={def.language} onChange={onChange} minHeight="340px" />
          <div className={styles.toolbar}>
            <div className={ui.actions}>
              {run?.running ? (
                <button type="button" className={`${ui.button} ${ui.danger}`} onClick={() => dispatch(runCancelled(key))}>
                  {t('taskStop')}
                </button>
              ) : (
                <button type="button" className={`${ui.button} ${ui.primary}`} onClick={() => dispatch(runRequested({ key, code }))}>
                  ▶ {t('taskRun')}
                </button>
              )}
              <button type="button" className={ui.button} onClick={reset}>{t('taskReset')}</button>
            </div>
            {run?.running && <span className={ui.muted}>{t('taskRunning')}</span>}
          </div>
          <div className={ui.card}>
            {run?.result ? <RunResultView result={run.result} /> : <p className={ui.muted} style={{ margin: 0 }}>{t('taskNoRun')}</p>}
          </div>
        </section>
      </div>
    </>
  );
}
