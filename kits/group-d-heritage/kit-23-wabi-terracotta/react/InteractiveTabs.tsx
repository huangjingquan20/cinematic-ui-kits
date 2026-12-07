import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CraftStageTab {
  readonly id: string;
  readonly label: string;
  readonly step: string;
  readonly heading: string;
  readonly text: string;
  readonly chips: readonly string[];
}

export interface InteractiveTabsProps {
  readonly tabs?: readonly CraftStageTab[];
  readonly initialIndex?: number;
  readonly className?: string;
}

const DEFAULT_TABS: readonly CraftStageTab[] = [
  {
    id: 'wedge',
    label: '炼泥揉土',
    step: 'STEP 01 · CLAY WEDGING',
    heading: '菊花揉泥 · 排尽坯中微气',
    text: '将山坡红砂原土掺入 18% 粗熟料陈腐三十日，手工螺旋揉泥使粗砂颗粒均匀咬合。',
    chips: ['陈腐 30d', '目数 40# 粗砂'],
  },
  {
    id: 'throw',
    label: '手拉成型',
    step: 'STEP 02 · WHEEL THROWING',
    heading: '慢轮拉坯 · 留存掌纹弦痕',
    text: '不追求机压的绝对对称，以竹刀削出微斜圈足，保留湿坯旋转时手指提拉的自然弦纹。',
    chips: ['壁厚 5.5mm', '阴干 7d'],
  },
  {
    id: 'fire',
    label: '柴烧落灰',
    step: 'STEP 03 · WOOD FIRING',
    heading: '三昼夜投松柴 · 自然落灰成釉',
    text: '1260°C 高温下松木飞灰熔融附着于赤陶肩部，形成不可复制的橄榄灰与暖铁红窑变。',
    chips: ['峰值 1260°C', '闷窑冷却 5d'],
  },
];

