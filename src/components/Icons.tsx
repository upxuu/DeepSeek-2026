import type { CSSProperties } from 'react';

export type IconName =
  | 'arrowDown'
  | 'arrowRight'
  | 'arrowUpRight'
  | 'upload'
  | 'sparkles'
  | 'lock'
  | 'moon'
  | 'search'
  | 'brain'
  | 'file'
  | 'chat'
  | 'pen'
  | 'cpu'
  | 'calendar'
  | 'layers'
  | 'compass'
  | 'star'
  | 'download'
  | 'refresh'
  | 'close'
  | 'check'
  | 'quote'
  | 'globe'
  | 'clock'
  | 'flame'
  | 'book'
  | 'code'
  | 'zap'
  | 'image'
  | 'folder'
  | 'trend'
  | 'heart'
  | 'info'
  | 'mail'
  | 'play'
  | 'shield'
  | 'orbit';

const PATHS: Record<IconName, React.ReactNode> = {
  arrowDown: (
    <>
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowUpRight: (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m6 10 6-6 6 6" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3 12 3.5Z" />
      <path d="M18.5 15.5 19.3 17.7 21.5 18.5 19.3 19.3 18.5 21.5 17.7 19.3 15.5 18.5 17.7 17.7 18.5 15.5Z" />
      <path d="M5.5 3.5v3M4 5h3" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  brain: (
    <>
      <path d="M9.5 4.5A3 3 0 0 0 6.6 8a3.2 3.2 0 0 0-1 6.1A3 3 0 0 0 9 19a3 3 0 0 0 3-2.2V6.5a2 2 0 0 0-2.5-2Z" />
      <path d="M14.5 4.5A3 3 0 0 1 17.4 8a3.2 3.2 0 0 1 1 6.1A3 3 0 0 1 15 19a3 3 0 0 1-3-2.2V6.5a2 2 0 0 1 2.5-2Z" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h6.5L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5Z" />
      <path d="M13 3.5V8h5" />
    </>
  ),
  chat: (
    <>
      <path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-5l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
      <path d="M8.5 8.5h7M8.5 11.5h4.5" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
      <path d="m13.5 7.5 3 3" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 3.5v3M15 3.5v3M9 17.5v3M15 17.5v3M3.5 9h3M3.5 15h3M17.5 9h3M17.5 15h3" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8 3.5v4M16 3.5v4" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.5 8.5 4.5L12 12.5 3.5 8 12 3.5Z" />
      <path d="m4 12.5 8 4.3 8-4.3" />
      <path d="m4 16.5 8 4.3 8-4.3" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  star: <path d="m12 3.5 2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.8l6-.9L12 3.5Z" />,
  download: (
    <>
      <path d="M12 4v11" />
      <path d="m7 10.5 5 5 5-5" />
      <path d="M5 19.5h14" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  quote: (
    <>
      <path d="M9.5 7.5c-3 1-4.5 3.4-4.5 6.5v3h5v-5H7c.1-1.4.9-2.4 2.5-3v-1.5Z" />
      <path d="M18.5 7.5c-3 1-4.5 3.4-4.5 6.5v3h5v-5H16c.1-1.4.9-2.4 2.5-3v-1.5Z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  flame: (
    <>
      <path d="M12 21c3.6 0 6.5-2.7 6.5-6.4 0-2.6-1.5-4.7-3.4-6.3-.6 1.3-1.4 2-2.2 2.4.3-2.6-.7-5.6-3.4-7.7.2 2.7-1.3 4.5-2.7 6.4-1.1 1.5-1.8 3.1-1.8 5.2C5.5 18.3 8.4 21 12 21Z" />
      <path d="M12 18.2c1.4 0 2.4-1 2.4-2.4 0-1.2-.8-2-1.8-2.9-.3.7-.9 1.1-1.4 1.5-.5.5-.9 1-.9 1.7 0 1.2.8 2.1 1.7 2.1Z" />
    </>
  ),
  book: (
    <>
      <path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H19v15H6.5a2 2 0 0 0-2 2v-15Z" />
      <path d="M4.5 18.5a2 2 0 0 1 2-2H19" />
      <path d="M8.5 7.5h6" />
    </>
  ),
  code: (
    <>
      <path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13" />
    </>
  ),
  zap: <path d="M13 3 5.5 13.5H11L10 21l8-11h-5.5L13 3Z" />,
  image: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="m4 17 5-4.5 4 3.5 3-2.5 4.5 4" />
    </>
  ),
  folder: <path d="M3.5 7A2 2 0 0 1 5.5 5h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7Z" />,
  trend: (
    <>
      <path d="m4 16 5-5 3.5 3.5L20 7" />
      <path d="M15 7h5v5" />
    </>
  ),
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5-10-6.5Z" />,
  shield: (
    <>
      <path d="M12 3.5 19 6v5.5c0 4.2-2.8 7.2-7 9-4.2-1.8-7-4.8-7-9V6l7-2.5Z" />
      <path d="m9 12 2.2 2.2L15 10" />
    </>
  ),
  orbit: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-24 12 12)" />
      <circle cx="19.2" cy="7.4" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
};

export function Icon({
  name,
  className = '',
  size = 20,
  strokeWidth = 1.6,
  style,
}: {
  name: IconName;
  className?: string;
  size?: number;
  strokeWidth?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

export function BrandMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bm-core" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#93a7ff" />
          <stop offset="0.55" stopColor="#4d6bfe" />
          <stop offset="1" stopColor="#2f8fe8" />
        </linearGradient>
        <linearGradient id="bm-ring" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7dd3fc" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#b7a4ff" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="14" fill="url(#bm-core)" />
      <circle cx="27" cy="27" r="4.5" fill="#fff" opacity="0.22" />
      <ellipse
        cx="32"
        cy="32"
        rx="26"
        ry="9.5"
        fill="none"
        stroke="url(#bm-ring)"
        strokeWidth="2.6"
        transform="rotate(-24 32 32)"
      />
      <circle cx="51.5" cy="20" r="3.4" fill="#fcd34d" />
    </svg>
  );
}
