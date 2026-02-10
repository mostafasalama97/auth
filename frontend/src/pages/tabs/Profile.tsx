import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function Profile() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.profile}</h1>
      <div className="profile-card">
        <div className="profile-avatar-large">
          {user ? getInitials(user.name) : '?'}
        </div>
        <div className="profile-details">
          <div className="profile-field">
            <span className="profile-label">{t.name}</span>
            <span className="profile-value">{user?.name}</span>
          </div>
          <div className="profile-field">
            <span className="profile-label">{t.email}</span>
            <span className="profile-value">{user?.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
