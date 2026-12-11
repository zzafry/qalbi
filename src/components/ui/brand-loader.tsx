import { LOGO_PATHS, LOGO_VIEWBOX } from './logo-paths'

// Loading screen: the logo's outline draws itself, then fills with its colours, and loops while the page loads.
// With reduced motion the logo just shows in full colour.
export function BrandLoader({ label = 'Memuatkan…' }: { label?: string }) {
  return (
    <main className="page brand-loader" aria-busy role="status" aria-label={label}>
      <svg viewBox={LOGO_VIEWBOX} aria-hidden>
        {LOGO_PATHS.map((path, i) => (
          <path
            key={path.fill}
            d={path.d}
            fill={path.fill}
            stroke={path.fill}
            fillRule="evenodd"
            pathLength={1}
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </svg>
    </main>
  )
}
