import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ChemistryRow {
  param: string;
  value: string;
}

export interface ChemistryLedgerTab {
  id: string;
  label: string;
  name: string;
  curveLabel: string;
  curvePath: string;
  referencePath?: string;
  rows: ChemistryRow[];
}

export interface InteractiveTabsProps {
  tabs?: ChemistryLedgerTab[];
  defaultActiveIndex?: number;
  onTabChange?: (tab: ChemistryLedgerTab, index: number) => void;
}

const DEFAULT_TABS: ChemistryLedgerTab[] = [
  {
    id: 'dev',
    label: '01 显影 DEV',
    name: '中灰显影液 · D-76 原液配方',
    curveLabel: 'H&D CURVE · LINEAR',
    curvePath: 'M14 64 C38 62, 56 44, 78 26 C92 15, 102 12, 112 11',
    rows: [
      { param: '液温 TEMP', value: '20.0°C ±0.2' },
      { param: '稀释 DILUTION', value: '1 + 9' },
      { param: '搅动 AGITATION', value: '每 30s 翻槽 5s' },
    ],
  },
  {
    id: 'fix',
    label: '02 定影 FIX',
    name: '双浴快速定影 · 无酸收藏级',
    curveLabel: 'HALIDE CLEARANCE',
    curvePath: 'M14 16 C32 42, 56 58, 112 63',
    rows: [
      { param: '液温 TEMP', value: '20.0°C ±0.5' },
      { param: '稀释 DILUTION', value: '1 + 4' },
      { param: '时长 TIME', value: '60s + 60s 双槽' },
    ],
  },
  {
    id: 'toner',
    label: '03 硒调 TONER',
    name: 'KRST 硒调色 · 极黑深度强化',
    curveLabel: 'D-MAX TOE BOOST',
    curvePath: 'M14 64 C32 63, 48 52, 66 28 C82 11, 98 9, 112 8',
    referencePath: 'M14 64 C38 62, 56 44, 78 26 C92 15, 102 12, 112 11',
    rows: [
      { param: '液温 TEMP', value: '22.0°C ±0.3' },
      { param: '稀释 DILUTION', value: '1 + 19' },
      { param: '密度增益 GAIN', value: '+0.18 D-MAX' },
    ],
  },
];

