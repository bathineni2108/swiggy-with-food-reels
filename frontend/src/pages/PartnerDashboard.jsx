import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clapperboard,
  Film,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import ReelCard from '../components/ReelCard.jsx';
import { useAuth } from '../context/useAuth.js';
import { api } from '../lib/api.js';
import './PartnerDashboard.css';

const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // Matches backend Multer limit (10 MB)

function formatSize(bytes) {
  if (!bytes) return '0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PartnerDashboard() {
  const { account } = useAuth();
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef('');

  const [reels, setReels] = useState([]);
  const [loadingReels, setLoadingReels] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dragging, setDragging] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [selectedReel, setSelectedReel] = useState(null);
  const [modalMuted, setModalMuted] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .listPartnerFood()
      .then((data) => {
        if (active) {
          setReels(Array.isArray(data.food) ? data.food : []);
          setLoadError('');
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err.message || 'Unable to load your uploaded reels.');
        }
      })
      .finally(() => {
        if (active) setLoadingReels(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedReel) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setSelectedReel(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedReel]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function handleSelectFile(candidate) {
    setFormError('');
    setFormSuccess('');
    if (!candidate) return;

    if (!candidate.type.startsWith('video/')) {
      setFormError('Please select a valid video file (MP4, WebM, MOV, etc.).');
      return;
    }

    if (candidate.size > MAX_VIDEO_BYTES) {
      setFormError(
        `Video is ${formatSize(candidate.size)}. Maximum allowed size is 10 MB.`
      );
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(candidate);
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
    setFile(candidate);
  }

  function clearFile() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setPreviewUrl('');
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    handleSelectFile(dropped);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!file) {
      setFormError('Please attach a video file for your food reel.');
      return;
    }

    if (!name.trim()) {
      setFormError('Please enter a dish name.');
      return;
    }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('name', name.trim());
    if (description.trim()) {
      formData.append('description', description.trim());
    }

    setUploading(true);
    try {
      const data = await api.addFood(formData);
      const created = {
        ...data.food,
        foodpartner: account,
      };
      setReels((prev) => [created, ...prev]);
      setName('');
      setDescription('');
      clearFile();
      setFormSuccess('Reel uploaded to ImageKit and published!');
    } catch (err) {
      setFormError(err.message || 'Upload failed. Please check your ImageKit configuration.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="studio-page">
      <Navbar theme="light" />

      <main className="studio-main">
        <section className="studio-hero">
          <div>
            <span className="studio-hero__eyebrow">
              <Sparkles size={13} />
              Partner Studio
            </span>
            <h1>Welcome, {account?.name || 'Food Partner'}</h1>
            <p>
              Upload vertical dish videos — stored securely on ImageKit and streamed in
              the Swiggy Reels feed.
            </p>
          </div>

          <div className="studio-stats">
            <div className="studio-stat">
              <span className="studio-stat__val">{reels.length}</span>
              <span className="studio-stat__label">Published Reels</span>
            </div>
            <div className="studio-stat">
              <span className="studio-stat__val">10 MB</span>
              <span className="studio-stat__label">Max Video Size</span>
            </div>
          </div>
        </section>

        <div className="studio-grid">
          {/* Upload card */}
          <section className="studio-card">
            <div className="studio-card__header">
              <div>
                <h2 className="studio-card__title">Upload New Reel</h2>
                <p className="studio-card__sub">POST /api/food · multipart/form-data</p>
              </div>
            </div>

            {formError && (
              <div className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="auth-alert auth-alert--success" role="status">
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{formSuccess}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="sr-only"
                onChange={(e) => handleSelectFile(e.target.files?.[0])}
                aria-label="Choose video file"
              />

              {previewUrl ? (
                <div className="preview-box">
                  <video
                    src={previewUrl}
                    className="preview-box__video"
                    controls
                    playsInline
                    muted
                  />
                  <div className="preview-box__bar">
                    <div className="preview-box__meta">
                      <span className="preview-box__name">{file?.name}</span>
                      <span className="preview-box__size">{formatSize(file?.size)}</span>
                    </div>
                    <button
                      type="button"
                      className="preview-box__remove"
                      onClick={clearFile}
                      aria-label="Remove selected video"
                      title="Remove video"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  className={`dropzone ${dragging ? 'is-dragging' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                >
                  <span className="dropzone__icon">
                    <UploadCloud size={24} />
                  </span>
                  <p className="dropzone__title">Drop a food video or click to browse</p>
                  <p className="dropzone__hint">
                    MP4, WebM or MOV · Vertical 9:16 looks best · Max 10 MB
                  </p>
                </div>
              )}

              <div className="field">
                <label className="field__label" htmlFor="food-name">
                  Dish name *
                </label>
                <input
                  id="food-name"
                  type="text"
                  className="studio-input"
                  placeholder="e.g. Crispy Masala Dosa"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="food-description">
                  Description
                </label>
                <textarea
                  id="food-description"
                  className="studio-textarea"
                  placeholder="Describe the crunch, spices, or what makes this dish irresistible..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={280}
                />
                <span
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--ink-muted)',
                    textAlign: 'right',
                  }}
                >
                  {description.length}/280
                </span>
              </div>

              <button type="submit" className="auth-submit" disabled={uploading}>
                {uploading ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    Uploading to ImageKit...
                  </>
                ) : (
                  <>
                    <UploadCloud size={18} />
                    Publish Food Reel
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Uploaded reels gallery */}
          <section className="studio-card">
            <div className="studio-card__header">
              <div>
                <h2 className="studio-card__title">Your Uploaded Reels</h2>
                <p className="studio-card__sub">
                  Click any card to preview it in vertical reel mode.
                </p>
              </div>
              {reels.length > 0 && (
                <Link to="/" className="studio-link-btn">
                  <Clapperboard size={15} />
                  Full Reel View
                </Link>
              )}
            </div>

            {loadingReels ? (
              <div className="studio-empty">
                <Loader2
                  size={28}
                  color="#FF5200"
                  className="spin"
                  style={{ margin: '0 auto 12px', display: 'block' }}
                />
                <h3>Loading your reels...</h3>
                <p>Fetching uploaded videos from the database.</p>
              </div>
            ) : loadError ? (
              <div className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{loadError}</span>
              </div>
            ) : reels.length === 0 ? (
              <div className="studio-empty">
                <span className="studio-empty__icon">
                  <Film size={26} />
                </span>
                <h3>No reels uploaded yet</h3>
                <p>
                  Upload your first food video on the left to showcase your kitchen to
                  Swiggy Reels users.
                </p>
              </div>
            ) : (
              <div className="partner-reels-grid">
                {reels.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    className="partner-reel-tile"
                    onClick={() => {
                      setModalMuted(false);
                      setSelectedReel(item);
                    }}
                    onMouseEnter={(e) => {
                      const v = e.currentTarget.querySelector('video');
                      v?.play().catch(() => {});
                    }}
                    onMouseLeave={(e) => {
                      const v = e.currentTarget.querySelector('video');
                      if (v) {
                        v.pause();
                        v.currentTime = 0;
                      }
                    }}
                  >
                    <video src={item.video} muted loop playsInline preload="metadata" />
                    <div className="partner-reel-tile__overlay">
                      <span className="partner-reel-tile__badge">
                        <Play size={10} fill="currentColor" />
                        Reel
                      </span>
                      <div>
                        <h3 className="partner-reel-tile__name">{item.name}</h3>
                        {item.description && (
                          <p className="partner-reel-tile__desc">{item.description}</p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {selectedReel && (
        <div
          className="reel-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Previewing ${selectedReel.name}`}
          onClick={() => setSelectedReel(null)}
        >
          <div className="reel-modal__inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="reel-modal__close"
              onClick={() => setSelectedReel(null)}
              aria-label="Close preview"
            >
              <X size={19} />
            </button>
            <ReelCard
              reel={selectedReel}
              isActive={true}
              muted={modalMuted}
              onToggleMute={() => setModalMuted((prev) => !prev)}
              badgeText="Reel Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
}
