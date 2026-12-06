import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface BlueprintSheetTab {
  id: string;
  num: string;
  label: string;
  code: string;
  heading: string;
  copy: string;
  diagram: 'datum' | 'surface' | 'torque';
  specs: readonly { k: string; v: string }[];
}

export interface InteractiveTabsProps {
  tabs?: readonly BlueprintSheetTab[];
  initialIndex?: number;
  className?: string;
  onChange?: (index: number, tab: BlueprintSheetTab) => void;
}

const DEFAULT_TABS: readonly BlueprintSheetTab[] = [
  {
    id: 'geom',
    num: '01',
    label: '几何公差',
    code: 'SHEET 01 · DIN EN ISO 1101',
    heading: '同轴度与基准面形位约束',
    copy: '以主轴端面 A 与内孔 B 构成双基准体系，全检同轴跳动与端面垂直度。',
    diagram: 'datum',
    specs: [
      { k: '同轴度', v: 'Ø 0.010 mm' },
      { k: '平面度', v: '0.006 mm' },
      { k: '基准系', v: 'DATUM A-B' },
    ],
  },
  {
    id: 'surf',
    num: '02',
    label: '表面工艺',
    code: 'SHEET 02 · DIN ISO 1302',
    heading: '精密磨削与硬质阳极氧化',
    copy: '配合面采用无心外圆精磨，非配合面经 25 μm 硬质阳极膜层盐雾防护。',
    diagram: 'surface',
    specs: [
      { k: '粗糙度', v: 'Ra 0.4 μm' },
      { k: '氧化膜', v: '25±3 μm' },
      { k: '盐雾', v: '720 H 无蚀' },
    ],
  },
  {
    id: 'asm',
    num: '03',
    label: '装配规范',
    code: 'SHEET 03 · VDI 2230 紧固',
    heading: '交叉预紧扭矩与防松封胶',
    copy: '12.9 级内六角螺栓按对角三阶递增拧紧，涂覆中强度厌氧螺纹锁固剂。',
    diagram: 'torque',
    specs: [
      { k: '预紧矩', v: '48.5 N·m' },
      { k: '螺栓级', v: 'DIN 912 12.9' },
      { k: '锁固序', v: '对角三阶' },
    ],
  },
];

const STYLES = `
.k21-tab-root,
.k21-tab-root *,
.k21-tab-root *::before,
.k21-tab-root *::after {
  box-sizing: border-box;
}
.k21-tab-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px);
  background-size: 40px 40px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.42);
  overflow: hidden;
  overflow: clip;
}
.k21-tab-bar {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.32));
  padding: 4px;
  margin-bottom: 10px;
}
.k21-tab-slider {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  background: var(--k21-warn, #facc15);
  pointer-events: none;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), width 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k21-tab-btn {
  position: relative;
  appearance: none;
  min-width: 0;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k21-text-muted, #9bc3e4);
  padding: 7px 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
}
.k21-tab-btn:hover { color: var(--k21-text, #eef8ff); }
.k21-tab-btn[aria-selected="true"] {
  background: rgba(103, 232, 249, 0.14);
  border-color: var(--k21-line, rgba(103, 232, 249, 0.42));
  color: var(--k21-accent, #67e8f9);
}
.k21-tab-btn:focus-visible,
.k21-tab-panel:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
.k21-tab-num { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9.5px; opacity: 0.85; }
.k21-tab-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k21-tab-panel { background: var(--k21-surface, #0e2d54); border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28)); padding: 12px; }
.k21-tab-panel[hidden] { display: none; }
.k21-tab-sheet-top { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 12px; align-items: center; margin-bottom: 10px; }
.k21-tab-diagram { width: 92px; height: 68px; background: var(--k21-surface-deep, #071930); border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.34)); display: grid; place-items: center; }
.k21-tab-info { min-width: 0; }
.k21-tab-code { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-warn, #facc15); letter-spacing: 0.06em; margin-bottom: 3px; }
.k21-tab-heading { margin: 0 0 4px; font-size: 14px; font-weight: 700; color: var(--k21-text, #eef8ff); }
.k21-tab-copy { margin: 0; font-size: 11.5px; line-height: 1.45; color: var(--k21-text-muted, #9bc3e4); }
.k21-tab-matrix { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k21-tab-spec { padding: 6px 7px; background: var(--k21-surface-deep, #071930); border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.24)); min-width: 0; }
.k21-tab-spec-k { display: block; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k21-text-muted, #9bc3e4); }
.k21-tab-spec-v { display: block; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k21-accent, #67e8f9); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 390px) {
  .k21-tab-num { display: none; }
  .k21-tab-sheet-top { grid-template-columns: 76px minmax(0, 1fr); gap: 9px; }
  .k21-tab-diagram { width: 76px; height: 60px; }
}
@media (prefers-reduced-motion: reduce) {
  .k21-tab-root *,
  .k21-tab-root *::before,
  .k21-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k21-tab-slider { transition: none !important; }
}
`;

