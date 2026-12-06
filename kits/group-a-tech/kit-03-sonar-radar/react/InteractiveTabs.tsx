import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';

export interface SonarTabItem {
  id: string;
  code: string;
  shortLabel: string;
  freqCode: string;
  title: string;
  tag: string;
  description: string;
  stats: Array<{ label: string; value: string }>;
}

export interface InteractiveTabsProps {
  items?: SonarTabItem[];
  defaultTabId?: string;
  onChangeTab?: (item: SonarTabItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: SonarTabItem[] = [
  {
    id: 'beam',
    code: 'CH-01',
    shortLabel: '声呐波束',
    freqCode: 'CH-01 · 14.8 kHz',
    title: '相控阵定向波束成形',
    tag: 'BEAM 64×',
    description: '实时抑制深海混响干扰，自动聚焦主瓣波束并维持亚度级方位锁定精度。',
    stats: [
      { label: '方位分辨率', value: '0.15°' },
      { label: '通道信噪比', value: '42.6 dB' },
    ],
  },
  {
    id: 'doppler',
    code: 'CH-02',
    shortLabel: '多普勒流',
    freqCode: 'CH-02 · 28.4 kHz',
    title: '多普勒水体流速解算',
    tag: 'ADCP DUAL',
    description: '四波束差分频移采样，在复杂热液羽流环境中精准还原三维洋流矢量。',
    stats: [
      { label: '流速精度', value: '±0.004 m/s' },
      { label: '近场盲区', value: '< 1.2 m' },
    ],
  },
  {
    id: 'bathy',
    code: 'CH-03',
    shortLabel: '海底测绘',
    freqCode: 'CH-03 · 64.0 kHz',
    title: '宽幅多波束地形重构',
    tag: 'SWATH 6.5×',
    description: '单航次覆盖 6.5 倍水深扫宽，毫秒级生成高密度海沟等高线点云模型。',
    stats: [
      { label: '测深误差', value: '< 0.08%' },
      { label: '点云速率', value: '128 kpts/s' },
    ],
  },
];

const STYLES = `
.k03-tab-root,
.k03-tab-root *,
.k03-tab-root *::before,
.k03-tab-root *::after { box-sizing: border-box; }
.k03-tab-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.12);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-tab-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 7px;
  border-bottom: 1px solid rgba(19, 66, 76, 0.8);
}
.k03-tab-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k03-text, #e2fdf4);
}
.k03-tab-ch-code {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-accent, #10f5a0);
  font-variant-numeric: tabular-nums;
}
.k03-tab-shell { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 10px; align-items: stretch; }
.k03-tab-rail {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-left: 6px;
  border-left: 1px solid rgba(19, 66, 76, 0.85);
}
.k03-tab-bar {
  position: absolute;
  left: -2px;
  top: 0;
  width: 3px;
  height: 28px;
  background: var(--k03-accent, #10f5a0);
  box-shadow: 0 0 10px rgba(16, 245, 160, 0.72);
  border-radius: 1px;
  transition:
    transform 0.24s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    height 0.24s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    width 0.24s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
  pointer-events: none;
}
.k03-tab-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k03-muted, #7eb8b2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  text-align: left;
  padding: 7px 8px;
  border-radius: 3px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.k03-tab-btn:hover { color: var(--k03-text, #e2fdf4); background: rgba(16, 245, 160, 0.06); }
.k03-tab-btn[aria-selected="true"] {
  color: var(--k03-accent, #10f5a0);
  background: rgba(16, 245, 160, 0.12);
  border-color: rgba(16, 245, 160, 0.3);
}
.k03-tab-btn:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-tab-id { font-family: var(--k03-mono, ui-monospace, monospace); font-size: 9px; opacity: 0.75; }
.k03-tab-panels {
  min-width: 0;
  background: rgba(4, 17, 20, 0.88);
  border: 1px solid rgba(19, 66, 76, 0.9);
  border-radius: 3px;
  padding: 10px 12px;
}
.k03-tab-panel[hidden] { display: none; }
.k03-tab-p-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; }
.k03-tab-p-title { margin: 0; font-size: 13px; font-weight: 700; color: var(--k03-text, #e2fdf4); }
.k03-tab-p-tag { font-family: var(--k03-mono, ui-monospace, monospace); font-size: 10px; color: var(--k03-accent-alt, #38e8ff); white-space: nowrap; }
.k03-tab-p-desc { margin: 0 0 9px; font-size: 11px; line-height: 1.5; color: var(--k03-muted, #7eb8b2); }
.k03-tab-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.k03-tab-stat {
  background: rgba(8, 32, 38, 0.75);
  border: 1px solid rgba(19, 66, 76, 0.75);
  border-radius: 2px;
  padding: 6px 8px;
}
.k03-tab-stat-k { display: block; font-size: 10px; color: var(--k03-muted, #7eb8b2); }
.k03-tab-stat-v {
  display: block;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 700;
  color: var(--k03-accent, #10f5a0);
  font-variant-numeric: tabular-nums;
  margin-top: 1px;
}
@media (max-width: 439px) {
  .k03-tab-shell { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .k03-tab-rail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding-left: 0;
    padding-bottom: 5px;
    border-left: 0;
    border-bottom: 1px solid rgba(19, 66, 76, 0.85);
  }
  .k03-tab-btn { text-align: center; align-items: center; padding: 5px 4px; }
  .k03-tab-bar { top: auto; bottom: -2px; left: 0; height: 3px; width: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .k03-tab-root, .k03-tab-root *, .k03-tab-root *::before, .k03-tab-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function InteractiveTabs({
  items = DEFAULT_ITEMS,
  defaultTabId,
  onChangeTab,
  className = '',
}: InteractiveTabsProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const initIdx = Math.max(0, safeItems.findIndex((it) => it.id === defaultTabId));
  const [activeIdx, setActiveIdx] = useState<number>(initIdx);
  const [barStyle, setBarStyle] = useState<CSSProperties>({});

  const railRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const clampedIdx = Math.min(activeIdx, safeItems.length - 1);
  const current = safeItems[clampedIdx] ?? safeItems[0]!;

  const syncBar = useCallback(() => {
    const rail = railRef.current;
    const btn = tabRefs.current[clampedIdx];
    if (!rail || !btn) return;
    const isHorizontal = window.getComputedStyle(rail).display === 'grid';
    if (isHorizontal) {
      setBarStyle({
        height: '3px',
        width: `${btn.offsetWidth}px`,
        transform: `translateX(${btn.offsetLeft}px)`,
      });
    } else {
      setBarStyle({
        width: '3px',
        height: `${btn.offsetHeight}px`,
        transform: `translateY(${btn.offsetTop}px)`,
      });
    }
  }, [clampedIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncBar);
    const rail = railRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && rail) {
      ro = new ResizeObserver(syncBar);
      ro.observe(rail);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [syncBar]);

  const activate = (idx: number, moveFocus: boolean) => {
    const item = safeItems[idx];
    if (!item) return;
    setActiveIdx(idx);
    onChangeTab?.(item);
    if (moveFocus) {
      tabRefs.current[idx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      activate((idx + 1) % safeItems.length, true);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      activate((idx - 1 + safeItems.length) % safeItems.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activate(safeItems.length - 1, true);
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-tab-root ${className}`.trim()} aria-label="声学通道选项卡">
        <div className="k03-tab-head">
          <span className="k03-tab-title">声学通道矩阵 · CHANNEL MATRIX</span>
          <span className="k03-tab-ch-code">{current.freqCode}</span>
        </div>
        <div className="k03-tab-shell">
          <div className="k03-tab-rail" ref={railRef} role="tablist" aria-label="声学通道列表">
            <div className="k03-tab-bar" style={barStyle} aria-hidden="true" />
            {safeItems.map((it, idx) => {
              const selected = idx === clampedIdx;
              return (
                <button
                  key={it.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${uid}-t-${idx}`}
                  type="button"
                  role="tab"
                  className="k03-tab-btn"
                  aria-selected={selected}
                  aria-controls={`${uid}-p-${idx}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => activate(idx, false)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k03-tab-id">{it.code}</span>
                  <span>{it.shortLabel}</span>
                </button>
              );
            })}
          </div>
          <div className="k03-tab-panels">
            {safeItems.map((it, idx) => (
              <div
                key={it.id}
                id={`${uid}-p-${idx}`}
                role="tabpanel"
                className="k03-tab-panel"
                aria-labelledby={`${uid}-t-${idx}`}
                tabIndex={0}
                hidden={idx !== clampedIdx}
              >
                <div className="k03-tab-p-head">
                  <h3 className="k03-tab-p-title">{it.title}</h3>
                  <span className="k03-tab-p-tag">{it.tag}</span>
                </div>
                <p className="k03-tab-p-desc">{it.description}</p>
                <div className="k03-tab-stats">
                  {it.stats.map((s) => (
                    <div key={s.label} className="k03-tab-stat">
                      <span className="k03-tab-stat-k">{s.label}</span>
                      <span className="k03-tab-stat-v">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default InteractiveTabs;
