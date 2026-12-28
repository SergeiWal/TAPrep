import styles from './ui.module.css';

export function ProgressBar({ percent, label }: { percent: number; label?: string }) {
  return (
    <div className={styles.progressTrack} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={styles.progressFill} style={{ width: `${percent}%` }} />
    </div>
  );
}
