import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface KineticTabPanel {
  id: 'rebound' | 'grip' | 'mesh';
  label: string;
  caption: string;
  summary: string;
  stats: Array<{ key: string; value: string }>;
}

export interface InteractiveTabsProps {
  tabs?: KineticTabPanel[];
  defaultActiveIndex?: number;
  onTabChange?: (tab: KineticTabPanel, index: number) => void;
  className?: string;
}

const DEFAULT_TABS: KineticTabPanel[] = [
  {
    id: 'rebound',
    label: '中底回弹',
    caption: 'REBOUND CURVE · PEBAX+NITRO',
    summary: '超临界氮气双层中底在 180ms 触地窗口内快速回弹，减少后程能量衰减。',
    stats: [
      { key: '回弹率', value: '89.2%' },
      { key: '压缩衰减', value: '< 3.4%' },
    ],
  },
  {
    id: 'grip',
    label: '湿滑抓地',
    caption: 'WET-GRIP CPU LUG MATRIX',
    summary: '全掌 CPU 止滑大底配合 V 形排水导流槽，雨战急弯保持咬地信心。',
    stats: [
      { key: '湿滑摩擦', value: '0.84 μ' },
      { key: '耐磨里程', value: '650 km' },
    ],
  },
  {
    id: 'mesh',
    label: '网纱透气',
    caption: 'AERO-MESH VENTILATION FLOW',
    summary: '单丝绞综鞋面打造 360° 主动散热风道，高温全马鞋舱干爽不闷热。',
    stats: [
      { key: '透风速率', value: '4.2 L/s' },
      { key: '鞋面克重', value: '34 g' },
    ],
  },
];

