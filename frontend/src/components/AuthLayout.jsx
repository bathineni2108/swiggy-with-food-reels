import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Play,
  Store,
  User,
  Video,
} from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import './AuthLayout.css';

export default function AuthLayout({
  role = 'user',
  mode = 'login',
  title,
  subtitle,
  children,
}) {
  const isPartner = role === 'partner';
  const userTarget = mode === 'register' ? '/user/register' : '/user/login';
  const partnerTarget = mode === 'register' ? '/partner/register' : '/partner/login';

  return (
    <div className="auth-page">
      <aside className={`auth-hero ${isPartner ? 'auth-hero--partner' : ''}`}>
        <div className="auth-hero__pattern" />

        <div className="auth-hero__top">
          <Link to="/">
            <BrandLogo variant="dark" />
          </Link>
          <Link to="/" className="auth-hero__back">
            <ArrowLeft size={15} />
            Explore Feed
          </Link>
        </div>

        <div className="auth-hero__body">
          <div className="auth-hero__eyebrow">
            {isPartner ? <Video size={14} /> : <Flame size={14} />}
            {isPartner ? 'Partner Studio' : 'Swipe. Crave. Discover.'}
          </div>

          <h1 className="auth-hero__title">
            {isPartner
              ? 'Serve your signature dishes in vertical video.'
              : 'Every craving begins with a sizzling reel.'}
          </h1>

          <p className="auth-hero__subtitle">
            {isPartner
              ? 'Upload crisp dish reels directly to ImageKit, showcase your kitchen story, and turn hungry scrollers into loyal fans.'
              : 'Scroll through bite-sized food reels uploaded by local kitchens and food partners — fresh, vertical, and built for food lovers.'}
          </p>

          <div className="auth-reel-strip" aria-hidden="true">
            <div className="auth-reel-card auth-reel-card--1">
              <span className="auth-reel-card__badge">
                <span className="auth-reel-card__dot" />
                Reel
              </span>
              <span className="auth-reel-card__play">
                <Play size={14} fill="currentColor" />
              </span>
              <div className="auth-reel-card__caption">
                Butter Chicken
                <span className="auth-reel-card__sub">Spice House</span>
              </div>
            </div>

            <div className="auth-reel-card auth-reel-card--2">
              <span className="auth-reel-card__badge">
                <span className="auth-reel-card__dot" />
                Hot
              </span>
              <span className="auth-reel-card__play">
                <Play size={14} fill="currentColor" />
              </span>
              <div className="auth-reel-card__caption">
                Hyderabadi Biryani
                <span className="auth-reel-card__sub">Royal Kitchen</span>
              </div>
            </div>

            <div className="auth-reel-card auth-reel-card--3">
              <span className="auth-reel-card__badge">
                <span className="auth-reel-card__dot" />
                New
              </span>
              <span className="auth-reel-card__play">
                <Play size={14} fill="currentColor" />
              </span>
              <div className="auth-reel-card__caption">
                Wood-Fired Pizza
                <span className="auth-reel-card__sub">Oven & Crust</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-hero__features">
          <span className="auth-hero__feature">
            <CheckCircle2 size={16} />
            {isPartner ? 'Fast ImageKit video hosting' : 'Auto-play vertical food reels'}
          </span>
          <span className="auth-hero__feature">
            <CheckCircle2 size={16} />
            {isPartner ? 'Up to 10 MB per video clip' : 'Secure cookie-based sessions'}
          </span>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-card__mobile-logo">
            <Link to="/">
              <BrandLogo variant="light" />
            </Link>
            <Link to="/" className="auth-card__link" style={{ fontSize: '0.82rem' }}>
              ← Home
            </Link>
          </div>

          <nav className="role-switch" aria-label="Choose account type">
            <Link
              to={userTarget}
              className={`role-switch__btn ${!isPartner ? 'is-active' : ''}`}
            >
              <User size={15} />
              Foodie User
            </Link>
            <Link
              to={partnerTarget}
              className={`role-switch__btn ${isPartner ? 'is-active' : ''}`}
            >
              <Store size={15} />
              Food Partner
            </Link>
          </nav>

          <div className="auth-card__header">
            <h2 className="auth-card__title">{title}</h2>
            <p className="auth-card__subtitle">{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