const STYLES = `
.k23-slab-root,
.k23-slab-root *,
.k23-slab-root *::before,
.k23-slab-root *::after {
  box-sizing: border-box;
}
.k23-slab-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 20px 14px 22px 15px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-slab-strip {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 14px 10px 16px 12px;
  background-color: var(--k23-surface-deep, #e6dcd0);
  border: 1px solid var(--k23-border, #d4c5b5);
  margin-bottom: 13px;
}
.k23-slab-glaze {
  position: absolute;
  bottom: 4px;
  left: 0;
  height: calc(100% - 8px);
  border-radius: 11px 8px 12px 9px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-accent, #b85d3b);
  box-shadow:
    inset 0 -3px 0 var(--k23-accent, #b85d3b),
    0 4px 10px -6px rgba(44, 34, 29, 0.28);
  pointer-events: none;
  transition: none;
}
.k23-slab-root[data-k23-ready="1"] .k23-slab-glaze {
  transition:
    transform 240ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1)),
    width 240ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1));
}
.k23-slab-tab {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k23-muted, #5e4e44);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  padding: 8px 6px;
  border-radius: 10px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 180ms ease;
}
.k23-slab-tab[aria-selected="true"] {
  color: var(--k23-accent-deep, #964628);
  font-weight: 700;
}
.k23-slab-tab:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-slab-panel {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  padding: 13px;
  border-radius: 15px 11px 17px 12px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
}
.k23-slab-panel[hidden] {
  display: none;
}
.k23-slab-diagram {
  width: 112px;
  height: 92px;
  border-radius: 12px 9px 14px 10px;
  background-color: var(--k23-surface-deep, #e6dcd0);
  border: 1px solid var(--k23-border, #d4c5b5);
  display: grid;
  place-items: center;
}
.k23-slab-copy {
  min-width: 0;
}
.k23-slab-step {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
  margin-bottom: 3px;
}
.k23-slab-heading {
  margin: 0 0 5px;
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 15.5px;
  color: var(--k23-text, #2c221d);
}
.k23-slab-text {
  margin: 0 0 9px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--k23-muted, #5e4e44);
}
.k23-slab-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.k23-slab-chip {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: var(--k23-bg, #f2ebe3);
  border: 1px solid var(--k23-border, #d4c5b5);
  color: var(--k23-text, #2c221d);
}
@media (max-width: 420px) {
  .k23-slab-root {
    padding: 12px 10px;
  }
  .k23-slab-panel {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .k23-slab-diagram {
    width: 100%;
    height: 76px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-slab-root,
  .k23-slab-root *,
  .k23-slab-root *::before,
  .k23-slab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampIdx(idx: number, len: number): number {
  if (len <= 0 || !Number.isFinite(idx)) return 0;
  return Math.max(0, Math.min(len - 1, Math.floor(idx)));
}

function getBorderLeft(el: HTMLElement): number {
  const cs = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(el) : null;
  const bl = cs ? parseFloat(cs.borderLeftWidth) : Number.NaN;
  return Number.isFinite(bl) ? bl : (el.clientLeft || 0);
}

function StageIllustration({ index }: { readonly index: number }) {
  if (index % 3 === 1) {
    return (
      <svg width="86" height="66" viewBox="0 0 86 66" fill="none">
        <ellipse cx="43" cy="52" rx="28" ry="6" fill="#d4c5b5" stroke="#964628" strokeWidth="1.5" />
        <path
          d="M32 16h22l-2 9c7 6 9 14 7 25H27c-2-11 0-19 7-25l-2-9Z"
          fill="#b85d3b"
          fillOpacity="0.22"
          stroke="#964628"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M31 33h24M30 41h26" stroke="#b85d3b" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (index % 3 === 2) {
    return (
      <svg width="86" height="66" viewBox="0 0 86 66" fill="none">
        <path d="M12 52h62" stroke="#5e4e44" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M16 52C22 30 32 16 48 16c12 0 20 12 22 36" stroke="#964628" strokeWidth="2" fill="#b85d3b" fillOpacity="0.14" />
        <path d="M30 46c4-9 10-16 18-16 6 0 11 6 13 16" stroke="#526348" strokeWidth="1.8" strokeDasharray="3 3" />
        <circle cx="48" cy="24" r="3" fill="#b85d3b" />
      </svg>
    );
  }
  return (
    <svg width="86" height="66" viewBox="0 0 86 66" fill="none">
      <path
        d="M18 46c0-14 11-26 25-26 11 0 20 8 20 18 0 8-6 14-14 14-6 0-11-4-11-10 0-4 3-7 7-7 3 0 5 2 5 5"
        stroke="#964628"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="2.2" fill="#b85d3b" />
      <circle cx="64" cy="20" r="1.8" fill="#526348" />
      <circle cx="67" cy="48" r="2.2" fill="#b85d3b" />
    </svg>
  );
}

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  initialIndex = 0,
  className = '',
}: InteractiveTabsProps = {}) {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [active, setActive] = useState<number>(() => clampIdx(initialIndex, safeTabs.length));
  const [glaze, setGlaze] = useState<{ x: number; width: number }>({ x: 0, width: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bounded = clampIdx(active, safeTabs.length);

  const syncGlaze = useCallback(() => {
    const list = listRef.current;
    const btn = tabRefs.current[bounded];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nextX = btnRect.left - listRect.left - getBorderLeft(list);
    const nextW = btnRect.width;
    setGlaze((prev) =>
      prev.x === nextX && prev.width === nextW ? prev : { x: nextX, width: nextW },
    );
  }, [bounded]);

  useLayoutEffect(() => {
    syncGlaze();
  }, [syncGlaze, safeTabs.length]);

  useEffect(() => {
    let raf2: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        raf2 = null;
        if (rootRef.current) {
          rootRef.current.setAttribute('data-k23-ready', '1');
        }
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(syncGlaze);
      observer.observe(list);
    }
    window.addEventListener('resize', syncGlaze);
    const rafId = window.requestAnimationFrame(syncGlaze);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncGlaze);
      if (observer) observer.disconnect();
    };
  }, [syncGlaze]);

  const selectTab = (next: number, shouldFocus: boolean) => {
    const wrapped = ((next % safeTabs.length) + safeTabs.length) % safeTabs.length;
    setActive(wrapped);
    if (shouldFocus) tabRefs.current[wrapped]?.focus({ preventScroll: true });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab(bounded + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(bounded - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTab(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTab(safeTabs.length - 1, true);
    }
  };

  return (
    <div ref={rootRef} className={`k23-kiln-root k23-slab-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k23-slab-strip" role="tablist" aria-label="素窑拉坯与柴烧工序" ref={listRef}>
        <span
          className="k23-slab-glaze"
          aria-hidden="true"
          style={{
            width: `${glaze.width}px`,
            transform: `translate3d(${glaze.x}px, 0, 0)`,
          }}
        />
        {safeTabs.map((tab, idx) => {
          const selected = idx === bounded;
          const tabId = `k23-slab-tab-${uid}-${idx}`;
          const panelId = `k23-slab-panel-${uid}-${idx}`;
          return (
            <button
              key={tab.id}
              id={tabId}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              className="k23-slab-tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(idx, false)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab, idx) => {
        const selected = idx === bounded;
        const tabId = `k23-slab-tab-${uid}-${idx}`;
        const panelId = `k23-slab-panel-${uid}-${idx}`;
        return (
          <div
            key={tab.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            className="k23-slab-panel"
            hidden={!selected}
          >
            <div className="k23-slab-diagram" aria-hidden="true">
              <StageIllustration index={idx} />
            </div>
            <div className="k23-slab-copy">
              <div className="k23-slab-step">{tab.step}</div>
              <h3 className="k23-slab-heading">{tab.heading}</h3>
              <p className="k23-slab-text">{tab.text}</p>
              <div className="k23-slab-chips">
                {tab.chips.map((chip) => (
                  <span key={chip} className="k23-slab-chip">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
