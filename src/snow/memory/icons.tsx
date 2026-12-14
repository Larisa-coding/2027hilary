export const FACE_IDS = ['squish', 'moon', 'cocoa', 'star', 'mitten', 'tree'] as const;

export type FaceId = (typeof FACE_IDS)[number];

export const FACE_META: Record<FaceId, { label: string }> = {
  squish: { label: 'Сквиш' },
  moon: { label: 'Луна' },
  cocoa: { label: 'Какао' },
  star: { label: 'Звезда' },
  mitten: { label: 'Варежка' },
  tree: { label: 'Ёлка' },
};

type IconProps = { id: FaceId; className?: string };

export const FaceArt = ({ id, className }: IconProps) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    {id === 'squish' && (
      <>
        <circle cx="40" cy="42" r="26" fill="#ff8fab" />
        <circle cx="31" cy="40" r="3.2" fill="#3d2a38" />
        <circle cx="49" cy="40" r="3.2" fill="#3d2a38" />
        <path d="M32 50 q8 8 16 0" fill="none" stroke="#3d2a38" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="48" r="4" fill="#ffd0dc" />
        <circle cx="56" cy="48" r="4" fill="#ffd0dc" />
      </>
    )}
    {id === 'moon' && (
      <>
        <circle cx="40" cy="40" r="28" fill="#243056" />
        <circle cx="48" cy="36" r="16" fill="#ffe08a" />
        <circle cx="56" cy="32" r="14" fill="#243056" />
      </>
    )}
    {id === 'cocoa' && (
      <>
        <path d="M16 30h38v26c0 8-8 14-19 14s-19-6-19-14z" fill="#c68642" />
        <ellipse cx="35" cy="30" rx="19" ry="6" fill="#8a4b24" />
        <circle cx="28" cy="42" r="4" fill="#fffaf2" />
        <circle cx="39" cy="46" r="3.4" fill="#fffaf2" />
        <path d="M54 36c8 1 10 12 2 14" fill="none" stroke="#e0b07a" strokeWidth="4" strokeLinecap="round" />
        <path d="M26 16c2 5-2 7-1 10M35 12c2 5-2 7-1 10M44 16c2 5-2 7-1 10" fill="none" stroke="#f4fbff" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
    {id === 'star' && (
      <polygon points="40,8 48,30 72,32 54,46 60,70 40,56 20,70 26,46 8,32 32,30" fill="#ffe08a" stroke="#e0a31a" strokeWidth="3" />
    )}
    {id === 'mitten' && (
      <>
        <rect x="34" y="8" width="22" height="48" rx="11" fill="#c0392b" />
        <circle cx="30" cy="38" r="9" fill="#d64545" />
        <rect x="28" y="48" width="36" height="18" rx="3" fill="#f3e2a4" />
        <path d="M32 53h28M32 58h28M32 63h28" stroke="#c4842a" strokeWidth="2" />
      </>
    )}
    {id === 'tree' && (
      <>
        <polygon points="40,8 66,36 54,36 70,56 50,56 68,74 12,74 30,56 10,56 26,36 14,36" fill="#2f9a62" />
        <rect x="34" y="74" width="12" height="10" fill="#8a5a32" />
        <circle cx="40" cy="28" r="3" fill="#ffe08a" />
      </>
    )}
  </svg>
);
