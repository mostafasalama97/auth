import { useI18n } from '../../context/I18nContext';

export default function Settings() {
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.settings}</h1>
      <div className="settings-list">
        {t.dummySettings.map((s, i) => (
          <div key={i} className="settings-row">
            <span className="settings-label">{s.label}</span>
            <span className="settings-value">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
