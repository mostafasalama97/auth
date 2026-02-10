import { NavLink } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';

const tabs = [
  { path: '/app', labelKey: 'dashboard' as const },
  { path: '/app/profile', labelKey: 'profile' as const },
  { path: '/app/users', labelKey: 'users' as const },
  { path: '/app/analytics', labelKey: 'analytics' as const },
  { path: '/app/reports', labelKey: 'reports' as const },
  { path: '/app/settings', labelKey: 'settings' as const },
];

export default function Sidebar() {
  const { t } = useI18n();

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {tabs.map(({ path, labelKey }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            end={path === '/app'}
          >
            {t[labelKey]}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
