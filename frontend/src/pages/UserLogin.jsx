import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/useAuth.js';

export default function UserLogin() {
  const { loginUser } = useAuth();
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
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginUser({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      role="user"
      mode="login"
      title="Welcome back, foodie"
      subtitle="Sign in to watch fresh food reels from partner kitchens."
    >
      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="user-login-email">
            Email address
          </label>
          <div className="field__control">
            <Mail size={17} className="field__icon" />
            <input
              id="user-login-email"
              type="email"
              className="field__input"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="user-login-password">
            Password
          </label>
          <div className="field__control">
            <Lock size={17} className="field__icon" />
            <input
              id="user-login-password"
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
              Sign In to Reels
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      <div className="auth-card__footer">
        New to Swiggy Reels?{' '}
        <Link to="/user/register" className="auth-card__link">
          Create a user account
        </Link>
        <div className="auth-card__alt">
          Own a restaurant or cloud kitchen?{' '}
          <Link to="/partner/login" className="auth-card__link">
            Partner Sign In
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
