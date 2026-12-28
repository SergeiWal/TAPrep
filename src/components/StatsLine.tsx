import type { ScopeStats } from '../features/progress/selectors';
import { useT } from '../i18n/useT';
import { Pill } from './Pill';
import styles from './ui.module.css';

export function StatsLine({ stats }: { stats: ScopeStats }) {
  const t = useT();
  return (
    <div className={styles.actions}>
      {stats.articles > 0 && <Pill>{t('read')}: {stats.read}/{stats.articles}</Pill>}
      {stats.questions > 0 && <Pill>{t('mastered')}: {stats.mastered}/{stats.questions}</Pill>}
      {stats.tasks > 0 && <Pill>{t('solved')}: {stats.solved}/{stats.tasks}</Pill>}
    </div>
  );
}
