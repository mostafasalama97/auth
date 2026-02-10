import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../context/I18nContext';
import type { Locale } from '../../i18n/translations';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Header() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { locale, setLocale, t } = useI18n();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="layout-header">
      <div className="header-left" />
      <div className="header-right">
        <div className="header-actions">
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="header-select"
            aria-label={t.language}
          >
            <option value="en">{t.english}</option>
            <option value="ar">{t.arabic}</option>
          </select>
          <button
            type="button"
            onClick={toggleTheme}
            className="header-icon-btn"
            aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="header-profile-wrapper" ref={profileRef}>
            <button
              type="button"
              className="header-profile-trigger"
              onClick={() => setProfileOpen((o) => !o)}
              aria-expanded={profileOpen}
              aria-haspopup="true"
            >
              <span className="header-profile-avatar">
                {user ? getInitials(user.name) : '?'}
              </span>
              <div className="header-profile-info">
                <span className="header-profile-name">{user?.name}</span>
                <span className="header-profile-email">{user?.email}</span>
              </div>
              <span className="header-profile-chevron">{profileOpen ? '▲' : '▼'}</span>
            </button>
            {profileOpen && (
              <div className="header-profile-dropdown">
                <div className="header-profile-dropdown-header">
                  <span className="header-profile-dropdown-avatar">
                    {user ? getInitials(user.name) : '?'}
                  </span>
                  <div>
                    <p className="header-profile-dropdown-name">{user?.name}</p>
                    <p className="header-profile-dropdown-email">{user?.email}</p>
                  </div>
                </div>
                <div className="header-profile-dropdown-divider" />
                <Link
                  to="/app/profile"
                  className="header-profile-dropdown-item"
                  onClick={() => setProfileOpen(false)}
                >
                  {t.profile}
                </Link>
                <button
                  type="button"
                  className="header-profile-dropdown-item header-profile-dropdown-logout"
                  onClick={() => {
                    setProfileOpen(false);
                    signOut();
                  }}
                >
                  {t.logout}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