function SheetDiagram({ kind }: { kind: BlueprintSheetTab['diagram'] }) {
  if (kind === 'surface') {
    return (
      <svg width="74" height="54" viewBox="0 0 74 54" fill="none">
        <path d="M8 38 L18 28 L25 35 L35 24 L43 34 L54 22 L66 36" stroke="#67e8f9" strokeWidth="1.4" />
        <line x1="8" y1="42" x2="66" y2="42" stroke="#eef8ff" strokeWidth="1.2" />
        <path d="M22 10 L30 22 L42 6 H58" stroke="#facc15" strokeWidth="1.2" />
        <text x="49" y="15" textAnchor="middle" fill="#facc15" fontFamily="monospace" fontSize="7.5">Ra0.4</text>
      </svg>
    );
  }
  if (kind === 'torque') {
    return (
      <svg width="74" height="54" viewBox="0 0 74 54" fill="none">
        <rect x="14" y="10" width="46" height="34" stroke="#eef8ff" strokeWidth="1.2" />
        <circle cx="24" cy="19" r="3.5" stroke="#67e8f9" strokeWidth="1.2" />
        <circle cx="50" cy="35" r="3.5" stroke="#67e8f9" strokeWidth="1.2" />
        <circle cx="50" cy="19" r="3.5" stroke="#facc15" strokeWidth="1.2" />
        <circle cx="24" cy="35" r="3.5" stroke="#facc15" strokeWidth="1.2" />
        <path d="M24 19L50 35M50 19L24 35" stroke="#67e8f9" strokeOpacity="0.55" strokeDasharray="3 2" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width="74" height="54" viewBox="0 0 74 54" fill="none">
      <circle cx="37" cy="27" r="20" stroke="#67e8f9" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="37" cy="27" r="12" stroke="#eef8ff" strokeWidth="1.4" />
      <path d="M9 27H65M37 4V50" stroke="#67e8f9" strokeOpacity="0.45" strokeWidth="1" />
      <rect x="49" y="6" width="20" height="11" stroke="#facc15" strokeWidth="1" fill="#071930" />
      <text x="59" y="14" textAnchor="middle" fill="#facc15" fontFamily="monospace" fontSize="7.5">◎0.01</text>
    </svg>
  );
}

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  initialIndex = 0,
  className = '',
  onChange,
}: InteractiveTabsProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeInit =
    tabs.length > 0 && Number.isFinite(initialIndex)
      ? Math.max(0, Math.min(tabs.length - 1, Math.trunc(initialIndex)))
      : 0;
  const [active, setActive] = useState<number>(safeInit);
  const [slider, setSlider] = useState<{ x: number; w: number }>({ x: 0, w: 0 });
  const barRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncSlider = useCallback(() => {
    const bar = barRef.current;
    const btn = tabRefs.current[active];
    if (!bar || !btn) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setSlider({
      x: Math.round((btnRect.left - barRect.left - bar.clientLeft) * 10) / 10,
      w: Math.round(btnRect.width * 10) / 10,
    });
  }, [active]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncSlider);
    const bar = barRef.current;
    let ro: ResizeObserver | null = null;
    if (bar && typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncSlider);
      ro.observe(bar);
    }
    window.addEventListener('resize', syncSlider);
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncSlider);
    };
  }, [syncSlider, tabs.length]);

  const selectTab = (index: number, focusBtn: boolean) => {
    const target = tabs[index];
    if (!target) return;
    setActive(index);
    onChange?.(index, target);
    if (focusBtn) {
      tabRefs.current[index]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (tabs.length === 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next >= 0) {
      e.preventDefault();
      selectTab(next, true);
    }
  };

  return (
    <div className={`k21-tab-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div ref={barRef} className="k21-tab-bar" role="tablist" aria-label="DIN 工程技术图纸分页">
        <div
          className="k21-tab-slider"
          aria-hidden="true"
          style={{ width: `${slider.w}px`, transform: `translate3d(${slider.x}px, 0, 0)` }}
        />
        {tabs.map((tab, idx) => {
          const tId = `k21-tab-${uid}-${idx}`;
          const pId = `k21-panel-${uid}-${idx}`;
          const selected = idx === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tId}
              type="button"
              className="k21-tab-btn"
              role="tab"
              aria-selected={selected}
              aria-controls={pId}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(idx, false)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              <span className="k21-tab-num">{tab.num}</span>
              <span className="k21-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {tabs.map((tab, idx) => {
        const tId = `k21-tab-${uid}-${idx}`;
        const pId = `k21-panel-${uid}-${idx}`;
        return (
          <div
            key={tab.id}
            id={pId}
            className="k21-tab-panel"
            role="tabpanel"
            aria-labelledby={tId}
            tabIndex={0}
            hidden={idx !== active}
          >
            <div className="k21-tab-sheet-top">
              <div className="k21-tab-diagram" aria-hidden="true">
                <SheetDiagram kind={tab.diagram} />
              </div>
              <div className="k21-tab-info">
                <div className="k21-tab-code">{tab.code}</div>
                <h4 className="k21-tab-heading">{tab.heading}</h4>
                <p className="k21-tab-copy">{tab.copy}</p>
              </div>
            </div>
            <div className="k21-tab-matrix">
              {tab.specs.map((sp) => (
                <div key={sp.k} className="k21-tab-spec">
                  <span className="k21-tab-spec-k">{sp.k}</span>
                  <span className="k21-tab-spec-v">{sp.v}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
