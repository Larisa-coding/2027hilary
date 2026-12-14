import type { RewardId } from '../types';

type RewardArtProps = {
  id: RewardId;
};

export const RewardArt = ({ id }: RewardArtProps) => {
  if (id === 'diamond') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <polygon points="40,4 70,28 40,76 10,28" fill="#7ee7ff" />
        <polygon points="40,4 70,28 40,32 10,28" fill="#e7fbff" />
        <polygon points="40,32 70,28 40,76" fill="#2fbfd8" />
        <polygon points="40,32 10,28 40,76" fill="#59d6ee" />
      </svg>
    );
  }

  if (id === 'puck') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <ellipse cx="40" cy="46" rx="30" ry="14" fill="#8a6a12" />
        <ellipse cx="40" cy="36" rx="30" ry="14" fill="#f0d36a" />
        <ellipse cx="40" cy="36" rx="16" ry="7" fill="#fff4c8" />
        <path d="M40 30l2 6 6 1-5 3 2 6-5-4-5 4 2-6-5-3 6-1z" fill="#a56b12" />
      </svg>
    );
  }

  if (id === 'snowflake') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <polygon points="40,6 46,34 74,40 46,46 40,74 34,46 6,40 34,34" fill="#e7fbff" />
        <polygon points="40,16 58,40 40,28 22,40" fill="#9ee7ff" />
        <circle cx="40" cy="40" r="8" fill="#7ee7ff" />
      </svg>
    );
  }

  if (id === 'book') {
    return (
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d="M14 18h24c6 0 10 4 10 10v36c-6-4-12-4-18-2H14z" fill="#1e6b45" />
        <path d="M66 18H42c-6 0-10 4-10 10v36c6-4 12-4 18-2h16z" fill="#2f9a62" />
        <path d="M40 28v32" stroke="#e6c15a" strokeWidth="3" />
        <polygon points="40,24 43,32 52,32 45,37 48,46 40,41 32,46 35,37 28,32 37,32" fill="#ffd78a" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <rect x="16" y="34" width="48" height="36" rx="4" fill="#d64545" />
      <rect x="36" y="34" width="8" height="36" fill="#f3e2a4" />
      <rect x="16" y="46" width="48" height="8" fill="#f3e2a4" />
      <rect x="14" y="26" width="52" height="12" rx="3" fill="#b73333" />
      <circle cx="40" cy="24" r="6" fill="#e6c15a" />
    </svg>
  );
};
