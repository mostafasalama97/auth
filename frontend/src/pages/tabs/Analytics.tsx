import { useI18n } from '../../context/I18nContext';

export default function Analytics() {
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.analytics}</h1>
      <div className="chart-placeholder">
        <div className="chart-bars">
          {[40, 65, 45, 80, 55, 70].map((h, i) => (
            <div key={i} className="chart-bar" style={{ height: `${h}%` }} />
          ))}
        </div>
        <p className="chart-caption">{t.dummyCharts}</p>
      </div>
    </div>
  );
}