const STYLES = `
.k18-split-root,
.k18-split-root *,
.k18-split-root *::before,
.k18-split-root *::after {
  box-sizing: border-box;
}
.k18-split-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-split-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-split-tablist {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding: 4px 6px 8px;
  border-radius: 9px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
}
.k18-split-rail {
  position: absolute;
  left: 6px;
  bottom: 3px;
  height: 3px;
  border-radius: 2px;
  background: var(--k18-accent, #ff5500);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.22, 1.35, 0.36, 1), width 240ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-split-tab {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k18-muted, #9aa4b2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  padding: 7px 6px;
  border-radius: 7px;
  cursor: pointer;
  transform: skewX(-10deg);
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k18-split-tab span {
  display: block;
  transform: skewX(10deg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-split-tab[aria-selected="true"] {
  background: var(--k18-accent, #ff5500);
  border-color: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-split-panels { margin-top: 12px; }
.k18-split-panel[hidden] { display: none !important; }
.k18-split-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}
.k18-split-chart-box {
  padding: 10px;
  border-radius: 9px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
}
.k18-split-chart-caption {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k18-accent-bright, #ff7a33);
}
.k18-split-svg { display: block; width: 100%; height: 74px; }
.k18-split-stats {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 7px;
  min-width: 0;
}
.k18-split-summary {
  margin: 0;
  font-size: 12px;
  line-height: 1.48;
  color: var(--k18-muted, #9aa4b2);
}
.k18-split-chips {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.k18-split-chip {
  padding: 6px 8px;
  border-radius: 7px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  min-width: 0;
}
.k18-split-chip-k { font-size: 10px; color: var(--k18-muted, #9aa4b2); }
.k18-split-chip-v {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 800;
  color: var(--k18-volt-lime, #bef264);
  font-variant-numeric: tabular-nums;
}
.k18-split-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k18-split-layout { grid-template-columns: minmax(0, 1fr); }
  .k18-split-tab { font-size: 11px; padding: 6px 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .k18-split-root,
  .k18-split-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function renderChartSvg(id: KineticTabPanel['id']) {
  if (id === 'grip') {
    return (
      <svg className="k18-split-svg" viewBox="0 0 210 74" fill="none" aria-hidden="true">
        <g fill="#ff5500">
          <polygon points="18,16 42,16 34,30 10,30" />
          <polygon points="56,16 80,16 72,30 48,30" />
          <polygon points="94,16 118,16 110,30 86,30" />
          <polygon points="132,16 156,16 148,30 124,30" />
          <polygon points="170,16 194,16 186,30 162,30" />
        </g>
        <g fill="#bef264" opacity="0.88">
          <polygon points="28,42 52,42 44,56 20,56" />
          <polygon points="66,42 90,42 82,56 58,56" />
          <polygon points="104,42 128,42 120,56 96,56" />
          <polygon points="142,42 166,42 158,56 134,56" />
        </g>
      </svg>
    );
  }
  if (id === 'mesh') {
    return (
      <svg className="k18-split-svg" viewBox="0 0 210 74" fill="none" aria-hidden="true">
        <path d="M14 20 C56 14, 92 26, 134 18 S178 16, 198 20" stroke="#bef264" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 38 C58 32, 96 44, 138 36 S180 34, 198 38" stroke="#ff7a33" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 56 C56 50, 92 62, 134 54 S178 52, 198 56" stroke="#9aa4b2" strokeWidth="1.8" strokeLinecap="round" />
        <g fill="#303740">
          <circle cx="52" cy="28" r="3" />
          <circle cx="96" cy="28" r="3" />
          <circle cx="144" cy="28" r="3" />
          <circle cx="74" cy="46" r="3" />
          <circle cx="122" cy="46" r="3" />
          <circle cx="166" cy="46" r="3" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="k18-split-svg" viewBox="0 0 210 74" fill="none" aria-hidden="true">
      <line x1="8" y1="62" x2="202" y2="62" stroke="#303740" strokeWidth="1" />
      <line x1="8" y1="36" x2="202" y2="36" stroke="#303740" strokeDasharray="4 4" strokeWidth="1" />
      <path d="M12 58 Q58 52 96 28 T196 14" stroke="#ff5500" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 60 Q72 56 122 48 T196 42" stroke="#9aa4b2" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="196" cy="14" r="4" fill="#bef264" />
    </svg>
  );
}

function clampIdx(value: number, len: number, fallback = 0): number {
  if (len <= 0) return 0;
  const safeFallback = Math.max(0, Math.min(Math.trunc(fallback), len - 1));
  return Number.isFinite(value)
    ? Math.max(0, Math.min(Math.trunc(value), len - 1))
    : safeFallback;
}

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultActiveIndex = 0,
  onTabChange,
  className,
}: InteractiveTabsProps) {
  const uid = useId();
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const [activeIdx, setActiveIdx] = useState<number>(() =>
    clampIdx(defaultActiveIndex, safeTabs.length, 0)
  );
  const [railGeom, setRailGeom] = useState<{ x: number; w: number } | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const measureRail = useCallback((idx: number) => {
    const list = listRef.current;
    const btn = tabRefs.current[idx];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const tabRect = btn.getBoundingClientRect();
    if (listRect.width > 0 && tabRect.width > 0) {
      const railW = Math.max(24, tabRect.width - 10);
      setRailGeom({
        x: tabRect.left - listRect.left - list.clientLeft - 6 + (tabRect.width - railW) / 2,
        w: railW,
      });
    }
  }, []);

  useLayoutEffect(() => {
    measureRail(activeIdx);
  }, [activeIdx, safeTabs.length, measureRail]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => measureRail(activeIdx));
      ro.observe(list);
      return () => ro.disconnect();
    }
    const onResize = () => measureRail(activeIdx);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIdx, measureRail]);

  const selectTab = (next: number, shouldFocus: boolean) => {
    const norm = (next + safeTabs.length) % safeTabs.length;
    setActiveIdx(norm);
    const chosen = safeTabs[norm];
    if (chosen && onTabChange) onTabChange(chosen, norm);
    if (shouldFocus) tabRefs.current[norm]?.focus({ preventScroll: true });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(idx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTab(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTab(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={className ? `k18-split-root ${className}` : 'k18-split-root'}>
      <style>{STYLES}</style>
      <div
        ref={listRef}
        className="k18-split-tablist"
        role="tablist"
        aria-label="跑鞋分段性能面板"
        style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k18-split-rail"
          aria-hidden="true"
          style={
            railGeom
              ? {
                  width: `${railGeom.w}px`,
                  transform: `translateX(${railGeom.x}px) skewX(-10deg)`,
                }
              : {
                  width: `calc(${100 / safeTabs.length}% - 10px)`,
                  transform: `translateX(${activeIdx * 100}%) skewX(-10deg)`,
                }
          }
        />
        {safeTabs.map((tab, idx) => {
          const selected = idx === activeIdx;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${uid}-t-${idx}`}
              type="button"
              className="k18-split-tab"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-p-${idx}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(idx, false)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="k18-split-panels">
        {safeTabs.map((tab, idx) => (
          <section
            key={tab.id}
            id={`${uid}-p-${idx}`}
            className="k18-split-panel"
            role="tabpanel"
            aria-labelledby={`${uid}-t-${idx}`}
            hidden={idx !== activeIdx}
          >
            <div className="k18-split-layout">
              <div className="k18-split-chart-box">
                <div className="k18-split-chart-caption">{tab.caption}</div>
                {renderChartSvg(tab.id)}
              </div>
              <div className="k18-split-stats">
                <p className="k18-split-summary">{tab.summary}</p>
                <div className="k18-split-chips">
                  {tab.stats.map((st) => (
                    <div key={st.key} className="k18-split-chip">
                      <div className="k18-split-chip-k">{st.key}</div>
                      <div className="k18-split-chip-v">{st.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default InteractiveTabs;