const STYLES = `
.k12-chem-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-chem-root *, .k12-chem-root *::before, .k12-chem-root *::after {
  box-sizing: border-box;
}
.k12-chem-list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface-recessed, #e7e7e2);
}
.k12-chem-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 3px;
  background-color: var(--k12-accent, #111111);
  pointer-events: none;
  transition: transform 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    width 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    opacity 0.16s ease;
}
.k12-chem-tab {
  appearance: none;
  border: none;
  border-right: 1px solid var(--k12-border, #d0d0ca);
  border-radius: 0;
  background-color: transparent;
  color: var(--k12-muted, #52524e);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 10px 6px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  transition: background-color 0.18s ease, color 0.18s ease;
}
.k12-chem-tab:last-child { border-right: none; }
.k12-chem-tab:hover { color: var(--k12-accent, #111111); }
.k12-chem-tab[aria-selected='true'] {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
}
.k12-chem-tab:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: -2px;
}
.k12-chem-panel {
  border: 1px solid var(--k12-accent, #111111);
  border-top: none;
  background-color: var(--k12-surface, #fbfbf9);
  padding: 12px;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}
.k12-chem-panel[hidden] { display: none; }
.k12-chem-name {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--k12-accent, #111111);
}
.k12-chem-table {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
}
.k12-chem-table tr { border-top: 1px solid var(--k12-border, #d0d0ca); }
.k12-chem-table th {
  text-align: left;
  font-weight: 500;
  color: var(--k12-muted, #52524e);
  padding: 4px 0;
}
.k12-chem-table td {
  text-align: right;
  font-weight: 700;
  color: var(--k12-text, #151514);
  padding: 4px 0;
}
.k12-chem-curve-box {
  border: 1px solid var(--k12-border, #d0d0ca);
  background-color: var(--k12-bg, #f4f4f2);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.k12-chem-curve-cap {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 9px;
  letter-spacing: 0.08em;
  color: var(--k12-muted, #52524e);
}
.k12-chem-curve-svg {
  width: 100%;
  height: 76px;
  display: block;
}
@media (max-width: 440px) {
  .k12-chem-root { padding: 10px; }
  .k12-chem-panel { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-chem-root *, .k12-chem-root *::before, .k12-chem-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampChemIdx(raw: number | undefined, len: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function InteractiveTabs({
  tabs,
  defaultActiveIndex = 0,
  onTabChange,
}: InteractiveTabsProps = {}) {
  const safeTabs = tabs && tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [idx, setIdx] = useState(() => clampChemIdx(defaultActiveIndex, safeTabs.length));
  const [barRect, setBarRect] = useState({ left: 0, width: 0, ready: false });

  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const bounded = Math.min(Math.max(0, idx), safeTabs.length - 1);

  const syncBar = useCallback(() => {
    const btn = tabRefs.current[bounded];
    if (!btn) return;
    setBarRect({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [bounded]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      syncBar();
    });
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncBar, safeTabs.length]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        syncBar();
      });
    });
    ro.observe(listEl);
    return () => {
      ro.disconnect();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncBar]);

  const select = (next: number, moveFocus: boolean) => {
    const wrapped = ((next % safeTabs.length) + safeTabs.length) % safeTabs.length;
    setIdx(wrapped);
    const tab = safeTabs[wrapped];
    if (tab) onTabChange?.(tab, wrapped);
    if (moveFocus) tabRefs.current[wrapped]?.focus({ preventScroll: true });
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      select(bounded + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      select(bounded - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      select(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      select(safeTabs.length - 1, true);
    }
  };

  return (
    <div className="k12-chem-root">
      <style>{STYLES}</style>
      <div
        className="k12-chem-list"
        role="tablist"
        aria-label="暗房化学冲印工序"
        ref={listRef}
        style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k12-chem-bar"
          aria-hidden="true"
          style={{
            width: `${barRect.width}px`,
            transform: `translate3d(${barRect.left}px, 0, 0)`,
            opacity: barRect.ready ? 1 : 0,
          }}
        />
        {safeTabs.map((tab, i) => {
          const on = i === bounded;
          const tid = `k12-ct-${uid}-${i}`;
          const pid = `k12-cp-${uid}-${i}`;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tid}
              className="k12-chem-tab"
              aria-selected={on}
              aria-controls={pid}
              tabIndex={on ? 0 : -1}
              onClick={() => select(i, false)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab, i) => {
        const tid = `k12-ct-${uid}-${i}`;
        const pid = `k12-cp-${uid}-${i}`;
        return (
          <div
            key={tab.id}
            className="k12-chem-panel"
            role="tabpanel"
            id={pid}
            aria-labelledby={tid}
            hidden={i !== bounded}
          >
            <div>
              <h3 className="k12-chem-name">{tab.name}</h3>
              <table className="k12-chem-table">
                <tbody>
                  {tab.rows.map((row) => (
                    <tr key={row.param}>
                      <th>{row.param}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="k12-chem-curve-box">
              <span className="k12-chem-curve-cap">{tab.curveLabel}</span>
              <svg className="k12-chem-curve-svg" viewBox="0 0 120 76" fill="none" aria-hidden="true">
                <line x1="12" y1="66" x2="112" y2="66" stroke="#b5b5ae" strokeWidth="1" />
                <line x1="12" y1="10" x2="12" y2="66" stroke="#b5b5ae" strokeWidth="1" />
                <path d={tab.curvePath} stroke="#111111" strokeWidth="2" />
                {tab.referencePath ? (
                  <path d={tab.referencePath} stroke="#7d7d76" strokeWidth="1" strokeDasharray="3 2" />
                ) : null}
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
