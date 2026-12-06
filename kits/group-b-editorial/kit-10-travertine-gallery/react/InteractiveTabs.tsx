import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface MuseumSpecTab {
  id: string;
  label: string;
  diagramType: 'plan' | 'joint' | 'light';
  heading: string;
  description: string;
  specs: string[];
}

export interface InteractiveTabsProps {
  headerLeft?: string;
  headerRight?: string;
  tabs?: MuseumSpecTab[];
  defaultTabId?: string;
  onTabChange?: (tab: MuseumSpecTab) => void;
  className?: string;
}

const DEFAULT_TABS: MuseumSpecTab[] = [
  {
    id: 'scale',
    label: '空间尺度',
    diagramType: 'plan',
    heading: '黄金纵深与 7.2 米拱廊净高',
    description: '主展厅采用无柱式连续洞石拱廊结构，展台之间保留 4.5 米步行回旋余量，确保雕塑四面观览不受视觉干扰。',
    specs: ['净高 7.2 M', '跨度 18.4 M', '模数 1.2 M'],
  },
  {
    id: 'stone',
    label: '石材工艺',
    diagramType: 'joint',
    heading: '顺纹干挂与原生微孔保留',
    description: '所有墙板均顺天然沉积层理方向切割，保留 4.8% 微孔呼吸质感，石缝以 3mm 阴角干挂隐藏金属锚件。',
    specs: ['孔隙率 4.8%', '板厚 42 MM', '哑光精磨'],
  },
  {
    id: 'acoustics',
    label: '采光声学',
    diagramType: 'light',
    heading: '北向锯齿天窗与低混响声场',
    description: '屋顶漫射格栅滤除直射紫外线，将展面照度稳定在 420 lx；微孔洞石墙面自然吸收高频脚步回声。',
    specs: ['照度 420 LX', '混响 1.15 S', '显色 CRI 97'],
  },
];

