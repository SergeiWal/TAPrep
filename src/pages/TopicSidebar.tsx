import { useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { TopicBadge } from '../components/TopicBadge';
import type { TopicDef } from '../content/types';
import { useL, useT } from '../i18n/useT';
import styles from './pages.module.css';

export function TopicSidebar({ topic }: { topic: TopicDef }) {
  const t = useT();
  const l = useL();
  const { pathname } = useLocation();
  const { sectionId: activeSectionId } = useParams();
  const readArticles = useAppSelector((state) => state.progress.readArticles);
  // The mobile menu stays open only on the page where it was opened, so following one of its links closes it.
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null);
  const menuOpen = menuOpenAt === pathname;
  const [sectionToggles, setSectionToggles] = useState<Record<string, boolean>>({});
  const isSectionOpen = (id: string) => sectionToggles[id] ?? id === activeSectionId;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHead}>
        <Link to={scopeUrl(topic.id)} className={styles.sidebarTopic}>
          <TopicBadge topic={topic} />
          {l(topic.title)}
        </Link>
        <button
          type="button"
          className={styles.sidebarMenuToggle}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpenAt(menuOpen ? null : pathname)}
        >
          {t('topicContents')}
          <span className={`${styles.chevron} ${menuOpen ? styles.chevronOpen : ''}`}>›</span>
        </button>
      </div>
      <nav className={`${styles.sidebarNav} ${menuOpen ? styles.sidebarNavOpen : ''}`}>
        {topic.sections.map((section) => {
          const open = isSectionOpen(section.id);
          return (
            <div key={section.id}>
              <div className={styles.sidebarSection}>
                <button
                  type="button"
                  className={styles.sidebarSectionToggle}
                  aria-expanded={open}
                  aria-label={l(section.title)}
                  onClick={() => setSectionToggles((toggles) => ({ ...toggles, [section.id]: !open }))}
                >
                  <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}>›</span>
                </button>
                <Link to={scopeUrl(`${topic.id}/${section.id}`)}>{l(section.title)}</Link>
              </div>
              {open &&
                section.articles.map((article) => {
                  const path = `${topic.id}/${section.id}/${article.id}`;
                  return (
                    <NavLink
                      key={article.id}
                      to={scopeUrl(path)}
                      className={({ isActive }) => `${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`}
                    >
                      <span className={styles.check}>{readArticles[path] ? '✓' : ''}</span>
                      {l(article.title)}
                    </NavLink>
                  );
                })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
