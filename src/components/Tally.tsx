/**
 * The product's mark: hand-counted tally strokes. Up to four uprights, and the
 * fifth stroke crosses the bundle. Used in the wordmark, vote counts and empty
 * states so a count always looks like a count.
 */
export function Tally({ n, className, label }: { n: number; className?: string; label?: string }) {
  const strokes = Math.max(0, Math.min(5, n));
  return (
    <svg
      className={className ? `tally ${className}` : "tally"}
      viewBox="0 0 30 24"
      width="30"
      height="24"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {[0, 1, 2, 3].map((i) => (
        <line
          key={i}
          x1={5 + i * 6}
          y1={3}
          x2={4 + i * 6}
          y2={21}
          className={i < strokes ? "tally-on" : "tally-off"}
        />
      ))}
      <line x1={1} y1={17} x2={29} y2={6} className={strokes >= 5 ? "tally-on tally-cross" : "tally-off"} />
    </svg>
  );
}
