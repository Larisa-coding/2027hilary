const FLAKES = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${(index * 53) % 100}%`,
  delay: `${(index % 9) * 0.45}s`,
  duration: `${9 + (index % 6)}s`,
  size: 3 + (index % 4),
  opacity: 0.35 + (index % 5) * 0.1,
}));

export const Snowfall = () => (
  <div className="snowfall" aria-hidden="true">
    {FLAKES.map((flake) => (
      <span
        key={flake.id}
        className="flake"
        style={{
          left: flake.left,
          animationDelay: flake.delay,
          animationDuration: flake.duration,
          width: flake.size,
          height: flake.size,
          opacity: flake.opacity,
        }}
      />
    ))}
  </div>
);
