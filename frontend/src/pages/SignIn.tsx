import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn as signInApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { validateEmail } from '../utils/validation';
import './Auth.css';

export default function SignIn() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function runValidation() {
    const e: Record<string, string> = {};
    const emailErr = validateEmail(email);
    if (emailErr) e.email = t.validation[emailErr];
    if (!password) e.password = t.validation.passwordRequired;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!runValidation() || submitting) return;
    setSubmitting(true);
    setErrors({});
    try {
      const res = await signInApi({ email, password });
      signIn(res.accessToken, res.user);
      navigate('/app', { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Sign in failed' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t.welcomeBack}</h1>
        <p className="auth-subtitle">{t.signInContinue}</p>
        <form onSubmit={handleSubmit} className="auth-form">
          {errors.form && <div className="auth-error">{errors.form}</div>}
          <div className="field">
            <label htmlFor="email">{t.email}</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
          <div className="field">
            <label htmlFor="password">{t.password}</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Your password"
              aria-invalid={!!errors.password}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>
          <button type="submit" disabled={submitting} className="auth-btn">
            {submitting ? t.signingIn : t.signInBtn}
          </button>
          <p className="auth-switch">
            {t.noAccount} <Link to="/signup">{t.signUp}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
