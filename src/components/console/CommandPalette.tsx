import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search, UserRound } from 'lucide-react';
import { fetchAllEmployees } from '../../services/db';
import type { EmployeeApplication } from '../../types';
import { Kbd } from '../ui/IconButton';
import { prefetchPath } from '../../app/routes/lazyPages';

export interface PaletteCommand {
  id: string;
  label: string;
  hint?: string;
  icon: React.ElementType;
  /** Keyboard shortcut shown on the right, e.g. ['G', 'C'] */
  keys?: string[];
  /** Navigate to this path… */
  to?: string;
  /** …or run this */
  run?: () => void;
  group: 'Go to' | 'Actions';
}

interface Props {
  open: boolean;
  onClose: () => void;
  commands: PaletteCommand[];
  /** Base path for candidate links: /admin or /staff */
  base: string;
}

type Row =
  | { kind: 'command'; cmd: PaletteCommand }
  | { kind: 'person'; e: EmployeeApplication };

let peopleCache: { at: number; list: EmployeeApplication[] } | null = null;

/** Quick search (Ctrl/⌘ + K): jump to any page or find a person by name, reference, PAN, passport, mobile or email. */
export const CommandPalette: React.FC<Props> = ({ open, onClose, commands, base }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [people, setPeople] = useState<EmployeeApplication[]>(peopleCache?.list ?? []);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // Load people once (refreshed if older than a minute)
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement;
    setQuery('');
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    if (!peopleCache || Date.now() - peopleCache.at > 60_000) {
      fetchAllEmployees().then((list) => {
        peopleCache = { at: Date.now(), list };
        setPeople(list);
      });
    }
    return () => returnFocus.current?.focus?.();
  }, [open]);

  const rows: Row[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cmds = commands.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint?.toLowerCase().includes(q));
    const out: Row[] = cmds.map((cmd) => ({ kind: 'command', cmd }));
    if (q.length >= 2) {
      const digits = q.replace(/\D/g, '');
      const matches = people.filter((e) => {
        const fields = [e.fullName, e.applicationId, e.idOrPassportNumber, e.email, e.india?.pan, e.jobTitle, e.india?.presentAddressParts?.city];
        if (fields.some((f) => f && f.toLowerCase().includes(q))) return true;
        return digits.length >= 4 && e.mobileNumber.replace(/\D/g, '').includes(digits);
      });
      matches.slice(0, 8).forEach((e) => out.push({ kind: 'person', e }));
    }
    return out;
  }, [query, commands, people]);

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted row visible
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const choose = (row: Row | undefined) => {
    if (!row) return;
    onClose();
    if (row.kind === 'person') navigate(`${base}/employees/${row.e.applicationId}`);
    else if (row.cmd.to) navigate(row.cmd.to);
    else row.cmd.run?.();
  };

  const onKeyDown = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setActive((i) => Math.min(rows.length - 1, i + 1));
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      choose(rows[active]);
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      onClose();
    }
  };

  const heading = (i: number) => {
    const r = rows[i];
    const label = r.kind === 'person' ? 'People' : r.cmd.group;
    const prev = rows[i - 1];
    const prevLabel = prev ? (prev.kind === 'person' ? 'People' : prev.cmd.group) : null;
    return label !== prevLabel ? label : null;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/40 flex items-start justify-center p-4 pt-[12vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick search"
        className="w-full max-w-xl bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 px-4 border-b border-slate-200">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Go to a page, or search a name, reference, PAN, passport or mobile…"
            className="flex-1 h-12 text-sm bg-transparent outline-none placeholder:text-slate-400"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={rows[active] ? `palette-row-${active}` : undefined}
          />
          <Kbd>Esc</Kbd>
        </div>

        <ul id="palette-list" ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto py-2">
          {rows.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">No matches.</li>}
          {rows.map((r, i) => {
            const h = heading(i);
            const selected = i === active;
            return (
              <React.Fragment key={r.kind === 'person' ? r.e.applicationId : r.cmd.id}>
                {h && <li className="px-4 pt-2 pb-1 text-[11px] uppercase tracking-wider text-slate-400" role="presentation">{h}</li>}
                <li
                  id={`palette-row-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => {
                    setActive(i);
                    if (r.kind === 'command' && r.cmd.to) prefetchPath(r.cmd.to);
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(r)}
                  className={`mx-2 px-3 py-2 rounded-md flex items-center gap-3 cursor-pointer ${selected ? 'bg-blue-50' : ''}`}
                >
                  {r.kind === 'person' ? (
                    <>
                      <UserRound className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-slate-900 truncate">{r.e.fullName}</span>
                        <span className="block text-[12px] text-slate-500 truncate">
                          <span className="font-mono">{r.e.applicationId}</span> · {r.e.jobTitle} · {r.e.status}
                        </span>
                      </span>
                    </>
                  ) : (
                    <>
                      <r.cmd.icon className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden />
                      <span className="flex-1 text-sm text-slate-900">{r.cmd.label}</span>
                      {r.cmd.keys && (
                        <span className="flex gap-1">{r.cmd.keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>
                      )}
                    </>
                  )}
                  {selected && <CornerDownLeft className="w-3.5 h-3.5 text-slate-400" aria-hidden />}
                </li>
              </React.Fragment>
            );
          })}
        </ul>

        <div className="px-4 py-2 border-t border-slate-200 bg-slate-50 flex items-center gap-4 text-[11px] text-slate-500">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          <span className="flex items-center gap-1"><Kbd>Enter</Kbd> open</span>
          <span className="flex items-center gap-1"><Kbd>?</Kbd> all shortcuts</span>
        </div>
      </div>
    </div>
  );
};
