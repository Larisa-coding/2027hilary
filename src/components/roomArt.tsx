type ArtProps = {
  showNote?: boolean;
  showGift?: boolean;
};

export const SofaArt = () => (
  <svg viewBox="0 0 220 130" aria-hidden="true">
    <rect x="10" y="48" width="200" height="62" rx="18" fill="#8f3d4a" />
    <rect x="22" y="34" width="176" height="28" rx="12" fill="#a84b58" />
    <rect x="30" y="56" width="46" height="32" rx="8" fill="#f3e6cf" />
    <rect x="86" y="58" width="46" height="30" rx="8" fill="#fff8ee" />
    <rect x="142" y="56" width="46" height="32" rx="8" fill="#e7d3b0" />
    <rect x="18" y="104" width="16" height="16" rx="3" fill="#5c3a24" />
    <rect x="186" y="104" width="16" height="16" rx="3" fill="#5c3a24" />
  </svg>
);

export const TableArt = ({ showNote = true }: ArtProps) => (
  <svg viewBox="0 0 200 120" aria-hidden="true">
    <rect x="16" y="34" width="168" height="18" rx="4" fill="#c48a55" />
    <rect x="28" y="52" width="12" height="48" fill="#8b5a34" />
    <rect x="160" y="52" width="12" height="48" fill="#8b5a34" />
    <rect x="70" y="70" width="60" height="8" fill="#6b4226" />
    {showNote && (
      <g transform="rotate(-8 100 30)">
        <rect x="78" y="8" width="44" height="32" rx="3" fill="#fff8e4" />
        <path d="M84 18h30M84 24h24M84 30h18" stroke="#c4b48a" strokeWidth="2" />
      </g>
    )}
  </svg>
);

export const TvArt = () => (
  <svg viewBox="0 0 180 120" aria-hidden="true">
    <rect x="18" y="16" width="144" height="86" rx="8" fill="#1c2433" />
    <rect x="28" y="26" width="124" height="66" fill="#16324f" />
    <circle cx="78" cy="62" r="10" fill="#f7fbff" />
    <circle cx="78" cy="50" r="7" fill="#f7fbff" />
    <rect x="96" y="48" width="36" height="22" fill="#1e6b45" />
    <circle cx="70" cy="78" r="3" fill="#e6c15a" />
    <rect x="78" y="102" width="24" height="8" fill="#2a241c" />
  </svg>
);

export const RoomTreeArt = () => (
  <svg viewBox="0 0 140 160" aria-hidden="true">
    <polygon points="70,8 120,58 20,58" fill="#1e6b45" />
    <polygon points="70,40 128,96 12,96" fill="#2f9a62" />
    <polygon points="70,74 134,132 6,132" fill="#187247" />
    <rect x="58" y="132" width="24" height="22" fill="#6b4226" />
    <polygon points="70,2 75,14 65,14" fill="#e6c15a" />
    <circle cx="52" cy="70" r="5" fill="#d64545" />
    <circle cx="90" cy="96" r="5" fill="#ffd78a" />
    <circle cx="60" cy="112" r="5" fill="#f4fbff" />
  </svg>
);

export const BookshelfArt = () => (
  <svg viewBox="0 0 140 180" aria-hidden="true">
    <rect x="12" y="8" width="116" height="164" rx="6" fill="#6b4226" />
    <rect x="20" y="16" width="100" height="44" fill="#f3e6cf" />
    <rect x="24" y="20" width="10" height="36" fill="#d64545" />
    <rect x="36" y="20" width="12" height="36" fill="#1e6b45" />
    <rect x="50" y="24" width="10" height="32" fill="#2f6f9a" />
    <rect x="62" y="20" width="14" height="36" fill="#e6c15a" />
    <rect x="78" y="22" width="10" height="34" fill="#8f3d4a" />
    <rect x="90" y="20" width="12" height="36" fill="#315a8a" />
    <rect x="104" y="26" width="10" height="30" fill="#c47b4a" />
    <rect x="20" y="68" width="100" height="44" fill="#f3e6cf" />
    <rect x="26" y="74" width="18" height="32" fill="#9a3030" />
    <rect x="48" y="74" width="14" height="32" fill="#1e6b45" />
    <rect x="66" y="78" width="16" height="28" fill="#e6c15a" />
    <rect x="86" y="74" width="12" height="32" fill="#2f6f9a" />
    <rect x="20" y="120" width="100" height="42" fill="#efe0c8" />
    <rect x="30" y="128" width="28" height="26" fill="#d7f3ff" />
    <rect x="66" y="132" width="22" height="20" fill="#8f3d4a" />
    <circle cx="96" cy="140" r="10" fill="#e6c15a" />
  </svg>
);

export const ArmchairArt = () => (
  <svg viewBox="0 0 180 150" aria-hidden="true">
    <rect x="18" y="40" width="144" height="78" rx="20" fill="#1e6b45" />
    <rect x="8" y="48" width="28" height="70" rx="12" fill="#187247" />
    <rect x="144" y="48" width="28" height="70" rx="12" fill="#187247" />
    <path d="M36 58h108v36H70c-16 0-28-8-34-18z" fill="#f3e6cf" />
    <rect x="48" y="46" width="36" height="24" rx="8" fill="#fff8ee" />
    <rect x="40" y="112" width="16" height="22" fill="#5c3a24" />
    <rect x="124" y="112" width="16" height="22" fill="#5c3a24" />
  </svg>
);

