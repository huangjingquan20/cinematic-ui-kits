import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface AcrylicSpecTab {
  id: string;
  label: string;
  summary: string;
  cells: Array<{ key: string; value: string }>;
  meterLabel: string;
  meterPercent: number;
}

export interface InteractiveTabsProps {
  tabs?: AcrylicSpecTab[];
  defaultActiveIndex?: number;
  onTabChange?: (tab: AcrylicSpecTab, index: number) => void;
  className?: string;
}

const DEFAULT_TABS: AcrylicSpecTab[] = [
  {
    id: 'cnc',
    label: 'CNC 铣削',
    summary: '五轴精雕 45° 双倒角斜棱，边缘经金刚石火焰抛光呈现水晶般立体折边，杜绝毛刺与白痕。',
    cells: [
      { key: '铣削公差', value: '±0.05mm' },
      { key: '倒角倾角', value: '45° × 3mm' },
      { key: '基材等级', value: '6mm PMMA' },
    ],
    meterLabel: '光学边缘透射效率',
    meterPercent: 91,
  },
  {
    id: 'bead',
    label: '微珠雾蚀',
    summary: '双面 320 目陶瓷微珠均匀喷砂与化学雾蚀，形成抗指纹的丝绒缎面触感，柔化顶部硬光。',
    cells: [
      { key: '表面粗糙度', value: 'Ra 0.8μm' },
      { key: '雾度指数', value: '68% HAZE' },
      { key: '抗黄变周期', value: '10 YR UV' },
    ],
    meterLabel: '缎面抗指纹与柔光指数',
    meterPercent: 84,
  },
  {
    id: 'guide',
    label: '光导漫射',
    summary: '激光微点阵阵列蚀刻于板背，将侧入式 LED 均匀导引至正面板面，实现无暗区浮雕发光。',
    cells: [
      { key: '折射率', value: 'nD 1.49' },
      { key: '板面匀光率', value: '92.4%' },
      { key: '适配色温', value: '4000K-6500K' },
    ],
    meterLabel: '全板面漫射均匀度',
    meterPercent: 94,
  },
];

const STYLES = `
.k17-index-root,
.k17-index-root *,
.k17-index-root *::before,
.k17-index-root *::after {
  box-sizing: border-box;
}
.k17-index-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-index-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-index-tabs {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.11);
}
.k17-index-rail {
  position: absolute;
  left: 4px;
  bottom: 4px;
  height: 3px;
  border-radius: 3px;
  background: var(--k17-accent, #4f46e5);
  pointer-events: none;
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), width 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-index-tab {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k17-muted, #4b5a73);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 6px 10px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-index-tab[aria-selected="true"] {
  color: var(--k17-accent-deep, #3730a3);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  border-color: var(--k17-edge, #c9d6e5);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-index-sheet { margin-top: 12px; }
.k17-index-panel[hidden] { display: none !important; }
.k17-index-summary {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--k17-muted, #4b5a73);
}
.k17-index-cells {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  margin-bottom: 10px;
}
.k17-index-cell {
  padding: 8px;
  border-radius: 9px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 3px rgba(24, 34, 52, 0.08);
  min-width: 0;
}
.k17-index-cell-k {
  font-size: 10px;
  color: var(--k17-muted, #4b5a73);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-index-cell-v {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--k17-text, #182234);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-index-meter-head {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
  margin-bottom: 5px;
}
.k17-index-meter-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 700;
  color: var(--k17-accent, #4f46e5);
}
.k17-index-meter-track {
  height: 8px;
  border-radius: 6px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 1px 3px rgba(24, 34, 52, 0.14);
  overflow: hidden;
}
.k17-index-meter-fill {
  height: 100%;
  border-radius: 5px;
  background: linear-gradient(90deg, var(--k17-cyan-etch, #0c627a) 0%, var(--k17-accent, #4f46e5) 100%);
  transition: width 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-index-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (max-width: 390px) {
  .k17-index-tab { font-size: 11px; padding: 7px 3px 9px; }
  .k17-index-cells { gap: 5px; }
  .k17-index-cell-v { font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k17-index-root,
  .k17-index-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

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
      const railW = Math.max(24, tabRect.width - 16);
      setRailGeom({
        x: tabRect.left - listRect.left - list.clientLeft - 4 + (tabRect.width - railW) / 2,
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
    const normalized = (next + safeTabs.length) % safeTabs.length;
    setActiveIdx(normalized);
    const chosen = safeTabs[normalized];
    if (chosen && onTabChange) onTabChange(chosen, normalized);
    if (shouldFocus) tabRefs.current[normalized]?.focus({ preventScroll: true });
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
    <div className={className ? `k17-index-root ${className}` : 'k17-index-root'}>
      <style>{STYLES}</style>
      <div
        ref={listRef}
        className="k17-index-tabs"
        role="tablist"
        aria-label="亚克力工艺试片索引"
        style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k17-index-rail"
          aria-hidden="true"
          style={
            railGeom
              ? { width: `${railGeom.w}px`, transform: `translateX(${railGeom.x}px)` }
              : {
                  width: `calc(${100 / safeTabs.length}% - 12px)`,
                  transform: `translateX(${activeIdx * 100}%)`,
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
              id={`${uid}-tab-${idx}`}
              type="button"
              className="k17-index-tab"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel-${idx}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(idx, false)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="k17-index-sheet">
        {safeTabs.map((tab, idx) => {
          const pct = Number.isFinite(tab.meterPercent)
            ? Math.max(0, Math.min(100, tab.meterPercent))
            : 0;
          return (
            <section
              key={tab.id}
              id={`${uid}-panel-${idx}`}
              className="k17-index-panel"
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${idx}`}
              hidden={idx !== activeIdx}
            >
              <p className="k17-index-summary">{tab.summary}</p>
              <div className="k17-index-cells">
                {tab.cells.map((cell) => (
                  <div key={cell.key} className="k17-index-cell">
                    <div className="k17-index-cell-k">{cell.key}</div>
                    <div className="k17-index-cell-v">{cell.value}</div>
                  </div>
                ))}
              </div>
              <div className="k17-index-meter-head">
                <span>{tab.meterLabel}</span>
                <span className="k17-index-meter-val">{pct}%</span>
              </div>
              <div className="k17-index-meter-track">
                <div className="k17-index-meter-fill" style={{ width: `${pct}%` }} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default InteractiveTabs;
