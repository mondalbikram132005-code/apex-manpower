import React, { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { recordNavigation } from './routes/navDepth';

// ---------------------------------------------------------------------------
// Scroll behaviour
//   • Clicking a link (new page)  → start at the top
//   • Back / Forward              → return to where you were on that page
//   • Link with #anchor           → scroll to the anchor
// Works for the window (public site) and the console's scrolling <main>.
// ---------------------------------------------------------------------------
type Saved = { win: number; main: number };
const savedScroll = new Map<string, Saved>();
const consoleMain = () => document.querySelector<HTMLElement>('main[data-scroll-root]');

/** Key of the history entry currently on screen */
let activeKey = 'default';
const saveScroll = () => savedScroll.set(activeKey, { win: window.scrollY, main: consoleMain()?.scrollTop ?? 0 });

// Registered at module load — before the router's own listener — so the browser's
// Back/Forward always records the position of the page being left, not the next one.
// Clicks and key presses also record it (scroll events are not delivered in hidden tabs).
if (typeof window !== 'undefined') {
  const opts = { passive: true, capture: true } as const;
  window.addEventListener('popstate', saveScroll);
  window.addEventListener('scroll', saveScroll, { passive: true });
  document.addEventListener('scroll', saveScroll, opts);
  document.addEventListener('click', saveScroll, opts);
  document.addEventListener('keydown', saveScroll, opts);
}

export const ScrollManager: React.FC = () => {
  const location = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(location.key);

  useLayoutEffect(() => {
    const previousKey = keyRef.current;
    keyRef.current = location.key;
    activeKey = location.key;
    recordNavigation(location.key, navType);

    // Same page, address updated in place (filters, search, page number): keep the position
    if (navType === 'REPLACE') {
      const kept = savedScroll.get(previousKey);
      if (kept) savedScroll.set(location.key, kept);
      return;
    }
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
      return;
    }
    const target = navType === 'POP' ? savedScroll.get(location.key) : undefined;
    if (!target) {
      window.scrollTo(0, 0);
      const m = consoleMain();
      if (m) m.scrollTop = 0;
      return;
    }

    // Back / Forward: the page may still be loading its code or data, so re-apply the
    // position whenever the content grows, until it sticks (max 3 s, or until the person scrolls).
    const apply = () => {
      const m = consoleMain();
      window.scrollTo(0, target.win);
      if (m) m.scrollTop = target.main;
      return Math.abs(window.scrollY - target.win) < 2 && (!m || Math.abs(m.scrollTop - target.main) < 2);
    };
    if (apply()) return;

    const observer = new ResizeObserver(() => apply() && stop());
    observer.observe(document.body);
    const m = consoleMain();
    if (m) Array.from(m.children).forEach((c) => observer.observe(c));
    // Size changes are not reported in hidden tabs, so also retry on a timer
    const poll = window.setInterval(() => apply() && stop(), 100);
    const timer = window.setTimeout(() => stop(), 3000);
    const userTookOver = () => stop();
    const userEvents = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
    userEvents.forEach((ev) => window.addEventListener(ev, userTookOver, { passive: true, capture: true }));
    function stop() {
      observer.disconnect();
      window.clearInterval(poll);
      window.clearTimeout(timer);
      userEvents.forEach((ev) => window.removeEventListener(ev, userTookOver, { capture: true } as EventListenerOptions));
    }
    return stop;
  }, [location.key, location.hash, navType]);

  return null;
};
