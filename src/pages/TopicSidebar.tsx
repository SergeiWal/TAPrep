import { Link, NavLink } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { scopeUrl } from '../app/urls';
import { TopicBadge } from '../components/TopicBadge';
import type { TopicDef } from '../content/types';
import { useL } from '../i18n/useT';
import styles from './pages.module.css';

export function TopicSidebar({ topic }: { topic: TopicDef }) {
  const l = useL();
  const readArticles = useAppSelector((state) => state.progress.readArticles);
  return (
    <aside className={styles.sidebar}>
      <Link to={scopeUrl(topic.id)} className={styles.sidebarTopic}>
        <TopicBadge topic={topic} />
        {l(topic.title)}
      </Link>
      {topic.sections.map((section) => (
        <div key={section.id}>
          <div className={styles.sidebarSection}>
            <Link to={scopeUrl(`${topic.id}/${section.id}`)}>{l(section.title)}</Link>
          </div>
          {section.articles.map((article) => {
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
      ))}
    </aside>
  );
}
