import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { Markdown } from '../components/Markdown';
import { Pill } from '../components/Pill';
import { getArticle, getQuestion, isInScope, ownerPathOf, questionsInScope, resolveScope, type QuestionEntry } from '../content/registry';
import { scopeTitleParts } from '../content/scopeTitle';
import { selectReviewQuestionKeys } from '../features/progress/selectors';
import { pickQuestions, sameAnswer, shuffle } from '../features/quiz/pickQuestions';
import { answerSubmitted, finishQuiz, nextQuestion, quizClosed, quizStarted, type QuizSession } from '../features/quiz/quizSlice';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import { NotFound } from './NotFound';
import styles from './Quiz.module.css';

const COUNT_OPTIONS = [5, 10, 15, 20, 30, 50];

function useScopeTitle(scope: string) {
  const t = useT();
  const lang = useLang();
  return scope === '' ? t('allTopics') : scopeTitleParts(scope, lang).join(' › ');
}

function QuizSetup({ scope, review }: { scope: string; review: boolean }) {
  const t = useT();
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) => state.progress.questions);
  const reviewKeys = useAppSelector(selectReviewQuestionKeys);
  const pool = useMemo(
    () =>
      review
        ? reviewKeys.flatMap((key): QuestionEntry[] => {
            const entry = getQuestion(key);
            return entry && isInScope(entry.path, scope) ? [entry] : [];
          })
        : questionsInScope(scope),
    [review, reviewKeys, scope],
  );
  const isArticle = Boolean(resolveScope(scope)?.article);
  const [count, setCount] = useState(() => (isArticle || review ? pool.length : Math.min(10, pool.length)));
  const [weakFirst, setWeakFirst] = useState(true);
  const title = useScopeTitle(scope);

  if (pool.length === 0) {
    return <div className={ui.empty}>{t('quizNoQuestions')}</div>;
  }
  const counts = [...new Set([...COUNT_OPTIONS.filter((value) => value < pool.length), pool.length])];
  const start = () =>
    dispatch(
      quizStarted({
        scope,
        review,
        questionKeys: review ? shuffle(pool.map((entry) => entry.key)) : pickQuestions(pool, count, stats, weakFirst),
      }),
    );

  return (
    <div className={`${ui.card} ${styles.wrap}`}>
      <div>
        <h1 className={ui.pageTitle}>{review ? t('quizReviewTitle') : `${t('quizSetupTitle')}: ${title}`}</h1>
        <p className={ui.muted}>{review ? t('quizReviewText') : t('quizQuestionsAvailable', { count: pool.length })}</p>
      </div>
      {!review && (
        <>
          <label className={styles.field}>
            {t('quizCount')}
            <select value={Math.min(count, pool.length)} onChange={(event) => setCount(Number(event.target.value))}>
              {counts.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className={styles.field}>
            <input type="checkbox" checked={weakFirst} onChange={(event) => setWeakFirst(event.target.checked)} />
            {t('quizWeakFirst')}
          </label>
        </>
      )}
      <div className={ui.actions}>
        <button type="button" className={`${ui.button} ${ui.primary}`} onClick={start}>{t('quizStart')}</button>
      </div>
    </div>
  );
}

