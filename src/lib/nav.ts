// The tab to highlight for a pathname: the longest tab href that is the path itself or one of its parent folders,
// so /teacher/child/3 highlights /teacher and /teacher/logbook highlights /teacher/logbook. null when none matches.
export function activeTab(pathname: string, hrefs: string[]): string | null {
  let best: string | null = null
  for (const href of hrefs) {
    const matches = pathname === href || pathname.startsWith(`${href}/`)
    if (matches && (best === null || href.length > best.length)) best = href
  }
  return best
}
