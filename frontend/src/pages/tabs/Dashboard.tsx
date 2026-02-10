import { useI18n } from '../../context/I18nContext';

export default function Dashboard() {
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.dashboard}</h1>
      <p className="tab-welcome">{t.welcome}</p>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">{t.totalUsers}</span>
          <span className="stat-value">{t.dummyStats.users}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">{t.activeSessions}</span>
          <span className="stat-value">{t.dummyStats.sessions}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">{t.totalRevenue}</span>
          <span className="stat-value">{t.dummyStats.revenue}</span>
        </div>
      </div>
    </div>
  );
}
