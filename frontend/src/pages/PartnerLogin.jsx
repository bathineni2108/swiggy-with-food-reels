import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/useAuth.js';

export default function PartnerLogin() {
  const { loginPartner } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your partner email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginPartner({ email: email.trim(), password });
      navigate('/partner/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in as a food partner.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      role="partner"
      mode="login"
      title="Food Partner Sign In"
      subtitle="Access Partner Studio to upload and preview your food reels."
    >
      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="partner-login-email">
            Business email
          </label>
          <div className="field__control">
            <Mail size={17} className="field__icon" />
            <input
              id="partner-login-email"
              type="email"
              className="field__input"
              placeholder="kitchen@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="partner-login-password">
            Password
          </label>
          <div className="field__control">
            <Lock size={17} className="field__icon" />
            <input
              id="partner-login-password"
              type={showPassword ? 'text' : 'password'}
              className="field__input"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button type="submit" className="auth-submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 size={18} className="spin" />
              Signing in...
            </>
          ) : (
            <>
              Open Partner Studio
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      <div className="auth-card__footer">
        New restaurant partner?{' '}
        <Link to="/partner/register" className="auth-card__link">
          Register your kitchen
        </Link>
        <div className="auth-card__alt">
          Just here to browse reels?{' '}
          <Link to="/user/login" className="auth-card__link">
            User Sign In
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
