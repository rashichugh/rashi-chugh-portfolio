export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <g fill="currentColor">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="32" cy="15" rx="9" ry="13" transform={`rotate(${angle} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="11" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="2.6" fill="var(--ink)" />
    </svg>
  );
}
