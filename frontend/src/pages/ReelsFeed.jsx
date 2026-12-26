import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Flame,
  Heart,
  Play,
  RefreshCw,
  Share2,
  Store,
  Upload,
  User,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import ReelCard from '../components/ReelCard.jsx';
import { useAuth } from '../context/useAuth.js';
import { api } from '../lib/api.js';
import './ReelsFeed.css';

export default function ReelsFeed() {
  const { isAuthenticated, isPartner, loading: authLoading } = useAuth();
  const [reels, setReels] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  const feedRef = useRef(null);
  const slideRefs = useRef([]);

  const fetchReels = useCallback(async () => {
    if (!isAuthenticated) return;
    setFeedLoading(true);
    setError('');
    try {
      const data = isPartner ? await api.listPartnerFood() : await api.listFood();
      setReels(Array.isArray(data.food) ? data.food : []);
      setActiveIndex(0);
    } catch (err) {
      setError(err.message || 'Unable to load food reels right now.');
    } finally {
      setFeedLoading(false);
    }
  }, [isAuthenticated, isPartner]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const req = isPartner ? api.listPartnerFood() : api.listFood();
    req
      .then((data) => {
        if (active) {
          setReels(Array.isArray(data.food) ? data.food : []);
          setError('');
          setActiveIndex(0);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load food reels right now.');
        }
      })
      .finally(() => {
        if (active) setFeedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isPartner]);

  const filteredReels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reels;
    return reels.filter((item) => {
      const name = (item.name || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      const partner = (item.foodpartner?.name || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || partner.includes(q);
    });
  }, [reels, searchQuery]);

  function handleSearchChange(nextQuery) {
    setSearchQuery(nextQuery);
    setActiveIndex(0);
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0 });
    }
  }

  // Track which reel is visible inside the snap container
  useEffect(() => {
    const root = feedRef.current;
    if (!root || filteredReels.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.dataset.index);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { root, threshold: [0.6] }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [filteredReels]);

  const scrollToReel = useCallback(
    (index) => {
      const bounded = Math.max(0, Math.min(filteredReels.length - 1, index));
      const target = slideRefs.current[bounded];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveIndex(bounded);
      }
    },
    [filteredReels.length]
  );

  // Keyboard shortcuts for desktop reel scrolling
  useEffect(() => {
    if (!isAuthenticated || filteredReels.length === 0) return;

    function onKeyDown(e) {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollToReel(activeIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollToReel(activeIndex - 1);
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((prev) => !prev);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthenticated, filteredReels.length, activeIndex, scrollToReel]);

  return (
    <div className="reels-shell">
      <Navbar
        theme="dark"
        showSearch={isAuthenticated && reels.length > 0}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {authLoading ? (
        <main className="reels-stage">
          <div className="reels-skeleton" aria-label="Loading session..." />
        </main>
      ) : !isAuthenticated ? (
        <main className="guest-hero">
          <div>
            <div className="guest-hero__badge">
              <Flame size={15} />
              Swiggy-style vertical food reels
            </div>
            <h1 className="guest-hero__title">
              Watch food come alive,{' '}
              <span className="guest-hero__accent">one reel at a time.</span>
            </h1>
            <p className="guest-hero__subtitle">
              Choose your portal to get started. Food lovers sign in to scroll through
              fresh vertical dish videos, while restaurant partners upload reels straight
              to ImageKit from Partner Studio.
            </p>

            <div className="portal-grid">
              <div className="portal-card portal-card--featured">
                <span className="portal-card__icon">
                  <User size={21} />
                </span>
                <h3>Foodie User</h3>
                <p>Explore the vertical video reel feed uploaded by kitchens.</p>
                <div className="portal-card__links">
                  <Link to="/user/login" className="btn-cta btn-cta--brand">
                    Sign In
                  </Link>
                  <Link to="/user/register" className="btn-cta btn-cta--outline">
                    Sign Up
                  </Link>
                </div>
              </div>

              <div className="portal-card">
                <span className="portal-card__icon portal-card__icon--dark">
                  <Store size={21} />
                </span>
                <h3>Food Partner</h3>
                <p>Upload dish videos (up to 10 MB) and manage your reels.</p>
                <div className="portal-card__links">
                  <Link to="/partner/login" className="btn-cta btn-cta--brand">
                    Sign In
                  </Link>
                  <Link to="/partner/register" className="btn-cta btn-cta--outline">
                    Register
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="phone-preview-wrap" aria-hidden="true">
            <div className="phone-mock">
              <div className="phone-mock__screen">
                <div className="phone-mock__notch" />
                <div className="phone-mock__center-play">
                  <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
                </div>
                <div className="phone-mock__bottom">
                  <div>
                    <div className="phone-mock__partner">
                      <span className="phone-mock__avatar">S</span>
                      Spice Route Kitchen
                    </div>
                    <h4 className="phone-mock__dish">Smoky Butter Chicken</h4>
                    <p className="phone-mock__desc">
                      Slow-simmered tomato gravy finished with butter & cream.
                    </p>
                  </div>
                  <div className="phone-mock__rail">
                    <span className="phone-mock__dot">
                      <Heart size={16} fill="#FF5200" color="#FF5200" />
                    </span>
                    <span className="phone-mock__dot">
                      <Bookmark size={15} />
                    </span>
                    <span className="phone-mock__dot">
                      <Share2 size={15} />
                    </span>
                  </div>
                </div>
                <div className="phone-mock__progress">
                  <div className="phone-mock__progress-bar" />
                </div>
              </div>
            </div>
          </div>
        </main>
      ) : (
        <main className="reels-stage">
          {isPartner && (
            <div className="reels-partner-strip">
              <Store size={14} />
              <span>Partner preview of your reels</span>
              <Link to="/partner/dashboard">Open Studio</Link>
            </div>
          )}

          {feedLoading ? (
            <div className="reels-skeleton" aria-label="Loading food reels..." />
          ) : error ? (
            <div className="reels-state-card" role="alert">
              <div className="reels-state-card__icon">
                <AlertCircle size={28} />
              </div>
              <h2>Could not load reels</h2>
              <p>{error}</p>
              <div className="reels-state-card__actions">
                <button
                  type="button"
                  className="btn-cta btn-cta--brand"
                  onClick={fetchReels}
                >
                  <RefreshCw size={16} />
                  Retry
                </button>
              </div>
            </div>
          ) : filteredReels.length === 0 ? (
            <div className="reels-state-card">
              <div className="reels-state-card__icon">
                <Clapperboard size={28} />
              </div>
              <h2>
                {searchQuery ? 'No matching reels' : 'No food reels yet'}
              </h2>
              <p>
                {searchQuery
                  ? `Nothing matched "${searchQuery}". Try searching another dish or kitchen.`
                  : isPartner
                  ? 'Upload your first dish video from Partner Studio to see it in reel mode.'
                  : 'Partner kitchens have not uploaded any food videos yet. Check back soon!'}
              </p>
              <div className="reels-state-card__actions">
                {searchQuery ? (
                  <button
                    type="button"
                    className="btn-cta btn-cta--brand"
                    onClick={() => handleSearchChange('')}
                  >
                    Clear search
                  </button>
                ) : isPartner ? (
                  <Link to="/partner/dashboard" className="btn-cta btn-cta--brand">
                    <Upload size={16} />
                    Upload First Reel
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn-cta btn-cta--outline"
                    onClick={fetchReels}
                  >
                    <RefreshCw size={16} />
                    Refresh Feed
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="reels-feed" ref={feedRef}>
                {filteredReels.map((reel, idx) => (
                  <div
                    key={reel._id || idx}
                    className="reels-slide"
                    data-index={idx}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                  >
                    <ReelCard
                      reel={reel}
                      isActive={idx === activeIndex}
                      muted={muted}
                      onToggleMute={() => setMuted((prev) => !prev)}
                      badgeText={isPartner ? 'Your Reel' : 'Fresh Reel'}
                    />
                  </div>
                ))}
              </div>

              <div className="reels-side-controls" aria-label="Reel navigation">
                <button
                  type="button"
                  className="reels-nav-btn"
                  onClick={() => scrollToReel(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous reel"
                  title="Previous reel (↑)"
                >
                  <ChevronUp size={22} />
                </button>
                <span className="reels-counter">
                  {activeIndex + 1} / {filteredReels.length}
                </span>
                <button
                  type="button"
                  className="reels-nav-btn"
                  onClick={() => scrollToReel(activeIndex + 1)}
                  disabled={activeIndex >= filteredReels.length - 1}
                  aria-label="Next reel"
                  title="Next reel (↓)"
                >
                  <ChevronDown size={22} />
                </button>
              </div>

              <div className="reels-hints" aria-hidden="true">
                <span>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> Navigate reels
                </span>
                <span>
                  <kbd>M</kbd> Mute / Unmute
                </span>
              </div>
            </>
          )}
        </main>
      )}
    </div>
  );
}
