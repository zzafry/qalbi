import { LOGO_PATHS, LOGO_VIEWBOX } from './logo-paths'
import { SplashController } from './splash-controller'

// Runs before first paint: the splash is only for opening the app at home, once per session; deep links (a passport,
// a topic, staff pages) and reloads skip it.
const SKIP_SCRIPT = `try{if(location.pathname!=='/'||sessionStorage.getItem('qalbi-splash'))document.documentElement.classList.add('no-splash')}catch(e){}`

// First-open splash: the logo outline draws, then fills with colour, over the page while it loads. It is part of the
// static shell, so it paints at once; SplashController speeds it up when the page is already loaded and removes it.
// If scripts never run, CSS hides it after a few seconds.
export function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
      <div id="splash" className="splash" aria-hidden>
        <svg viewBox={LOGO_VIEWBOX}>
          {LOGO_PATHS.map((path, i) => (
            <path
              key={path.fill}
              d={path.d}
              fill={path.fill}
              stroke={path.fill}
              fillRule="evenodd"
              pathLength={1}
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </svg>
      </div>
      <SplashController />
    </>
  )
}
