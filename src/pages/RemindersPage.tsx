import { Link } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { reviewQuizUrl, scopeUrl, taskUrl } from '../app/urls';
import { Pill } from '../components/Pill';
import { getTask } from '../content/registry';
import { scopeTitleParts } from '../content/scopeTitle';
import { reminderDismissed } from '../features/progress/remindersSlice';
import { selectReminders, selectReviewQuestionKeys } from '../features/progress/selectors';
import { useL, useLang, useT } from '../i18n/useT';
import ui from '../components/ui.module.css';
import styles from './pages.module.css';

export function RemindersPage() {
  const t = useT();
  const l = useL();
  const lang = useLang();
  const dispatch = useAppDispatch();
  const reminders = useAppSelector(selectReminders);
  const reviewCount = useAppSelector(selectReviewQuestionKeys).length;
  const dateFormat = new Intl.DateTimeFormat(lang, { dateStyle: 'medium' });

  return (
    <>
      <h1 className={ui.pageTitle}>{t('remindersTitle')}</h1>
      <p className={ui.lead}>{t('remindersText')}</p>
      {reminders.length === 0 ? (
        <div className={ui.empty}>{t('remindersEmpty')}</div>
      ) : (
        <>
          {reviewCount > 0 && (
            <div className={ui.actions} style={{ marginBottom: 20 }}>
              <Link to={reviewQuizUrl()} className={`${ui.button} ${ui.primary}`}>{t('remindersReviewAll')} · {reviewCount}</Link>
            </div>
          )}
          <ul className={styles.list}>
            {reminders.map((reminder) => (
              <li key={reminder.path} className={`${ui.card} ${styles.listItem}`}>
                <span className={styles.listTitle}>
                  <Link to={scopeUrl(reminder.path)}>{scopeTitleParts(reminder.path, lang).join(' › ')}</Link>
                  <small>{t('since', { date: dateFormat.format(reminder.createdAt) })}</small>
                  <span className={ui.actions} style={{ marginTop: 6 }}>
                    {reminder.questions.length > 0 && <Pill tone="danger">{t('remindersQuestions', { count: reminder.questions.length })}</Pill>}
                    {reminder.tasks.map((key) => {
                      const task = getTask(key);
                      return task ? (
                        <Link key={key} to={taskUrl(key)}><Pill tone="warning">{l(task.def.title)}</Pill></Link>
                      ) : null;
                    })}
                  </span>
                </span>
                <span className={ui.actions}>
                  <Link to={scopeUrl(reminder.path)} className={`${ui.button} ${ui.small}`}>{t('remindersRead')}</Link>
                  {reminder.questions.length > 0 && (
                    <Link to={reviewQuizUrl(reminder.path)} className={`${ui.button} ${ui.small}`}>{t('remindersRetest')}</Link>
                  )}
                  <button type="button" className={`${ui.button} ${ui.small}`} onClick={() => dispatch(reminderDismissed(reminder.path))}>
                    {t('remindersDismiss')}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