export const WindowArt = () => (
  <svg viewBox="0 0 180 160" aria-hidden="true">
    <rect x="18" y="10" width="144" height="140" rx="8" fill="#1b2438" />
    <rect x="30" y="22" width="56" height="52" fill="#16324f" />
    <rect x="94" y="22" width="56" height="52" fill="#1a3d62" />
    <rect x="30" y="82" width="56" height="52" fill="#1a3d62" />
    <rect x="94" y="82" width="56" height="52" fill="#16324f" />
    <circle cx="52" cy="40" r="8" fill="#fff4c8" />
    <circle cx="70" cy="100" r="3" fill="#f7fbff" />
    <circle cx="110" cy="46" r="2" fill="#f7fbff" />
    <circle cx="124" cy="96" r="3" fill="#f7fbff" />
    <path d="M90 22v112M30 78h120" stroke="#d7e4f2" strokeWidth="4" />
  </svg>
);

export const SillArt = ({ showGift = false }: ArtProps) => (
  <svg viewBox="0 0 180 80" aria-hidden="true">
    <rect x="8" y="28" width="164" height="18" rx="4" fill="#f7f1e6" />
    <rect x="8" y="44" width="164" height="8" fill="#e4d3b4" />
    <rect x="22" y="16" width="18" height="16" rx="3" fill="#c46a4a" />
    <circle cx="28" cy="14" r="8" fill="#2f9a62" />
    <circle cx="38" cy="16" r="6" fill="#1e6b45" />
    {showGift && (
      <g>
        <rect x="108" y="6" width="40" height="26" rx="3" fill="#d64545" />
        <rect x="124" y="6" width="8" height="26" fill="#f3e2a4" />
        <rect x="108" y="16" width="40" height="6" fill="#f3e2a4" />
        <circle cx="128" cy="6" r="5" fill="#e6c15a" />
      </g>
    )}
  </svg>
);

export const PlantsArt = () => (
  <svg viewBox="0 0 140 120" aria-hidden="true">
    <rect x="28" y="62" width="36" height="40" rx="4" fill="#c46a4a" />
    <ellipse cx="46" cy="48" rx="22" ry="28" fill="#1e6b45" />
    <ellipse cx="34" cy="58" rx="12" ry="16" fill="#2f9a62" />
    <rect x="82" y="70" width="30" height="32" rx="4" fill="#8f3d4a" />
    <ellipse cx="97" cy="52" rx="16" ry="24" fill="#187247" />
    <ellipse cx="112" cy="64" rx="10" ry="14" fill="#3caa6a" />
  </svg>
);

export const WardrobeArt = () => (
  <svg viewBox="0 0 140 180" aria-hidden="true">
    <rect x="16" y="10" width="108" height="158" rx="6" fill="#6b4226" />
    <rect x="24" y="20" width="42" height="130" fill="#8b5a34" />
    <rect x="74" y="20" width="42" height="130" fill="#7a4e2e" />
    <circle cx="60" cy="86" r="4" fill="#e6c15a" />
    <circle cx="80" cy="86" r="4" fill="#e6c15a" />
    <rect x="28" y="28" width="34" height="28" fill="#1a3d62" />
    <path d="M32 40h26" stroke="#d7f3ff" strokeWidth="2" />
  </svg>
);

export const ShelvesArt = () => (
  <svg viewBox="0 0 120 140" aria-hidden="true">
    <rect x="10" y="16" width="100" height="10" fill="#c48a55" />
    <rect x="10" y="64" width="100" height="10" fill="#c48a55" />
    <rect x="10" y="112" width="100" height="10" fill="#c48a55" />
    <rect x="18" y="28" width="16" height="34" fill="#2f6f9a" />
    <rect x="40" y="36" width="18" height="26" fill="#d64545" />
    <circle cx="78" cy="44" r="12" fill="#e6c15a" />
    <rect x="22" y="78" width="22" height="30" rx="4" fill="#1e6b45" />
    <rect x="52" y="84" width="20" height="24" fill="#8f3d4a" />
    <rect x="80" y="80" width="16" height="28" fill="#ffd78a" />
  </svg>
);

export const LampsArt = () => (
  <svg viewBox="0 0 150 140" aria-hidden="true">
    <rect x="28" y="46" width="6" height="70" fill="#2a241c" />
    <polygon points="8,48 54,48 44,16 18,16" fill="#f3e6cf" />
    <ellipse className="glow-win" cx="31" cy="50" rx="20" ry="8" fill="#ffd78a" />
    <rect x="96" y="36" width="6" height="80" fill="#2a241c" />
    <ellipse cx="99" cy="34" rx="22" ry="12" fill="#fff8ee" />
    <ellipse className="glow-win" cx="99" cy="40" rx="16" ry="6" fill="#ffb347" />
    <rect x="16" y="116" width="34" height="8" rx="2" fill="#1b2438" />
    <rect x="82" y="116" width="36" height="8" rx="2" fill="#1b2438" />
  </svg>
);
