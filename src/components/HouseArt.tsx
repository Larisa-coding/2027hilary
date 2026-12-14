type Face = { top: string; left: string; right: string; glow?: boolean };

const Cube = ({ x, y, s, top, left, right, glow }: Face & { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <polygon className={glow ? 'glow-win' : undefined} points={`0,${-s} ${s},${-s / 2} 0,0 ${-s},${-s / 2}`} fill={top} />
    <polygon points={`${-s},${-s / 2} 0,0 0,${s} ${-s},${s / 2}`} fill={left} />
    <polygon points={`${s},${-s / 2} 0,0 0,${s} ${s},${s / 2}`} fill={right} />
  </g>
);

const stone: Face = { top: '#c5d4e2', left: '#7d92a6', right: '#55697c' };
const wood: Face = { top: '#d7a15c', left: '#a56b32', right: '#7a4c22' };
const snow: Face = { top: '#f7fbff', left: '#d5e6f2', right: '#b7c9d8' };
const plaster: Face = { top: '#f7f4ee', left: '#e7e2d8', right: '#cfc6b8' };
const roof: Face = { top: '#e25b5b', left: '#9a3030', right: '#7a2424' };
const night: Face = { top: '#1a3358', left: '#16324f', right: '#10243c' };
const door: Face = { top: '#4a3020', left: '#3a2418', right: '#2a1a12' };
const glow: Face = { top: '#ffe7a8', left: '#ffb347', right: '#e08a2a', glow: true };

const build = (
  cols: number,
  rows: number,
  levels: number,
  ox: number,
  oy: number,
  s: number,
  paint: (col: number, row: number, level: number) => Face | null,
) => {
  const nodes = [];
  for (let level = 0; level < levels; level += 1) {
    for (let row = rows - 1; row >= 0; row -= 1) {
      for (let col = 0; col < cols; col += 1) {
        const face = paint(col, row, level);
        if (!face) continue;
        nodes.push(
          <Cube
            key={`${col}-${row}-${level}`}
            x={ox + (col - row) * s}
            y={oy + (col + row) * (s / 2) - level * s}
            s={s}
            {...face}
          />,
        );
      }
    }
  }
  return nodes;
};

export const BlockHouseArt = () => {
  const s = 16;
  const ox = 168;
  const oy = 150;
  const chimney = { x: ox + (4 - 2) * s, y: oy + (4 + 2) * (s / 2) - 4 * s };
  const torch = { x: ox + (4 - 0) * s, y: oy + (4 + 0) * (s / 2) - 1 * s };
  return (
    <svg viewBox="90 70 200 170" aria-hidden="true">
      {build(5, 3, 5, ox, oy, s, (col, row, level) => {
        if (level === 4) return col === 4 && row === 2 ? stone : null;
        if (level === 3) return snow;
        if (row === 0 && col === 2 && level < 2) return door;
        if (row === 0 && level === 2 && (col === 1 || col === 3)) return glow;
        if (level === 0) return stone;
        return wood;
      })}
      <g transform={`translate(${torch.x} ${torch.y - 6})`}>
        <rect x="-2" y="0" width="4" height="16" fill="#5c3a22" />
        <ellipse className="glow-win" cx="0" cy="-2" rx="7" ry="5" fill="#ffd27a" />
      </g>
      <path
        d={`M${chimney.x} ${chimney.y - s - 4}c6-12 3-14-2-4`}
        stroke="#d5e4f8"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
};

export const ArenaArt = () => (
  <svg viewBox="0 0 320 230" aria-hidden="true">
    {build(6, 2, 2, 168, 78, 14, (_col, row, level) => (row === 1 || level === 1 ? night : null))}
    <rect x="78" y="18" width="5" height="48" fill="#e7eef8" />
    <rect x="236" y="18" width="5" height="48" fill="#e7eef8" />
    <ellipse className="glow-win" cx="80" cy="16" rx="14" ry="8" fill="#fff1c4" />
    <ellipse className="glow-win" cx="238" cy="16" rx="14" ry="8" fill="#fff1c4" />
    <polygon points="160,78 300,148 160,214 20,148" fill="#e7f7ff" />
    <polygon points="20,148 160,214 160,228 20,162" fill="#b9d7ea" />
    <polygon points="160,214 300,148 300,162 160,228" fill="#8eb4cc" />
    <polygon points="160,78 300,148 160,214 20,148" fill="none" stroke="#c44545" strokeWidth="8" />
    <line x1="160" y1="104" x2="160" y2="196" stroke="#c44545" strokeWidth="3" />
    <line x1="78" y1="128" x2="118" y2="148" stroke="#2f6fbf" strokeWidth="3" />
    <line x1="202" y1="148" x2="242" y2="128" stroke="#2f6fbf" strokeWidth="3" />
    <ellipse cx="160" cy="150" rx="26" ry="14" fill="none" stroke="#f7fbff" strokeWidth="2" />
    <path d="M48 142l16 8v18l-16-8z" fill="none" stroke="#f7fbff" strokeWidth="2.5" />
    <path d="M272 142l-16 8v18l16-8z" fill="none" stroke="#f7fbff" strokeWidth="2.5" />
  </svg>
);

export const SchoolArt = () => {
  const s = 15;
  const ox = 160;
  const oy = 156;
  const bell = { x: ox + (2 - 1) * s, y: oy + (2 + 1) * (s / 2) - 4 * s };
  return (
    <svg viewBox="70 40 200 180" aria-hidden="true">
      {build(5, 3, 5, ox, oy, s, (col, row, level) => {
        if (level === 4) return col === 2 && row === 1 ? plaster : null;
        if (level === 3) return roof;
        if (row === 0 && col === 2 && level < 2) return door;
        if (row === 0 && level > 0 && (col === 1 || col === 3)) return glow;
        return plaster;
      })}
      <circle cx={bell.x} cy={bell.y - 2} r="4" fill="#e6c15a" />
    </svg>
  );
};

export const MemoryHouseArt = () => (
  <svg viewBox="70 40 200 180" aria-hidden="true">
    {build(4, 3, 4, 156, 150, 16, (col, row, level) => {
      if (level === 3) return snow;
      if (row === 0 && col === 1 && level < 2) return door;
      if (row === 0 && level === 1 && (col === 0 || col === 2)) return glow;
      return plaster;
    })}
    <rect x="168" y="78" width="22" height="28" rx="3" fill="#16325a" />
    <rect x="194" y="78" width="22" height="28" rx="3" fill="#f4fbff" />
    <path d="M205 88l3 6 6 1-5 3 2 6-6-4-6 4 2-6-5-3 6-1z" fill="#e6c15a" />
  </svg>
);

export const SecretHouseArt = () => {
  const s = 16;
  const ox = 156;
  const oy = 148;
  const chimney = { x: ox + (3 - 2) * s, y: oy + (3 + 2) * (s / 2) - 3 * s };
  const wreath = { x: ox + (1 - 0) * s, y: oy + (1 + 0) * (s / 2) - s };
  return (
    <svg viewBox="70 50 190 170" aria-hidden="true">
      {build(4, 3, 4, ox, oy, s, (col, row, level) => {
        if (level === 3) return col === 3 && row === 2 ? stone : null;
        if (level === 2) return snow;
        if (row === 0 && col === 1 && level < 2) return door;
        if (row === 0 && level === 1 && (col === 0 || col === 2)) return glow;
        return wood;
      })}
      <path
        d={`M${chimney.x} ${chimney.y - s - 2}c7-14 3-16-2-5`}
        stroke="#d5e4f8"
        strokeWidth="3"
        fill="none"
      />
      <circle cx={wreath.x - 6} cy={wreath.y} r="6" fill="#1e6b45" />
      <path
        d={`M${wreath.x - 6} ${wreath.y - 5}c3 3 3 6 0 8`}
        stroke="#d64545"
        strokeWidth="1.6"
        fill="none"
      />
    </svg>
  );
};

export const TreeArt = () => (
  <svg viewBox="0 0 200 260" aria-hidden="true">
    <ellipse cx="100" cy="246" rx="70" ry="12" fill="#c5d8e8" />
    <polygon points="100,18 162,92 38,92" fill="#145c38" />
    <polygon points="100,58 176,140 24,140" fill="#1e6b45" />
    <polygon points="100,104 188,196 12,196" fill="#187247" />
    <polygon points="70,70 92,78 78,60" fill="#f7fbff" />
    <polygon points="120,120 148,132 128,108" fill="#f4fbff" />
    <polygon points="60,168 88,180 70,156" fill="#f7fbff" />
    <rect x="84" y="196" width="32" height="40" fill="#6b4226" />
    <polygon points="100,4 108,22 92,22" fill="#e6c15a" />
    <circle cx="78" cy="100" r="7" fill="#d64545" />
    <circle cx="128" cy="128" r="7" fill="#e6c15a" />
    <circle cx="86" cy="162" r="7" fill="#f4fbff" />
    <circle cx="132" cy="176" r="7" fill="#d64545" />
  </svg>
);

export const SnowmanArt = () => (
  <svg viewBox="0 0 100 150" aria-hidden="true">
    <ellipse cx="50" cy="142" rx="36" ry="8" fill="#c5d8e8" />
    <circle cx="50" cy="112" r="28" fill="#f7fbff" />
    <circle cx="50" cy="72" r="20" fill="#f7fbff" />
    <circle cx="50" cy="42" r="16" fill="#f7fbff" />
    <circle cx="44" cy="40" r="2" fill="#1b2438" />
    <circle cx="56" cy="40" r="2" fill="#1b2438" />
    <polygon points="50,44 70,48 50,50" fill="#e07a2f" />
    <rect x="34" y="18" width="32" height="8" fill="#1b2438" />
    <rect x="40" y="6" width="20" height="14" fill="#1b2438" />
    <path d="M28 78h44" stroke="#d64545" strokeWidth="5" />
    <circle cx="50" cy="70" r="2" fill="#1b2438" />
    <circle cx="50" cy="82" r="2" fill="#1b2438" />
  </svg>
);

export const SledArt = () => (
  <svg viewBox="0 0 150 80" aria-hidden="true">
    <path d="M18 58c20 10 90 10 114-6" stroke="#e6c15a" strokeWidth="4" fill="none" />
    <path d="M28 50h96l-10 14H38z" fill="#d64545" />
    <rect x="48" y="28" width="22" height="18" fill="#2f9a62" />
    <rect x="74" y="24" width="26" height="22" fill="#e6c15a" />
    <path d="M61 24v22M87 24v22" stroke="#f7fbff" strokeWidth="3" />
  </svg>
);

export const GiftsArt = () => (
  <svg viewBox="0 0 140 90" aria-hidden="true">
    <rect x="8" y="36" width="40" height="36" fill="#d64545" />
    <rect x="24" y="36" width="8" height="36" fill="#f4e2a8" />
    <rect x="8" y="48" width="40" height="8" fill="#f4e2a8" />
    <rect x="52" y="24" width="46" height="48" fill="#1e6b45" />
    <rect x="70" y="24" width="8" height="48" fill="#e6c15a" />
    <rect x="52" y="42" width="46" height="8" fill="#e6c15a" />
    <rect x="102" y="44" width="28" height="28" fill="#e6c15a" />
    <rect x="112" y="44" width="6" height="28" fill="#d64545" />
  </svg>
);

export const LampArt = () => (
  <svg viewBox="0 0 70 150" aria-hidden="true">
    <ellipse cx="35" cy="48" rx="28" ry="16" fill="#ffd78a" opacity="0.35" />
    <rect x="31" y="44" width="8" height="86" fill="#2a241c" />
    <polygon points="8,46 62,46 50,12 20,12" fill="#243656" />
    <ellipse className="glow-win" cx="35" cy="48" rx="18" ry="8" fill="#ffd27a" />
    <ellipse cx="35" cy="136" rx="16" ry="6" fill="#1b2438" />
  </svg>
);
