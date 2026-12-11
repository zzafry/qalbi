import { LOGO_PATHS, LOGO_VIEWBOX } from './logo-paths'

// Seconds before the loader appears: a fast load finishes first and never flashes it.
const SHOW_AFTER = 0.4

type Props = { label?: string; overlay?: boolean }

// Loading screen: the logo's outline draws itself, then fills with its colours, and loops while the page loads.
// `overlay` covers the whole screen (e.g. while signing in) instead of filling the page. With reduced motion the logo
// just shows in full colour.
export function BrandLoader({ label = 'Memuatkan…', overlay = false }: Props) {
  const Tag = overlay ? 'div' : 'main'
  return (
    <Tag
      className={overlay ? 'brand-loader brand-loader-overlay' : 'page brand-loader'}
      aria-busy
      role="status"
      aria-label={label}
    >
      <svg viewBox={LOGO_VIEWBOX} aria-hidden>
        {LOGO_PATHS.map((path, i) => (
          <path
            key={path.fill}
            d={path.d}
            fill={path.fill}
            stroke={path.fill}
            fillRule="evenodd"
            pathLength={1}
            style={{ animationDelay: `${SHOW_AFTER + i * 0.12}s` }}
          />
        ))}
      </svg>
    </Tag>
  )
}