const STYLES = `
.k10-tab-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k10-tab-root,
.k10-tab-root *,
.k10-tab-root *::before,
.k10-tab-root *::after {
  box-sizing: border-box;
}
.k10-tab-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-accent, #7c634b);
}
.k10-tab-list {
  position: relative;
  display: flex;
  padding: 4px;
  border-radius: 999px;
  background-color: var(--k10-trough, #e0d7c7);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 2px 4px rgba(38, 35, 32, 0.08);
}
.k10-tab-pill {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 999px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid rgba(124, 99, 75, 0.24);
  box-shadow: 0 2px 8px rgba(38, 35, 32, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  pointer-events: none;
  z-index: 1;
  transition: transform 0.34s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    width 0.34s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-tab-btn {
  appearance: none;
  position: relative;
  z-index: 2;
  flex: 1 1 0;
  min-width: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k10-muted, #5c554c);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  padding: 8px 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-tab-btn:hover,
.k10-tab-btn[aria-selected='true'] {
  color: var(--k10-text, #262320);
}
.k10-tab-btn[aria-selected='true'] {
  font-weight: 600;
}
.k10-tab-panel {
  margin-top: 13px;
  padding: 12px;
  border-radius: 8px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  animation: k10-tab-fade 0.28s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-tab-panel[hidden] {
  display: none;
}
@keyframes k10-tab-fade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
.k10-tab-grid {
  display: grid;
  grid-template-columns: 144px minmax(0, 1fr);
  gap: 13px;
  align-items: center;
}
.k10-tab-plan {
  padding: 8px;
  border-radius: 6px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
}
.k10-tab-svg {
  width: 100%;
  height: 104px;
  display: block;
}
.k10-tab-heading {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--k10-text, #262320);
}
.k10-tab-desc {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k10-muted, #5c554c);
}
.k10-tab-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.k10-tab-spec {
  padding: 3px 8px;
  border-radius: 5px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  font-family: var(--k10-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k10-accent-deep, #5e4936);
}
.k10-tab-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 410px) {
  .k10-tab-btn { font-size: 12px; padding: 7px 4px; }
  .k10-tab-grid { grid-template-columns: 1fr; }
  .k10-tab-svg { height: 92px; }
}
@media (max-width: 440px) {
  .k10-tab-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-tab-root,
  .k10-tab-root *,
  .k10-tab-root *::before,
  .k10-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function renderDiagram(type: MuseumSpecTab['diagramType']) {
  if (type === 'joint') {
    return (
      <svg className="k10-tab-svg" viewBox="0 0 140 104" fill="none" aria-hidden="true">
        <rect x="12" y="16" width="116" height="22" fill="#e2d9c9" stroke="#7c634b" strokeWidth="1.1" />
        <rect x="12" y="42" width="76" height="22" fill="#d8cebc" stroke="#7c634b" strokeWidth="1.1" />
        <rect x="92" y="42" width="36" height="22" fill="#e2d9c9" stroke="#7c634b" strokeWidth="1.1" />
        <rect x="12" y="68" width="116" height="22" fill="#ece5d8" stroke="#262320" strokeWidth="1.1" />
        <line x1="18" y1="27" x2="112" y2="27" stroke="#7c634b" strokeWidth="0.7" strokeDasharray="6 4" />
        <text x="70" y="101" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#5c554c">
          JOINT · 3MM
        </text>
      </svg>
    );
  }
  if (type === 'light') {
    return (
      <svg className="k10-tab-svg" viewBox="0 0 140 104" fill="none" aria-hidden="true">
        <path d="M12 30 L48 14 V30 L84 14 V30 L124 14 V88 H12 Z" stroke="#262320" strokeWidth="1.2" />
        <path
          d="M44 22 L30 78 M80 22 L66 78 M116 22 L102 78"
          stroke="#7c634b"
          strokeWidth="1.1"
          strokeDasharray="3 3"
        />
        <line x1="16" y1="82" x2="120" y2="82" stroke="#7c634b" strokeWidth="1.5" />
        <text x="70" y="101" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#5c554c">
          NORTH LIGHT
        </text>
      </svg>
    );
  }
  return (
    <svg className="k10-tab-svg" viewBox="0 0 140 104" fill="none" aria-hidden="true">
      <rect x="10" y="12" width="120" height="80" stroke="#7c634b" strokeWidth="1.3" />
      <path d="M26 92 V46 C26 28 40 20 56 20 C72 20 86 28 86 46 V92" stroke="#262320" strokeWidth="1.2" />
      <rect x="96" y="34" width="22" height="58" stroke="#7c634b" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="10" y1="6" x2="130" y2="6" stroke="#5c554c" strokeWidth="0.8" />
      <text x="70" y="101" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#5c554c">
        PLAN · 1:200
      </text>
    </svg>
  );
}

export function InteractiveTabs({
  headerLeft = 'ARCHITECTURAL SPECS · 展馆剖面档案',
  headerRight = 'LITHOS HALL',
  tabs = DEFAULT_TABS,
  defaultTabId,
  onTabChange,
  className,
}: InteractiveTabsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const initIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === defaultTabId)
  );
  const [activeIdx, setActiveIdx] = useState(initIdx);
  const [pillRect, setPillRect] = useState({ x: 0, w: 0 });

  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const clampedIdx = Number.isFinite(activeIdx)
    ? Math.min(Math.max(0, Math.trunc(activeIdx)), safeTabs.length - 1)
    : 0;

  const measurePill = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (!btn) return;
    setPillRect({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, [clampedIdx]);

  const scheduleMeasure = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measurePill();
    });
  }, [measurePill]);

  useLayoutEffect(() => {
    measurePill();
  }, [measurePill, safeTabs.length]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(list);
    }
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [scheduleMeasure]);

  const activate = (idx: number, shouldFocus: boolean) => {
    const next = (idx + safeTabs.length) % safeTabs.length;
    setActiveIdx(next);
    const chosen = safeTabs[next];
    if (chosen && onTabChange) onTabChange(chosen);
    if (shouldFocus) {
      btnRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      activate(clampedIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      activate(clampedIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      activate(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      activate(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={className ? `k10-tab-root ${className}` : 'k10-tab-root'}>
      <style>{STYLES}</style>
      <div className="k10-tab-head">
        <span>{headerLeft}</span>
        <span>{headerRight}</span>
      </div>

      <div className="k10-tab-list" role="tablist" aria-label="展馆建筑参数" ref={listRef}>
        <span
          className="k10-tab-pill"
          aria-hidden="true"
          style={{
            width: `${pillRect.w}px`,
            transform: `translate3d(${pillRect.x}px, 0, 0)`,
          }}
        />
        {safeTabs.map((tab, idx) => {
          const isSelected = idx === clampedIdx;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${idx}`}
              aria-controls={`${uid}-panel-${idx}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className="k10-tab-btn"
              onClick={() => activate(idx, false)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab, idx) => (
        <section
          key={tab.id}
          role="tabpanel"
          id={`${uid}-panel-${idx}`}
          aria-labelledby={`${uid}-tab-${idx}`}
          className="k10-tab-panel"
          hidden={idx !== clampedIdx}
        >
          <div className="k10-tab-grid">
            <div className="k10-tab-plan">{renderDiagram(tab.diagramType)}</div>
            <div>
              <h3 className="k10-tab-heading">{tab.heading}</h3>
              <p className="k10-tab-desc">{tab.description}</p>
              <div className="k10-tab-specs">
                {tab.specs.map((spec, sIdx) => (
                  <span key={`${spec}-${sIdx}`} className="k10-tab-spec">
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export default InteractiveTabs;
