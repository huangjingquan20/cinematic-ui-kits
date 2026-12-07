import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface QuireCraftTab {
  readonly id: string;
  readonly label: string;
  readonly latin: string;
  readonly heading: string;
  readonly desc: string;
  readonly pills: readonly string[];
}

export interface InteractiveTabsProps {
  readonly tabs?: readonly QuireCraftTab[];
  readonly initialIndex?: number;
  readonly className?: string;
}

const DEFAULT_TABS: readonly QuireCraftTab[] = [
  {
    id: 'vellum',
    label: 'I · 硝皮',
    latin: 'Folio I · Pergamenum Vitulinum',
    heading: '石灰浸渍与浮石绷刮小牛皮',
    desc: '将犊皮绷于木框以月牙刮刀削薄，再以白垩粉与浮石反复抛磨至正反皆可书写。',
    pills: ['厚 0.14mm', 'pH 7.4 弱碱'],
  },
  {
    id: 'ink',
    label: 'II · 制墨',
    latin: 'Folio II · Atramentum Ferri',
    heading: '橡树虫瘿熬制铁胆黑墨',
    desc: '以捣碎五倍子浸雨水，添绿矾与阿拉伯树胶慢调，落纸后与羊皮纤维氧化咬合不褪。',
    pills: ['鹅毛削尖 1.1mm', '氧化固色'],
  },
  {
    id: 'gild',
    label: 'III · 泥金',
    latin: 'Folio III · Chrysographia',
    heading: '红石膏胶底贴覆 23.5K 金箔',
    desc: '先涂亚美尼亚红泥胶底，哈气回潮后贴上真金箔，再以玛瑙磨光棒抛亮首字母棱角。',
    pills: ['23.5K 金箔', '青金石矿彩'],
  },
  {
    id: 'bind',
    label: 'IV · 装订',
    latin: 'Folio IV · Ligatura Codicis',
    heading: '双麻绳脊柱锁线与橡木书板',
    desc: '每四张对折为一帖穿缝于麻绳脊柱，包覆植鞣犊皮并铆合黄铜护角与防尘锁扣。',
    pills: ['四折八叶一帖', '黄铜书扣'],
  },
];