function QuizQuestion({ session }: { session: QuizSession }) {
  const t = useT();
  const l = useL();
  const dispatch = useAppDispatch();
  const key = session.questionKeys[session.index];
  const entry = getQuestion(key);
  const submitted = session.answers[key];
  const [selected, setSelected] = useState<string[]>([]);
  if (!entry) return null;
  const { def } = entry;
  const isLast = session.index === session.questionKeys.length - 1;
  const isCorrect = submitted ? sameAnswer(submitted, def.correct) : false;
  const ownerArticle = getArticle(entry.path);

  const toggle = (id: string) => {
    if (submitted) return;
    setSelected((current) =>
      def.kind === 'single' ? [id] : current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };
  const optionClass = (id: string) => {
    if (!submitted) return selected.includes(id) ? styles.optionSelected : '';
    if (def.correct.includes(id)) return styles.optionCorrect;
    return submitted.includes(id) ? styles.optionWrong : '';
  };
  const advance = () => {
    setSelected([]);
    dispatch(isLast ? finishQuiz() : nextQuestion());
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.top}>
        <span className={ui.muted}>{t('quizQuestionOf', { index: session.index + 1, total: session.questionKeys.length })}</span>
        <button type="button" className={`${ui.button} ${ui.small}`} onClick={() => dispatch(quizClosed())}>{t('quizAbort')}</button>
      </div>
      <div className={ui.card}>
        <Markdown className={styles.prompt}>{l(def.prompt)}</Markdown>
        <p className={ui.muted} style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>
          {def.kind === 'single' ? t('quizSingle') : t('quizMultiple')}
        </p>
        <ul className={styles.options}>
          {session.optionOrder[key].map((optionId) => {
            const option = def.options.find((item) => item.id === optionId)!;
            const isSelected = (submitted ?? selected).includes(optionId);
            return (
              <li key={optionId}>
                <button
                  type="button"
                  className={`${styles.option} ${optionClass(optionId)}`}
                  onClick={() => toggle(optionId)}
                  disabled={Boolean(submitted)}
                  aria-pressed={isSelected}
                >
                  <span className={`${styles.marker} ${def.kind === 'multiple' ? styles.markerSquare : ''}`}>{isSelected ? '✓' : ''}</span>
                  <Markdown className={styles.optionText}>{l(option.text)}</Markdown>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {submitted && (
        <div className={`${styles.feedback} ${isCorrect ? styles.feedbackCorrect : styles.feedbackWrong}`}>
          <strong className={styles.feedbackTitle}>{isCorrect ? t('quizCorrect') : t('quizWrong')}</strong>
          <Markdown>{l(def.explanation)}</Markdown>
          {!isCorrect && ownerArticle && (
            <p style={{ margin: '8px 0 0' }}>
              <Link to={scopeUrl(ownerArticle.path)}>{t('quizStudyArticle')}: {l(ownerArticle.article.title)}</Link>
            </p>
          )}
        </div>
      )}
      <div className={ui.actions}>
        {submitted ? (
          <button type="button" className={`${ui.button} ${ui.primary}`} onClick={advance}>
            {isLast ? t('quizFinish') : t('quizNext')}
          </button>
        ) : (
          <button
            type="button"
            className={`${ui.button} ${ui.primary}`}
            disabled={selected.length === 0}
            onClick={() => dispatch(answerSubmitted({ key, selected }))}
          >
            {t('quizAnswer')}
          </button>
        )}
      </div>
    </div>
  );
}

function QuizResult({ session }: { session: QuizSession }) {
  const t = useT();
  const lang = useLang();
  const dispatch = useAppDispatch();
  const attempt = useAppSelector((state) => state.progress.attempts.find((item) => item.id === session.id));
  const scopeTitle = useScopeTitle(session.scope);
  if (!attempt) return null;
  const wrongOwners = [...new Set(attempt.wrong.map(ownerPathOf))];
  const percent = attempt.total ? Math.round((attempt.correct / attempt.total) * 100) : 0;

  return (
    <div className={`${ui.card} ${styles.wrap}`}>
      <div>
        <span className={ui.muted}>{t('quizResult')}</span>
        <div className={styles.score}>{percent}%</div>
        <p>{t('quizScore', { correct: attempt.correct, total: attempt.total })}</p>
      </div>
      {wrongOwners.length === 0 ? (
        <p>{t('quizAllCorrect')}</p>
      ) : (
        <div>
          <strong>{t('quizToStudy')}</strong>
          <p className={ui.muted}>{t('quizRemindersAdded')}</p>
          <ul>
            {wrongOwners.map((path) => (
              <li key={path}>
                <Link to={scopeUrl(path)}>{scopeTitleParts(path, lang).join(' › ')}</Link>{' '}
                <Pill tone="danger">{attempt.wrong.filter((key) => ownerPathOf(key) === path).length}</Pill>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className={ui.actions}>
        {attempt.wrong.length > 0 && (
          <button
            type="button"
            className={`${ui.button} ${ui.primary}`}
            onClick={() => dispatch(quizStarted({ scope: session.scope, review: true, questionKeys: shuffle(attempt.wrong) }))}
          >
            {t('quizRetryWrong')}
          </button>
        )}
        <button type="button" className={ui.button} onClick={() => dispatch(quizClosed())}>{t('quizAgain')}</button>
        <Link to={scopeUrl(session.scope)} className={ui.button}>{scopeTitle}</Link>
      </div>
    </div>
  );
}

export function QuizPage() {
  const scope = useParams()['*'] ?? '';
  const [search] = useSearchParams();
  const review = search.get('review') === '1';
  const session = useAppSelector((state) => state.quiz.session);
  if (!resolveScope(scope)) return <NotFound />;

  const active = session && session.scope === scope ? session : null;
  if (!active) return <QuizSetup key={`${scope}:${review}`} scope={scope} review={review} />;
  if (active.finished) return <QuizResult session={active} />;
  return <QuizQuestion key={`${active.id}:${active.index}`} session={active} />;
}

