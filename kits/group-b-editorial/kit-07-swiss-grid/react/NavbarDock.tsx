import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface NavbarDockItem {
  id: string;
  num: string;
  label: string;
  code: string;
  desc: string;
}

export interface NavbarDockProps {
  className?: string;
  brand?: string;
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  onSelect?: (id: string) => void;
}

type K07CssVars = React.CSSProperties & Record<`--k07-${string}`, string | number>;

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'overview', num: '01', label: '概览', code: 'SEC A-01', desc: '国际主义模数排印与 8mm 建筑基线总纲' },
  { id: 'exhibits', num: '02', label: '展品', code: 'SEC B-04', desc: '苏黎世精密游标仪器、立面原稿与声学模型' },
  { id: 'specs', num: '03', label: '规格', code: 'SEC C-08', desc: 'DIN 1451 刻度公差与无酸纸材技术规范' },
  { id: 'archive', num: '04', label: '年鉴', code: 'SEC D-12', desc: '2026 年度策展卷宗、展厅导览与馆藏名录' },
];

const STYLES = `
.k07-nav-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-accent-soft: rgba(225, 29, 46, 0.08);
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-nav-stage, .k07-nav-stage *, .k07-nav-stage *::before, .k07-nav-stage *::after { box-sizing: border-box; }
.k07-nav-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-nav-ruler-wrap { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 220ms var(--k07-ease), margin-bottom 220ms var(--k07-ease); margin-bottom: 10px; }
.k07-nav-stage.k07-is-compact .k07-nav-ruler-wrap { grid-template-rows: 0fr; margin-bottom: 0; }
.k07-nav-ruler-inner { overflow: hidden; }
.k07-nav-ruler-card { background: var(--k07-surface); border: 1px solid var(--k07-border); padding: 7px 10px 5px; }
.k07-nav-ruler-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); margin-bottom: 4px; }
.k07-nav-ruler-idx { color: var(--k07-accent); font-weight: 700; }
.k07-nav-ruler-svg { display: block; width: 100%; height: 16px; }
.k07-nav-bar { display: flex; align-items: stretch; background: var(--k07-surface); border: 1px solid var(--k07-border-strong); min-height: 44px; transition: min-height 200ms var(--k07-ease); }
.k07-nav-stage.k07-is-compact .k07-nav-bar { min-height: 36px; }
.k07-nav-brand { display: inline-flex; align-items: center; gap: 7px; padding: 0 11px; border-right: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--k07-text); flex-shrink: 0; }
.k07-nav-reg-bar { width: 3px; height: 14px; background: var(--k07-accent); display: inline-block; }
.k07-nav-rail { position: relative; display: flex; flex: 1 1 auto; min-width: 0; }
.k07-nav-btn { position: relative; flex: 1 1 0; appearance: none; border: 0; border-right: 1px solid var(--k07-border); background: transparent; color: var(--k07-muted); padding: 9px 6px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer; font-family: var(--k07-font-sans); font-size: 12px; font-weight: 600; letter-spacing: 0.02em; white-space: nowrap; transition: color 180ms var(--k07-ease), background-color 180ms var(--k07-ease), padding 200ms var(--k07-ease); }
.k07-nav-btn:last-of-type { border-right: 0; }
.k07-nav-stage.k07-is-compact .k07-nav-btn { padding: 6px 5px; }
.k07-nav-btn:hover { color: var(--k07-text); background: var(--k07-surface-alt); }
.k07-nav-btn.k07-is-active { color: var(--k07-text); background: var(--k07-accent-soft); }
.k07-nav-num { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); transition: color 180ms var(--k07-ease); }
.k07-nav-btn.k07-is-active .k07-nav-num { color: var(--k07-accent); font-weight: 700; }
.k07-nav-caliper { position: absolute; bottom: 0; left: 0; height: 2px; width: var(--k07-rail-w, 25%); background: var(--k07-accent); pointer-events: none; transform: translate3d(var(--k07-rail-x, 0px), 0, 0); transition: transform 220ms var(--k07-ease), width 220ms var(--k07-ease); }
.k07-nav-caliper::after { content: ""; position: absolute; left: 50%; bottom: 2px; width: 6px; height: 4px; background: var(--k07-accent); transform: translateX(-50%); }
.k07-nav-compact-btn { appearance: none; border: 0; border-left: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 0 10px; font-family: var(--k07-font-mono); font-size: 11px; font-weight: 600; letter-spacing: 0.04em; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease); }
.k07-nav-compact-btn:hover { background: var(--k07-text); color: var(--k07-surface); }
.k07-nav-compact-btn[aria-pressed="true"] { background: var(--k07-accent); color: var(--k07-surface); border-left-color: var(--k07-accent); }
.k07-nav-telemetry { margin-top: 10px; background: var(--k07-surface); border: 1px solid var(--k07-border); padding: 10px 12px; }
.k07-nav-telemetry-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.k07-nav-code { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; font-weight: 700; letter-spacing: 0.09em; color: var(--k07-accent); flex-shrink: 0; }
.k07-nav-desc { font-size: 12px; color: var(--k07-text); margin: 0; flex: 1 1 auto; }
.k07-nav-progress-track { position: relative; height: 3px; background: var(--k07-surface-alt); overflow: hidden; }
.k07-nav-progress-fill { position: absolute; inset: 0; background: var(--k07-accent); transform-origin: left center; transition: transform 240ms var(--k07-ease); }
@media (max-width: 440px) {
  .k07-nav-brand { padding: 0 7px; font-size: 10px; }
  .k07-nav-num { display: none; }
  .k07-nav-compact-btn { padding: 0 7px; font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k07-nav-stage, .k07-nav-stage *, .k07-nav-stage *::before, .k07-nav-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function NavbarDock({
  className = '',
  brand = 'ZH.07',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  onSelect,
}: NavbarDockProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const initialIndex = Math.max(
    0,
    safeItems.findIndex((item) => item.id === defaultActiveId)
  );
  const [activeIdx, setActiveIdx] = useState<number>(initialIndex);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [caliper, setCaliper] = useState<{ x: number; w: number }>({ x: 0, w: 64 });

  const railRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const measure = useCallback(() => {
    const activeBtn = btnRefs.current[activeIdx];
    if (!activeBtn) return;
    setCaliper({ x: activeBtn.offsetLeft, w: activeBtn.offsetWidth });
  }, [activeIdx]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(measure);
    const rail = railRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && rail) {
      ro = new ResizeObserver(measure);
      ro.observe(rail);
    } else {
      window.addEventListener('resize', measure);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener('resize', measure);
      }
    };
  }, [measure, compact, safeItems.length]);

  const handleSelect = (idx: number, focus: boolean) => {
    const total = safeItems.length;
    const next = ((idx % total) + total) % total;
    setActiveIdx(next);
    onSelect?.(safeItems[next].id);
    if (focus) btnRefs.current[next]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelect(activeIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelect(activeIdx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelect(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelect(safeItems.length - 1, true);
    }
  };

  const activeItem = safeItems[activeIdx] || safeItems[0];
  const caliperStyle: K07CssVars = {
    '--k07-rail-x': `${caliper.x}px`,
    '--k07-rail-w': `${caliper.w}px`,
  };
  const rootClasses = ['k07-root', 'k07-nav-stage', compact ? 'k07-is-compact' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      <style>{STYLES}</style>
      <div className="k07-nav-ruler-wrap">
        <div className="k07-nav-ruler-inner">
          <div className="k07-nav-ruler-card">
            <div className="k07-nav-ruler-meta">
              <span>ZÜRICH ARCHIV · GRID 1:50</span>
              <span className="k07-nav-ruler-idx">
                IDX {String(activeIdx + 1).padStart(2, '0')}/{String(safeItems.length).padStart(2, '0')}
              </span>
            </div>
            <svg className="k07-nav-ruler-svg" viewBox="0 0 520 16" preserveAspectRatio="none" aria-hidden="true">
              <line x1="0" y1="15" x2="520" y2="15" stroke="#d6dae2" strokeWidth="1" />
              <g stroke="#5a6270" strokeWidth="1">
                <line x1="1" y1="4" x2="1" y2="15" stroke="#e11d2e" />
                <line x1="27" y1="10" x2="27" y2="15" />
                <line x1="53" y1="10" x2="53" y2="15" />
                <line x1="79" y1="10" x2="79" y2="15" />
                <line x1="105" y1="10" x2="105" y2="15" />
                <line x1="130" y1="5" x2="130" y2="15" stroke="#111318" />
                <line x1="156" y1="10" x2="156" y2="15" />
                <line x1="182" y1="10" x2="182" y2="15" />
                <line x1="208" y1="10" x2="208" y2="15" />
                <line x1="234" y1="10" x2="234" y2="15" />
                <line x1="260" y1="4" x2="260" y2="15" stroke="#e11d2e" />
                <line x1="286" y1="10" x2="286" y2="15" />
                <line x1="312" y1="10" x2="312" y2="15" />
                <line x1="338" y1="10" x2="338" y2="15" />
                <line x1="364" y1="10" x2="364" y2="15" />
                <line x1="390" y1="5" x2="390" y2="15" stroke="#111318" />
                <line x1="416" y1="10" x2="416" y2="15" />
                <line x1="442" y1="10" x2="442" y2="15" />
                <line x1="468" y1="10" x2="468" y2="15" />
                <line x1="494" y1="10" x2="494" y2="15" />
                <line x1="519" y1="4" x2="519" y2="15" stroke="#e11d2e" />
              </g>
              <g fill="#5a6270" fontFamily="ui-monospace, Menlo, monospace" fontSize="7.5">
                <text x="5" y="9">00</text>
                <text x="134" y="9">25</text>
                <text x="264" y="9">50</text>
                <text x="394" y="9">75</text>
                <text x="498" y="9">100</text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      <nav className="k07-nav-bar" aria-label="苏黎世建筑年展导航">
        <div className="k07-nav-brand">
          <span className="k07-nav-reg-bar" aria-hidden="true" />
          <span>{brand}</span>
        </div>

        <div className="k07-nav-rail" ref={railRef}>
          {safeItems.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className={isActive ? 'k07-nav-btn k07-is-active' : 'k07-nav-btn'}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(idx, false)}
                onKeyDown={handleKeyDown}
              >
                <span className="k07-nav-num">{item.num}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
          <span className="k07-nav-caliper" style={caliperStyle} aria-hidden="true" />
        </div>

        <button
          type="button"
          className="k07-nav-compact-btn"
          aria-pressed={compact}
          aria-label="切换紧凑蓝图模式"
          onClick={() => setCompact((v) => !v)}
        >
          <span>{compact ? '展开' : '紧凑'}</span>
        </button>
      </nav>

      <div className="k07-nav-telemetry" aria-live="polite">
        <div className="k07-nav-telemetry-top">
          <span className="k07-nav-code">{activeItem.code}</span>
          <p className="k07-nav-desc">{activeItem.desc}</p>
        </div>
        <div className="k07-nav-progress-track">
          <div
            className="k07-nav-progress-fill"
            style={{ transform: `scaleX(${((activeIdx + 1) / safeItems.length).toFixed(4)})` }}
          />
        </div>
      </div>
    </div>
  );
}

export default NavbarDock;
