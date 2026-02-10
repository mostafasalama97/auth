import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { validateEmail, validateName, validatePassword } from '../utils/validation';
import type { ValidationKey } from '../utils/validation';
import './Auth.css';

export default function SignUp() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function runValidation() {
    const e: Record<string, string> = {};
    const emailErr = validateEmail(email);
    const nameErr = validateName(name);
    const pwdErr = validatePassword(password);
    if (emailErr) e.email = t.validation[emailErr as ValidationKey];
    if (nameErr) e.name = t.validation[nameErr as ValidationKey];
    if (pwdErr) e.password = t.validation[pwdErr as ValidationKey];
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!runValidation() || submitting) return;
    setSubmitting(true);
    setErrors({});
    try {
      const res = await signUp({ email, name, password });
      signIn(res.accessToken, res.user);
      navigate('/app', { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Sign up failed' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t.createAccount}</h1>
        <p className="auth-subtitle">{t.signUpGetStarted}</p>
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
            <label htmlFor="name">{t.name}</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="John Doe"
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="password">{t.password}</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Min 8 chars, 1 letter, 1 number, 1 special"
              aria-invalid={!!errors.password}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>
          <button type="submit" disabled={submitting} className="auth-btn">
            {submitting ? t.creatingAccount : t.signUpBtn}
          </button>
          <p className="auth-switch">
            {t.hasAccount} <Link to="/signin">{t.signIn}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
