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
  User,
} from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/useAuth.js';

export default function UserRegister() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!fullname.trim() || !email.trim() || !password) {
      setError('Please fill in your full name, email, and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        fullname: fullname.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      role="user"
      mode="register"
      title="Create your foodie account"
      subtitle="Join to discover mouth-watering dish reels near you."
    >
      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="user-register-name">
            Full name
          </label>
          <div className="field__control">
            <User size={17} className="field__icon" />
            <input
              id="user-register-name"
              type="text"
              className="field__input"
              placeholder="e.g. Aarav Sharma"
              autoComplete="name"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="user-register-email">
            Email address
          </label>
          <div className="field__control">
            <Mail size={17} className="field__icon" />
            <input
              id="user-register-email"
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
          <label className="field__label" htmlFor="user-register-password">
            Password
          </label>
          <div className="field__control">
            <Lock size={17} className="field__icon" />
            <input
              id="user-register-password"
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
              Creating account...
            </>
          ) : (
            <>
              Sign Up & Watch Reels
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      <div className="auth-card__footer">
        Already have a user account?{' '}
        <Link to="/user/login" className="auth-card__link">
          Sign in
        </Link>
        <div className="auth-card__alt">
          Want to upload food videos?{' '}
          <Link to="/partner/register" className="auth-card__link">
            Register as Food Partner
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
