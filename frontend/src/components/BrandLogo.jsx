export default function BrandLogo({ variant = 'light', compact = false }) {
  const isDark = variant === 'dark';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        userSelect: 'none',
      }}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="12" fill={isDark ? '#FFFFFF' : '#FF5200'} />
        <path
          d="M20 8.5C15.1 8.5 11.5 12.2 11.5 16.9C11.5 22.9 18.6 29.8 19.4 30.6C19.7 30.9 20.3 30.9 20.6 30.6C21.4 29.8 28.5 22.9 28.5 16.9C28.5 12.2 24.9 8.5 20 8.5Z"
          fill={isDark ? '#FF5200' : '#FFFFFF'}
        />
        <path
          d="M17.2 13.7L24.2 17.5L17.2 21.3V13.7Z"
          fill={isDark ? '#FFFFFF' : '#FF5200'}
        />
      </svg>
      {!compact && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: '6px',
            letterSpacing: '-0.03em',
          }}
        >
          <span
            style={{
              fontWeight: 800,
              fontSize: '1.15rem',
              color: isDark ? '#FFFFFF' : '#16191F',
            }}
          >
            Swiggy
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '2px 7px',
              borderRadius: '999px',
              background: isDark ? 'rgba(255,255,255,0.16)' : '#FFF1EA',
              color: isDark ? '#FFFFFF' : '#FF5200',
              border: isDark ? '1px solid rgba(255,255,255,0.22)' : '1px solid #FFD3BF',
            }}
          >
            Reels
          </span>
        </span>
      )}
    </span>
  );
}
