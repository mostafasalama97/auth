import { useI18n } from '../../context/I18nContext';

export default function Users() {
  const { t } = useI18n();

  return (
    <div className="tab-content">
      <h1 className="tab-title">{t.users}</h1>
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t.userName}</th>
              <th>{t.emailAddr}</th>
              <th>{t.role}</th>
              <th>{t.status}</th>
            </tr>
          </thead>
          <tbody>
            {t.dummyUsers.map((u, i) => (
              <tr key={i}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td><span className={`badge badge-${u.active ? 'active' : 'inactive'}`}>{u.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
