export const PAIRS = ['ded', 'tree', 'flake', 'gift', 'sled', 'star', 'mitten', 'snowman'] as const;

export type PairId = (typeof PAIRS)[number];

export const PAIR_NAMES: Record<PairId, string> = {
  ded: 'Дед Мороз',
  tree: 'Ёлка',
  flake: 'Снежинка',
  gift: 'Подарок',
  sled: 'Сани',
  star: 'Звезда',
  mitten: 'Варежка',
  snowman: 'Снеговик',
};

type ArtProps = { id: PairId };

export const PairArt = ({ id }: ArtProps) => {
  if (id === 'ded') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <rect x="22" y="6" width="20" height="10" fill="#c44545" />
        <rect x="18" y="14" width="28" height="6" fill="#f4fbff" />
        <circle cx="32" cy="30" r="12" fill="#f7e2c4" />
        <path d="M20 34c4 10 20 10 24 0" fill="#f4fbff" />
        <rect x="18" y="42" width="28" height="30" rx="6" fill="#c44545" />
        <rect x="29" y="42" width="6" height="30" fill="#f4fbff" />
        <rect x="18" y="54" width="28" height="6" fill="#f4fbff" />
      </svg>
    );
  }
  if (id === 'tree') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <polygon points="32,6 52,34 12,34" fill="#145c38" />
        <polygon points="32,20 56,48 8,48" fill="#1e6b45" />
        <polygon points="32,34 60,64 4,64" fill="#187247" />
        <rect x="26" y="64" width="12" height="12" fill="#6b4226" />
        <polygon points="32,2 36,10 28,10" fill="#e6c15a" />
        <circle cx="26" cy="40" r="3" fill="#d64545" />
        <circle cx="40" cy="52" r="3" fill="#e6c15a" />
      </svg>
    );
  }
  if (id === 'flake') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <polygon points="32,8 36,32 60,36 36,40 32,64 28,40 4,36 28,32" fill="#e7fbff" />
        <polygon points="32,18 48,32 32,28 16,32" fill="#7ee7ff" />
        <circle cx="32" cy="36" r="5" fill="#7ee7ff" />
      </svg>
    );
  }
  if (id === 'gift') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <rect x="10" y="28" width="44" height="40" rx="3" fill="#d64545" />
        <rect x="28" y="28" width="8" height="40" fill="#f4e2a8" />
        <rect x="10" y="44" width="44" height="8" fill="#f4e2a8" />
        <rect x="8" y="20" width="48" height="10" rx="3" fill="#b73333" />
        <circle cx="32" cy="18" r="5" fill="#e6c15a" />
      </svg>
    );
  }
  if (id === 'sled') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <path d="M8 58c12 8 36 8 48-4" stroke="#e6c15a" strokeWidth="4" fill="none" />
        <path d="M14 46h38l-6 12H20z" fill="#d64545" />
        <rect x="22" y="30" width="12" height="14" fill="#1e6b45" />
        <rect x="36" y="26" width="14" height="18" fill="#e6c15a" />
      </svg>
    );
  }
  if (id === 'star') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <polygon points="32,8 38,28 60,28 42,40 48,62 32,48 16,62 22,40 4,28 26,28" fill="#ffd78a" />
        <polygon points="32,18 36,30 48,30 38,38 42,50 32,42 22,50 26,38 16,30 28,30" fill="#fff4c8" />
      </svg>
    );
  }
  if (id === 'mitten') {
    return (
      <svg viewBox="0 0 64 80" aria-hidden="true">
        <path d="M22 28c0-8 8-14 14-8 4-8 14-6 14 4 6 2 10 10 6 16l-6 22c-2 6-10 8-16 6l-14-6c-6-2-8-10-4-16z" fill="#c44545" />
        <rect x="18" y="24" width="22" height="8" rx="3" fill="#f4e2a8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true">
      <circle cx="32" cy="58" r="14" fill="#f7fbff" />
      <circle cx="32" cy="38" r="10" fill="#f7fbff" />
      <circle cx="32" cy="22" r="8" fill="#f7fbff" />
      <circle cx="29" cy="21" r="1.4" fill="#1b2438" />
      <circle cx="35" cy="21" r="1.4" fill="#1b2438" />
      <polygon points="32,23 40,25 32,26" fill="#e07a2f" />
      <rect x="24" y="8" width="16" height="6" fill="#1b2438" />
      <path d="M22 40h20" stroke="#d64545" strokeWidth="3" />
    </svg>
  );
};
