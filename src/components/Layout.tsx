import { NavLink, Link, Outlet } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import type { Lang } from '../content/types';
import { selectReminders } from '../features/progress/selectors';
import { langChanged, themeToggled } from '../features/settings/settingsSlice';
import { useT } from '../i18n/useT';
import styles from './Layout.module.css';

const langs: Lang[] = ['ru', 'en'];

const navClass = ({ isActive }: { isActive: boolean }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`;

export function Layout() {
  const t = useT();
  const dispatch = useAppDispatch();
  const { lang, theme } = useAppSelector((state) => state.settings);
  const reminders = useAppSelector(selectReminders).length;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo}>
            <span className={styles.logoMark}>TA</span> Prep
          </Link>
          <nav className={styles.nav}>
            <NavLink to="/" end className={navClass}>{t('navTopics')}</NavLink>
            <NavLink to="/practice" className={navClass}>{t('navPractice')}</NavLink>
            <NavLink to="/progress" className={navClass}>{t('navProgress')}</NavLink>
            <NavLink to="/reminders" className={navClass}>
              {t('navReminders')}
              {reminders > 0 && <span className={styles.counter}>{reminders}</span>}
            </NavLink>
          </nav>
          <div className={styles.controls}>
            <div className={styles.langSwitch} role="group" aria-label={t('language')}>
              {langs.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`${styles.langButton} ${item === lang ? styles.langButtonActive : ''}`}
                  aria-pressed={item === lang}
                  onClick={() => dispatch(langChanged(item))}
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => dispatch(themeToggled())}
              title={theme === 'dark' ? t('themeLight') : t('themeDark')}
              aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
