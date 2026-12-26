import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Store,
} from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/useAuth.js';

export default function PartnerRegister() {
  const { registerPartner } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in your kitchen name, email, and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await registerPartner({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/partner/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to register your partner account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      role="partner"
      mode="register"
      title="Register as Food Partner"
      subtitle="Create your kitchen account and publish your first food reel."
    >
      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="partner-register-name">
            Restaurant / Kitchen name
          </label>
          <div className="field__control">
            <Store size={17} className="field__icon" />
            <input
              id="partner-register-name"
              type="text"
              className="field__input"
              placeholder="e.g. Spice Route Kitchen"
              autoComplete="organization"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="partner-register-email">
            Business email
          </label>
          <div className="field__control">
            <Mail size={17} className="field__icon" />
            <input
              id="partner-register-email"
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
          <label className="field__label" htmlFor="partner-register-password">
            Password
          </label>
          <div className="field__control">
            <Lock size={17} className="field__icon" />
            <input
              id="partner-register-password"
              type={showPassword ? 'text' : 'password'}
              className="field__input"
              placeholder="At least 6 characters"
              autoComplete="new-password"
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
              Creating partner account...
            </>
          ) : (
            <>
              Create Partner Account
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      <div className="auth-card__footer">
        Already a Swiggy Reels partner?{' '}
        <Link to="/partner/login" className="auth-card__link">
          Sign in
        </Link>
        <div className="auth-card__alt">
          Looking to watch food reels instead?{' '}
          <Link to="/user/register" className="auth-card__link">
            User Sign Up
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
