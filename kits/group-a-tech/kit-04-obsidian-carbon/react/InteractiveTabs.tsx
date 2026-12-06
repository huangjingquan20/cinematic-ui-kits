import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CarbonTelemetryBar {
  label: string;
  value: string;
  scale: number;
}

export interface CarbonTabPanel {
  id: string;
  label: string;
  title: string;
  badge: string;
  bars: CarbonTelemetryBar[];
}

export interface InteractiveTabsProps {
  panels?: CarbonTabPanel[];
  defaultPanelId?: string;
  onSelectPanel?: (panel: CarbonTabPanel) => void;
  className?: string;
}

const DEFAULT_PANELS: CarbonTabPanel[] = [
  {
    id: 'stiffness',
    label: '底盘刚性',
    title: '单体壳结构抗扭测试',
    badge: 'T1100G · PASS',
    bars: [
      { label: '静态抗扭刚度', value: '48.6 kN·m/°', scale: 0.92 },
      { label: '相比原厂减重', value: '-31.4 %', scale: 0.84 },
      { label: '高频疲劳寿命', value: '120 万次', scale: 0.96 },
    ],
  },
  {
    id: 'aero',
    label: '风洞下压力',
    title: '240 km/h 风洞气动标定',
    badge: 'CFD · 0.24 Cd',
    bars: [
      { label: '前轴峰值下压力', value: '186 kg', scale: 0.88 },
      { label: '风阻效率系数', value: '0.24 Cd', scale: 0.91 },
      { label: '翼面气流附着率', value: '96.2 %', scale: 0.96 },
    ],
  },
  {
    id: 'thermal',
    label: '热衰减测试',
    title: '800°C 连续制动热管理',
    badge: 'BRAKE DUCT',
    bars: [
      { label: '热衰减制动力保持', value: '94.5 %', scale: 0.95 },
      { label: '碳纤风道散热增益', value: '+42 %', scale: 0.82 },
      { label: '碳陶盘温回落时间', value: '18.4 s', scale: 0.86 },
    ],
  },
];

const STYLES = `
.k04-nch-root,
.k04-nch-root *,
.k04-nch-root *::before,
.k04-nch-root *::after { box-sizing: border-box; }
.k04-nch-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-nch-head {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  background: #0d0e12;
  border-bottom: 1px solid var(--k04-border, #2c2f38);
}
.k04-nch-slider {
  position: absolute;
  top: 0;
  left: 0;
  height: 3px;
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 10px rgba(249, 115, 22, 0.78);
  transition:
    transform 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)),
    width 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1));
  pointer-events: none;
}
.k04-nch-tab {
  appearance: none;
  border: 0;
  border-right: 1px solid rgba(44, 47, 56, 0.75);
  background: transparent;
  color: var(--k04-muted, #a1a5b0);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 10px 6px 9px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k04-nch-tab:last-of-type { border-right: 0; }
.k04-nch-tab:hover { color: var(--k04-text, #f4f4f6); }
.k04-nch-tab[aria-selected="true"] { background: rgba(249, 115, 22, 0.12); color: var(--k04-text, #f4f4f6); }
.k04-nch-tab:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: -2px; }
.k04-nch-body { padding: 12px; }
.k04-nch-panel[hidden] { display: none; }
.k04-nch-p-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k04-nch-p-title { margin: 0; font-size: 13px; font-weight: 800; color: var(--k04-text, #f4f4f6); }
.k04-nch-p-badge { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; font-weight: 700; color: var(--k04-accent-alt, #fb923c); white-space: nowrap; }
.k04-nch-bars { display: flex; flex-direction: column; gap: 8px; }
.k04-nch-row-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; font-size: 11px; }
.k04-nch-row-k { color: var(--k04-muted, #a1a5b0); }
.k04-nch-row-v { font-family: var(--k04-mono, ui-monospace, monospace); font-weight: 700; color: var(--k04-text, #f4f4f6); font-variant-numeric: tabular-nums; }
.k04-nch-track { height: 6px; background: #0c0d11; border: 1px solid #292c35; overflow: hidden; overflow: clip; }
.k04-nch-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #ea580c, var(--k04-accent, #f97316), var(--k04-accent-alt, #fb923c));
  transform-origin: left center;
}
@media (prefers-reduced-motion: reduce) {
  .k04-nch-root, .k04-nch-root *, .k04-nch-root *::before, .k04-nch-root *::after {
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
  panels = DEFAULT_PANELS,
  defaultPanelId,
  onSelectPanel,
  className = '',
}: InteractiveTabsProps) {
  const uid = useId().replace(/:/g, '');
  const safePanels = panels.length > 0 ? panels : DEFAULT_PANELS;
  const initIdx = Math.max(0, safePanels.findIndex((p) => p.id === defaultPanelId));
  const [activeIdx, setActiveIdx] = useState<number>(initIdx);
  const [slider, setSlider] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const headRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const clampedIdx = Math.min(activeIdx, safePanels.length - 1);

  const syncSlider = useCallback(() => {
    const btn = tabRefs.current[clampedIdx];
    if (btn) {
      setSlider({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  }, [clampedIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncSlider);
    const head = headRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && head) {
      ro = new ResizeObserver(syncSlider);
      ro.observe(head);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [syncSlider]);

  const activate = (idx: number, moveFocus: boolean) => {
    const panel = safePanels[idx];
    if (!panel) return;
    setActiveIdx(idx);
    onSelectPanel?.(panel);
    if (moveFocus) {
      tabRefs.current[idx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activate((idx + 1) % safePanels.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activate((idx - 1 + safePanels.length) % safePanels.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activate(safePanels.length - 1, true);
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k04-nch-root ${className}`.trim()} aria-label="切角顶轨遥测选项卡">
        <div className="k04-nch-head" ref={headRef} role="tablist" aria-label="机能测试类别">
          <div
            className="k04-nch-slider"
            aria-hidden="true"
            style={{ width: `${slider.width}px`, transform: `translateX(${slider.left}px)` }}
          />
          {safePanels.map((p, idx) => {
            const sel = idx === clampedIdx;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`${uid}-t-${idx}`}
                type="button"
                role="tab"
                className="k04-nch-tab"
                aria-selected={sel}
                aria-controls={`${uid}-p-${idx}`}
                tabIndex={sel ? 0 : -1}
                onClick={() => activate(idx, false)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="k04-nch-body">
          {safePanels.map((p, idx) => (
            <div
              key={p.id}
              id={`${uid}-p-${idx}`}
              role="tabpanel"
              className="k04-nch-panel"
              aria-labelledby={`${uid}-t-${idx}`}
              tabIndex={0}
              hidden={idx !== clampedIdx}
            >
              <div className="k04-nch-p-top">
                <h3 className="k04-nch-p-title">{p.title}</h3>
                <span className="k04-nch-p-badge">{p.badge}</span>
              </div>
              <div className="k04-nch-bars">
                {p.bars.map((b) => (
                  <div key={b.label}>
                    <div className="k04-nch-row-top">
                      <span className="k04-nch-row-k">{b.label}</span>
                      <span className="k04-nch-row-v">{b.value}</span>
                    </div>
                    <div className="k04-nch-track">
                      <div
                        className="k04-nch-fill"
                        style={{
                          transform: `scaleX(${Number.isFinite(b.scale) ? Math.max(0, Math.min(1, b.scale)) : 0})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default InteractiveTabs;
