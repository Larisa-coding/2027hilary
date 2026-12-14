type SquishFaceProps = {
  color: string;
  className?: string;
  title?: string;
  size?: number;
};

export const SquishFace = ({ color, className, title, size }: SquishFaceProps) => (
  <svg
    viewBox="0 0 80 80"
    className={className}
    width={size}
    height={size}
    role={title ? 'img' : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
  >
    <ellipse cx="40" cy="46" rx="30" ry="24" fill={color} />
    <ellipse cx="40" cy="50" rx="16" ry="9" fill="rgba(255,255,255,0.38)" />
    <circle cx="30" cy="42" r="3.4" fill="#3d2a38" />
    <circle cx="50" cy="42" r="3.4" fill="#3d2a38" />
    <circle cx="31.2" cy="41" r="1.1" fill="#fff" />
    <circle cx="51.2" cy="41" r="1.1" fill="#fff" />
    <path d="M33 54 Q40 60 47 54" fill="none" stroke="#3d2a38" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="24" cy="50" rx="5" ry="3.2" fill="#ffb3c7" opacity="0.9" />
    <ellipse cx="56" cy="50" rx="5" ry="3.2" fill="#ffb3c7" opacity="0.9" />
  </svg>
);

export const CocoaArt = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <rect x="22" y="28" width="36" height="32" rx="8" fill="#c68642" />
    <rect x="26" y="34" width="28" height="20" rx="6" fill="#8a4b24" />
    <ellipse cx="40" cy="28" rx="16" ry="6" fill="#f3d2b0" />
    <path d="M30 18 q4 6 0 10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path d="M40 16 q4 6 0 10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path d="M50 18 q4 6 0 10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <rect x="54" y="36" width="8" height="12" rx="3" fill="#e0b07a" />
  </svg>
);

export const MittenArt = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <path
      d="M28 36 c0-10 8-16 16-14 c6 1 10 8 10 16 v16 c0 8-6 14-14 14 h-6 c-8 0-14-6-14-14 z"
      fill="#ff6b8a"
    />
    <path d="M24 40 c-8 2-10 10-6 14 c3 3 8 2 10-2" fill="#ff8fab" />
    <rect x="26" y="30" width="28" height="8" rx="3" fill="#ffe08a" />
    <path d="M34 46 q6 8 12 0" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const FACE_IDS = ['pink', 'lilac', 'lemon', 'mint', 'cocoa', 'mitten'] as const;

export type FaceId = (typeof FACE_IDS)[number];

export const FACE_META: Record<FaceId, { label: string; color: string }> = {
  pink: { label: 'Розовый сквиш', color: '#ff8fab' },
  lilac: { label: 'Сиреневый сквиш', color: '#c9b6ff' },
  lemon: { label: 'Лимонный сквиш', color: '#ffe08a' },
  mint: { label: 'Мятный сквиш', color: '#8ee0c0' },
  cocoa: { label: 'Какао', color: '#c68642' },
  mitten: { label: 'Варежка', color: '#ff6b8a' },
};

type FaceArtProps = {
  id: FaceId;
  className?: string;
};

export const FaceArt = ({ id, className }: FaceArtProps) => {
  if (id === 'cocoa') return <CocoaArt className={className} />;
  if (id === 'mitten') return <MittenArt className={className} />;
  return <SquishFace color={FACE_META[id].color} className={className} />;
};
