import { Link } from 'react-router';
import { quizUrl, tasksUrl } from '../app/urls';
import { questionsInScope, tasksInScope, type ScopePath } from '../content/registry';
import type { UiKey } from '../i18n/ui';
import { useT } from '../i18n/useT';
import ui from '../components/ui.module.css';

interface Props {
  path: ScopePath;
  quizLabel: UiKey;
  tasksLabel: UiKey;
  primary?: boolean;
  small?: boolean;
}

/** Links to the test and the task list of a scope; each is shown only when the scope has items. */
export function ScopeActions({ path, quizLabel, tasksLabel, primary = false, small = false }: Props) {
  const t = useT();
  const questionCount = questionsInScope(path).length;
  const taskCount = tasksInScope(path).length;
  const size = small ? ui.small : '';
  return (
    <div className={ui.actions}>
      {questionCount > 0 && (
        <Link to={quizUrl(path)} className={`${ui.button} ${size} ${primary ? ui.primary : ''}`}>
          {t(quizLabel)} · {questionCount}
        </Link>
      )}
      {taskCount > 0 && (
        <Link to={tasksUrl(path)} className={`${ui.button} ${size}`}>
          {t(tasksLabel)} · {taskCount}
        </Link>
      )}
    </div>
  );
}
