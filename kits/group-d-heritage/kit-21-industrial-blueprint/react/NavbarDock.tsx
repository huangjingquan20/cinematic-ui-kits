import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface BlueprintNavItem {
  id: string;
  code: string;
  label: string;
  sheet: string;
  scale: string;
  coord: string;
}

export interface NavbarDockProps {
  items?: readonly BlueprintNavItem[];
  initialIndex?: number;
  brandCode?: string;
  subtitle?: string;
  className?: string;
  onSelect?: (item: BlueprintNavItem, index: number) => void;
}

const DEFAULT_ITEMS: readonly BlueprintNavItem[] = [
  { id: 'asm', code: 'A-01', label: '总装图', sheet: 'SHT-01 · 涡轮主总装图', scale: '1:5', coord: 'X:014 Y:008' },
  { id: 'tol', code: 'B-02', label: '公差表', sheet: 'SHT-02 · ISO 2768 形位公差', scale: '1:2', coord: 'X:128 Y:042' },
  { id: 'sec', code: 'C-03', label: '剖视层', sheet: 'SHT-03 · A-A 阶梯剖视图', scale: '1:1', coord: 'X:256 Y:095' },
  { id: 'bom', code: 'D-04', label: '材料单', sheet: 'SHT-04 · 42CrMo4 工艺清单', scale: '1:10', coord: 'X:390 Y:120' },
];

const STYLES = `
.k21-nav-root,
.k21-nav-root *,
.k21-nav-root *::before,
.k21-nav-root *::after {
  box-sizing: border-box;
}
.k21-nav-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px 14px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(rgba(103, 232, 249, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.05) 1px, transparent 1px);
  background-size: 50px 50px, 50px 50px, 10px 10px, 10px 10px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 30px rgba(3, 12, 26, 0.42), inset 0 0 0 1px rgba(103, 232, 249, 0.08);
  overflow: hidden;
  overflow: clip;
}
.k21-nav-root::before,
.k21-nav-root::after {
  content: '';
  position: absolute;
  width: 8px;
  height: 8px;
  border-color: var(--k21-accent, #67e8f9);
  border-style: solid;
  pointer-events: none;
}
.k21-nav-root::before { top: 4px; left: 4px; border-width: 1.5px 0 0 1.5px; }
.k21-nav-root::after { bottom: 4px; right: 4px; border-width: 0 1.5px 1.5px 0; }
.k21-nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-nav-brand { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k21-nav-mark {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border: 1px solid var(--k21-accent, #67e8f9);
  background: rgba(103, 232, 249, 0.1);
  color: var(--k21-accent, #67e8f9);
}
.k21-nav-title-wrap { display: flex; flex-direction: column; min-width: 0; }
.k21-nav-code {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k21-accent, #67e8f9);
  white-space: nowrap;
}
.k21-nav-sub {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k21-text-muted, #9bc3e4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k21-nav-tools { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k21-nav-coord {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  padding: 3px 6px;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.25));
  color: var(--k21-text-muted, #9bc3e4);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k21-nav-compact-btn {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.4));
  background: var(--k21-surface, #0e2d54);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 1px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
}
.k21-nav-compact-btn:hover {
  background: rgba(103, 232, 249, 0.16);
  border-color: var(--k21-accent, #67e8f9);
  color: var(--k21-accent, #67e8f9);
}
.k21-nav-compact-btn:focus-visible,
.k21-nav-item:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
.k21-nav-rail-wrap {
  position: relative;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.34));
  padding: 6px 4px;
  overflow: hidden;
  overflow: clip;
  transition: padding 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k21-nav-root.k21-nav-is-compact .k21-nav-rail-wrap { padding: 3px 4px; }
.k21-nav-list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.k21-nav-crosshair {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: rgba(103, 232, 249, 0.12);
  border-left: 1px solid var(--k21-accent, #67e8f9);
  border-right: 1px solid var(--k21-accent, #67e8f9);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), width 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k21-nav-crosshair::before,
.k21-nav-crosshair::after {
  content: '';
  position: absolute;
  left: -1px;
  right: -1px;
  height: 2px;
  background: var(--k21-accent, #67e8f9);
}
.k21-nav-crosshair::before { top: 0; }
.k21-nav-crosshair::after { bottom: 0; }
.k21-nav-item {
  position: relative;
  z-index: 1;
  appearance: none;
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--k21-text-muted, #9bc3e4);
  padding: 8px 4px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  transition: color 160ms ease, padding 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k21-nav-root.k21-nav-is-compact .k21-nav-item { padding: 5px 4px; }
.k21-nav-item:hover { color: var(--k21-text, #eef8ff); }
.k21-nav-item[aria-current="page"] { color: var(--k21-accent, #67e8f9); }
.k21-nav-idx {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 9px;
  letter-spacing: 0.08em;
  opacity: 0.85;
  line-height: 1;
}
.k21-nav-root.k21-nav-is-compact .k21-nav-idx { display: none; }
.k21-nav-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.k21-nav-status {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  background: var(--k21-surface, #0e2d54);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.24));
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k21-text-muted, #9bc3e4);
}
.k21-nav-sheet { color: var(--k21-text, #eef8ff); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k21-nav-meta-pills { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k21-nav-pill {
  padding: 1px 5px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.35));
  color: var(--k21-accent, #67e8f9);
  font-size: 10px;
  white-space: nowrap;
}
@media (max-width: 400px) {
  .k21-nav-root { padding: 10px; }
  .k21-nav-coord { display: none; }
  .k21-nav-label { font-size: 11px; }
  .k21-nav-status { font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k21-nav-root *,
  .k21-nav-root *::before,
  .k21-nav-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k21-nav-crosshair { transition: none !important; }
}
`;

