import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Kbd, MOD_KEY } from '../ui/IconButton';

/** True while the person is typing in a field — shortcuts must not fire then */
const isTyping = (el: Element | null) =>
  !!el &&
  (el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement ||
    (el as HTMLElement).isContentEditable);

interface ShortcutHandlers {
  openPalette: () => void;
  openHelp: () => void;
  /** "g" followed by a letter: go to a page */
  goTo: (letter: string) => boolean;
  /** Any dialog open? Then only Esc / Ctrl+K apply */
  blocked: boolean;
}

/**
 * Console keyboard shortcuts:
 *   Ctrl/⌘ + K or /   quick search
 *   ?                 list of shortcuts
 *   g then a letter   go to a page (g d dashboard, g c candidates …)
 *   Alt + ←           back (browser built-in)
 */
export function useConsoleShortcuts({ openPalette, openHelp, goTo, blocked }: ShortcutHandlers) {
  const pendingG = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
        return;
      }
      if (blocked || e.ctrlKey || e.metaKey || e.altKey || isTyping(document.activeElement)) return;

      if (pendingG.current !== null) {
        window.clearTimeout(pendingG.current);
        pendingG.current = null;
        if (goTo(e.key.toLowerCase())) e.preventDefault();
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        openPalette();
      } else if (e.key === '?') {
        e.preventDefault();
        openHelp();
      } else if (e.key.toLowerCase() === 'g') {
        pendingG.current = window.setTimeout(() => (pendingG.current = null), 1200);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPalette, openHelp, goTo, blocked]);
}

export interface ShortcutRow {
  keys: string[];
  label: string;
}

/** "?" dialog listing every shortcut available to this person */
export const ShortcutsDialog: React.FC<{ open: boolean; onClose: () => void; goRows: ShortcutRow[] }> = ({ open, onClose, goRows }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;

  const general: ShortcutRow[] = [
    { keys: [MOD_KEY, 'K'], label: 'Quick search: pages and people' },
    { keys: ['/'], label: 'Quick search (alternative)' },
    { keys: ['Alt', '←'], label: 'Back to the previous page' },
    { keys: ['?'], label: 'Show this list' },
    { keys: ['Esc'], label: 'Close a dialog' },
  ];

  const Section: React.FC<{ title: string; rows: ShortcutRow[] }> = ({ title, rows }) => (
    <div>
      <h3 className="text-[11px] uppercase tracking-wider text-slate-500 mb-2">{title}</h3>
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4 text-sm">
            <span className="text-slate-700">{r.label}</span>
            <span className="flex gap-1 flex-shrink-0">
              {r.keys.map((k, i) => (
                <React.Fragment key={k + i}>
                  {i > 0 && r.keys[0] === 'G' && <span className="text-[11px] text-slate-400 self-center">then</span>}
                  <Kbd>{k}</Kbd>
                </React.Fragment>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/40 flex items-center justify-center p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        className="w-full max-w-lg bg-white rounded-lg shadow-2xl border border-slate-200 p-6 space-y-5"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="shortcuts-title" className="text-xl">Keyboard shortcuts</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        <Section title="General" rows={general} />
        <Section title="Go to a page" rows={goRows} />
        <p className="text-[12px] text-slate-500">Shortcuts are ignored while you are typing in a field.</p>
      </div>
    </div>
  );
};
