import { useI18n } from '../../context/I18nContext';

export default function Reports() {
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.reports}</h1>
      <div className="report-cards">
        {t.dummyReports.map((r, i) => (
          <div key={i} className="report-card">
            <h3>{r.title}</h3>
            <span className="report-date">{r.date}</span>
            <p>{r.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