const STYLES = `
.k24-quire-root,
.k24-quire-root *,
.k24-quire-root *::before,
.k24-quire-root *::after {
  box-sizing: border-box;
}
.k24-quire-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px 15px 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-quire-tabs {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 3px 3px 8px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
  margin-bottom: 12px;
}
.k24-quire-rule {
  position: absolute;
  bottom: -1px;
  left: 0;
  height: 3px;
  background-color: var(--k24-accent, #8f251b);
  border-radius: 2px 2px 0 0;
  pointer-events: none;
  transition: none;
}
.k24-quire-root[data-k24-ready="1"] .k24-quire-rule {
  transition:
    transform 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1)),
    width 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-quire-tab {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-surface-deep, #e3d3ad);
  color: var(--k24-muted, #574636);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 700;
  padding: 7px 4px;
  border-radius: 5px 5px 0 0;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k24-quire-tab[aria-selected="true"] {
  background-color: var(--k24-surface, #f8f0dc);
  border-color: var(--k24-accent, #8f251b);
  color: var(--k24-accent, #8f251b);
}
.k24-quire-tab:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-quire-sheet {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 98px;
  gap: 12px;
  align-items: center;
  padding: 12px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
}
.k24-quire-sheet[hidden] {
  display: none;
}
.k24-quire-copy {
  min-width: 0;
}
.k24-quire-latin {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-style: italic;
  font-size: 11px;
  color: var(--k24-gold-ink, #75520e);
  margin-bottom: 3px;
}
.k24-quire-heading {
  margin: 0 0 5px;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 15px;
  color: var(--k24-text, #231a12);
}
.k24-quire-desc {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k24-muted, #574636);
}
.k24-quire-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.k24-quire-pill {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 2px;
  background-color: var(--k24-surface-deep, #e3d3ad);
  color: var(--k24-lapis, #243b6b);
}
.k24-quire-art {
  width: 98px;
  height: 88px;
  border-radius: 4px;
  background-color: var(--k24-bg, #efe4c8);
  border: 1px solid var(--k24-border, #ccb98e);
  display: grid;
  place-items: center;
}
@media (max-width: 420px) {
  .k24-quire-root {
    padding: 12px 10px;
  }
  .k24-quire-tab {
    font-size: 10.5px;
    padding: 6px 2px;
  }
  .k24-quire-sheet {
    grid-template-columns: 1fr;
    gap: 9px;
  }
  .k24-quire-art {
    width: 100%;
    height: 70px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-quire-root,
  .k24-quire-root *,
  .k24-quire-root *::before,
  .k24-quire-root *::after {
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

function QuireDiagram({ index }: { readonly index: number }) {
  const mod = index % 4;
  if (mod === 1) {
    return (
      <svg width="74" height="62" viewBox="0 0 74 62" fill="none">
        <path d="M56 10C41 14 28 28 20 50" stroke="#243b6b" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M56 10c-3 12-12 22-24 27" stroke="#c49a38" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="20" cy="50" r="3" fill="#231a12" />
      </svg>
    );
  }
  if (mod === 2) {
    return (
      <svg width="74" height="62" viewBox="0 0 74 62" fill="none">
        <rect x="17" y="11" width="40" height="40" rx="2" fill="#243b6b" stroke="#c49a38" strokeWidth="2.4" />
        <path d="M37 18l11 26H26l11-26Z" stroke="#c49a38" strokeWidth="2" fill="none" />
        <circle cx="37" cy="34" r="3" fill="#8f251b" />
      </svg>
    );
  }
  if (mod === 3) {
    return (
      <svg width="74" height="62" viewBox="0 0 74 62" fill="none">
        <rect x="16" y="10" width="42" height="42" rx="3" fill="#8f251b" fillOpacity="0.16" stroke="#8f251b" strokeWidth="1.8" />
        <path d="M24 10v42M16 21h8M16 31h8M16 41h8" stroke="#75520e" strokeWidth="1.8" />
        <rect x="52" y="26" width="10" height="10" rx="1.5" fill="#c49a38" stroke="#75520e" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg width="74" height="62" viewBox="0 0 74 62" fill="none">
      <rect x="11" y="9" width="52" height="44" rx="2" stroke="#75520e" strokeWidth="1.8" fill="#f8f0dc" />
      <path d="M11 19h52M11 43h52M21 9v44M53 9v44" stroke="#ccb98e" strokeWidth="1" />
      <path d="M26 31c6-6 16-6 22 0" stroke="#8f251b" strokeWidth="2" strokeLinecap="round" />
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
  const [rule, setRule] = useState<{ x: number; width: number }>({ x: 0, width: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bounded = clampIdx(active, safeTabs.length);

  const syncRule = useCallback(() => {
    const list = listRef.current;
    const btn = tabRefs.current[bounded];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nextX = btnRect.left - listRect.left - getBorderLeft(list);
    const nextW = btnRect.width;
    setRule((prev) =>
      prev.x === nextX && prev.width === nextW ? prev : { x: nextX, width: nextW },
    );
  }, [bounded]);

  useLayoutEffect(() => {
    syncRule();
  }, [syncRule, safeTabs.length]);

  useEffect(() => {
    let raf2: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        raf2 = null;
        if (rootRef.current) {
          rootRef.current.setAttribute('data-k24-ready', '1');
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
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncRule);
      ro.observe(list);
    }
    window.addEventListener('resize', syncRule);
    const rafId = window.requestAnimationFrame(syncRule);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncRule);
      if (ro) ro.disconnect();
    };
  }, [syncRule]);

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
    <div ref={rootRef} className={`k24-codex-root k24-quire-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k24-quire-tabs" role="tablist" aria-label="中世纪手抄本工艺分卷" ref={listRef}>
        <span
          className="k24-quire-rule"
          aria-hidden="true"
          style={{
            width: `${rule.width}px`,
            transform: `translate3d(${rule.x}px, 0, 0)`,
          }}
        />
        {safeTabs.map((tab, idx) => {
          const selected = idx === bounded;
          const tabId = `k24-quire-tab-${uid}-${idx}`;
          const panelId = `k24-quire-panel-${uid}-${idx}`;
          return (
            <button
              key={tab.id}
              id={tabId}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              className="k24-quire-tab"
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
        const tabId = `k24-quire-tab-${uid}-${idx}`;
        const panelId = `k24-quire-panel-${uid}-${idx}`;
        return (
          <div
            key={tab.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            className="k24-quire-sheet"
            hidden={!selected}
          >
            <div className="k24-quire-copy">
              <div className="k24-quire-latin">{tab.latin}</div>
              <h3 className="k24-quire-heading">{tab.heading}</h3>
              <p className="k24-quire-desc">{tab.desc}</p>
              <div className="k24-quire-meta">
                {tab.pills.map((pill) => (
                  <span key={pill} className="k24-quire-pill">
                    {pill}
                  </span>
                ))}
              </div>
            </div>
            <div className="k24-quire-art" aria-hidden="true">
              <QuireDiagram index={idx} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
