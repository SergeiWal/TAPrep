import { Link } from 'react-router';
import { useT } from '../i18n/useT';
import ui from '../components/ui.module.css';

export function NotFound() {
  const t = useT();
  return (
    <div className={ui.empty}>
      <p>{t('notFound')}</p>
      <Link to="/">{t('backHome')}</Link>
    </div>
  );
}
