/**
 * How many in-app pages are behind the current one in this tab.
 *
 * Back uses this to decide between "go back in history" (restores filters,
 * page and scroll) and "go to the parent page" (opened directly). It is kept
 * per history entry in sessionStorage, so it survives reloads and does not
 * depend on router internals.
 */
const STORAGE_KEY = 'apex_nav_depth';

let depths: Record<string, number> = {};
try {
  depths = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
} catch {
  depths = {};
}
let currentKey = 'default';

function persist() {
  try {
    const entries = Object.entries(depths);
    // Keep the map small: the last 200 entries are plenty
    if (entries.length > 200) depths = Object.fromEntries(entries.slice(-200));
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(depths));
  } catch {
    /* storage blocked: depth still works for this page load */
  }
}

/** Call on every location change with the router's location key and navigation type */
export function recordNavigation(key: string, type: 'PUSH' | 'REPLACE' | 'POP') {
  if (type === 'PUSH') depths[key] = (depths[currentKey] ?? 0) + 1;
  else if (type === 'REPLACE') depths[key] = depths[currentKey] ?? 0;
  else if (!(key in depths)) depths[key] = 0; // first load, or an entry we never saw
  currentKey = key;
  persist();
}

/** True when there is an earlier page from this site in the tab's history */
export const canGoBackInApp = () => (depths[currentKey] ?? 0) > 0;
