import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Heart,
  Pause,
  Play,
  Share2,
  Store,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import './ReelCard.css';

export default function ReelCard({
  reel,
  isActive = true,
  muted = true,
  onToggleMute,
  badgeText = 'Fresh Reel',
}) {
  const videoRef = useRef(null);
  const [userPaused, setUserPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [flash, setFlash] = useState(null); // { key, icon: 'play' | 'pause' }

  const partnerName =
    reel?.foodpartner?.name || 'Swiggy Partner Kitchen';
  const partnerInitial = partnerName.charAt(0).toUpperCase();
  const description = reel?.description || '';
  const isLongDesc = description.length > 90;
  const shownDesc =
    isLongDesc && !expanded ? `${description.slice(0, 90).trim()}...` : description;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
  }, [muted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive && !userPaused) {
      video.play().catch(() => {
        // Autoplay can be blocked until user interaction
      });
    } else {
      video.pause();
    }
  }, [isActive, userPaused]);

  const [prevActive, setPrevActive] = useState(isActive);
  if (prevActive !== isActive) {
    setPrevActive(isActive);
    if (!isActive) {
      setUserPaused(false);
    }
  }

  function handleVideoToggle() {
    const video = videoRef.current;
    if (!video) return;

    const nextPaused = !userPaused;
    setUserPaused(nextPaused);
    setFlash({ key: Date.now(), icon: nextPaused ? 'pause' : 'play' });

    if (nextPaused) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress((video.currentTime / video.duration) * 100);
  }

  async function handleShare() {
    const shareUrl = reel?.video || window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <article className="reel-card">
      {videoError ? (
        <div className="reel-card__error">
          <VideoOff size={38} color="#FF5200" />
          <strong>Unable to load video reel</strong>
          <p>The video URL may be unavailable or still processing on ImageKit.</p>
        </div>
      ) : (
        <video
          ref={videoRef}
          className="reel-card__video"
          src={reel?.video}
          loop
          playsInline
          muted={muted}
          preload="metadata"
          onClick={handleVideoToggle}
          onTimeUpdate={handleTimeUpdate}
          onError={() => setVideoError(true)}
        />
      )}

      <div className="reel-card__scrim-top" />
      <div className="reel-card__scrim-bottom" />

      <div className="reel-card__top-bar">
        <span className="reel-card__pill">
          <span className="reel-card__pill-dot" />
          {badgeText}
        </span>

        {onToggleMute && (
          <button
            type="button"
            className="reel-card__mute-top"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        )}
      </div>

      {flash && (
        <div key={flash.key} className="reel-card__flash" aria-hidden="true">
          {flash.icon === 'pause' ? (
            <Pause size={30} fill="currentColor" />
          ) : (
            <Play size={30} fill="currentColor" style={{ marginLeft: 3 }} />
          )}
        </div>
      )}

      {userPaused && !videoError && (
        <div className="reel-card__paused-indicator" aria-hidden="true">
          <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
        </div>
      )}

      <div className="reel-card__actions">
        <button
          type="button"
          className={`reel-action ${liked ? 'is-liked' : ''}`}
          onClick={() => setLiked((prev) => !prev)}
          aria-label={liked ? 'Unlike reel' : 'Like reel'}
        >
          <span className="reel-action__icon">
            <Heart size={21} fill={liked ? '#FFFFFF' : 'none'} />
          </span>
          <span className="reel-action__label">{liked ? 'Liked' : 'Like'}</span>
        </button>

        <button
          type="button"
          className={`reel-action ${saved ? 'is-saved' : ''}`}
          onClick={() => setSaved((prev) => !prev)}
          aria-label={saved ? 'Remove bookmark' : 'Save reel'}
        >
          <span className="reel-action__icon">
            <Bookmark size={20} fill={saved ? '#FF5200' : 'none'} />
          </span>
          <span className="reel-action__label">{saved ? 'Saved' : 'Save'}</span>
        </button>

        <button
          type="button"
          className="reel-action"
          onClick={handleShare}
          aria-label="Copy reel video link"
        >
          <span className="reel-action__icon">
            {copied ? <Check size={20} color="#4ade80" /> : <Share2 size={20} />}
          </span>
          <span className="reel-action__label">{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      <div className="reel-card__info">
        <div className="reel-card__partner">
          <span className="reel-card__avatar">{partnerInitial}</span>
          <div>
            <div className="reel-card__partner-name">{partnerName}</div>
            <span className="reel-card__partner-tag">
              <Store size={11} />
              Partner Kitchen
            </span>
          </div>
        </div>

        <h3 className="reel-card__title">{reel?.name}</h3>

        {description && (
          <p className="reel-card__desc">
            {shownDesc}
            {isLongDesc && (
              <button
                type="button"
                className="reel-card__more-btn"
                onClick={() => setExpanded((prev) => !prev)}
              >
                {expanded ? 'less' : 'more'}
              </button>
            )}
          </p>
        )}
      </div>

      <div className="reel-card__progress" aria-hidden="true">
        <div
          className="reel-card__progress-fill"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </article>
  );
}