export function NavbarDock({
  items = DEFAULT_ITEMS,
  initialIndex = 0,
  brandCode = 'WERK-21 · DIN A4',
  subtitle = 'REV 04 · 正交工程导航',
  className = '',
  onSelect,
}: NavbarDockProps = {}) {
  const safeInitial =
    items.length > 0 && Number.isFinite(initialIndex)
      ? Math.max(0, Math.min(items.length - 1, Math.trunc(initialIndex)))
      : 0;
  const [activeIndex, setActiveIndex] = useState<number>(safeInitial);
  const [compact, setCompact] = useState<boolean>(false);
  const [indicator, setIndicator] = useState<{ x: number; w: number }>({ x: 0, w: 0 });
  const railRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncIndicator = useCallback(() => {
    const rail = railRef.current;
    const btn = btnRefs.current[activeIndex];
    if (!rail || !btn) return;
    const railRect = rail.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setIndicator({
      x: Math.round((btnRect.left - railRect.left - rail.clientLeft) * 10) / 10,
      w: Math.round(btnRect.width * 10) / 10,
    });
  }, [activeIndex]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncIndicator);
    const rail = railRef.current;
    let ro: ResizeObserver | null = null;
    if (rail && typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncIndicator);
      ro.observe(rail);
    }
    window.addEventListener('resize', syncIndicator);
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncIndicator);
    };
  }, [syncIndicator, compact, items.length]);

  const selectIndex = (nextIdx: number, moveFocus: boolean) => {
    const item = items[nextIdx];
    if (!item) return;
    setActiveIndex(nextIdx);
    onSelect?.(item, nextIdx);
    if (moveFocus) {
      btnRefs.current[nextIdx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length === 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      selectIndex(next, true);
    }
  };

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div className={`k21-nav-root${compact ? ' k21-nav-is-compact' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-nav-header">
        <div className="k21-nav-brand">
          <span className="k21-nav-mark" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 7H13M7 1V13" stroke="currentColor" strokeWidth="1.2" />
              <rect x="4" y="4" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </span>
          <div className="k21-nav-title-wrap">
            <span className="k21-nav-code">{brandCode}</span>
            <span className="k21-nav-sub">{subtitle}</span>
          </div>
        </div>
        <div className="k21-nav-tools">
          <span className="k21-nav-coord">{activeItem?.coord ?? 'X:000 Y:000'}</span>
          <button
            type="button"
            className="k21-nav-compact-btn"
            aria-pressed={compact}
            onClick={() => setCompact((prev) => !prev)}
          >
            {compact ? '标准模式' : '紧凑模式'}
          </button>
        </div>
      </div>

      <nav
        ref={railRef}
        className="k21-nav-rail-wrap"
        aria-label="蓝图工程视口导航"
        onTransitionEnd={syncIndicator}
      >
        <div
          className="k21-nav-crosshair"
          aria-hidden="true"
          style={{
            width: `${indicator.w}px`,
            transform: `translate3d(${indicator.x}px, 0, 0)`,
          }}
        />
        <ul className="k21-nav-list">
          {items.map((item, idx) => (
            <li key={item.id}>
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k21-nav-item"
                aria-current={idx === activeIndex ? 'page' : undefined}
                onClick={() => selectIndex(idx, false)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span className="k21-nav-idx">{item.code}</span>
                <span className="k21-nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="k21-nav-status" aria-live="polite">
        <span className="k21-nav-sheet">{activeItem?.sheet ?? ''}</span>
        <div className="k21-nav-meta-pills">
          <span className="k21-nav-pill">{activeItem?.scale ?? '1:5'}</span>
          <span className="k21-nav-pill">ISO-E</span>
        </div>
      </div>
    </div>
  );
}

export default NavbarDock;
