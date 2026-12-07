import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface KilnNavItem {
  readonly code: string;
  readonly label: string;
  readonly temp: string;
  readonly note: string;
}

export interface NavbarDockProps {
  readonly brand?: string;
  readonly items?: readonly KilnNavItem[];
  readonly initialIndex?: number;
  readonly defaultCompact?: boolean;
  readonly className?: string;
  readonly onSelect?: (index: number, item: KilnNavItem) => void;
}

const DEFAULT_ITEMS: readonly KilnNavItem[] = [
  { code: '01', label: '柴窑器', temp: '1260°C', note: '秋窑第 09 炉 · 荒土赤陶出窑陈列' },
  { code: '02', label: '荒胎土', temp: '980°C', note: '原矿含砂红泥 · 手揉练泥记录' },
  { code: '03', label: '金缮录', temp: '72h', note: '生漆金缮修复 · 断纹接续工坊' },
  { code: '04', label: '陶室约', temp: '14席', note: '京都与景德镇器物展室预约' },
];

const STYLES = `
.k23-dock-root,
.k23-dock-root *,
.k23-dock-root *::before,
.k23-dock-root *::after {
  box-sizing: border-box;
}
.k23-dock-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px 16px 16px;
  border-radius: 20px 14px 22px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.08) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.85) 0%, rgba(230, 220, 208, 0.45) 100%);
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
.k23-dock-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.k23-dock-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.k23-dock-emblem {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 52% 48% 46% 54% / 55% 44% 56% 45%;
  background-color: var(--k23-surface-deep, #e6dcd0);
  border: 1px solid var(--k23-accent, #b85d3b);
  display: grid;
  place-items: center;
  box-shadow: inset 0 2px 4px rgba(44, 34, 29, 0.14);
}
.k23-dock-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k23-text, #2c221d);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k23-dock-toggle {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-muted, #5e4e44);
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
}
.k23-dock-toggle:hover {
  border-color: var(--k23-accent, #b85d3b);
  color: var(--k23-accent-deep, #964628);
}
.k23-dock-toggle:focus-visible,
.k23-dock-item:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-dock-tray {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px;
  border-radius: 16px 12px 18px 13px;
  background-color: var(--k23-surface-deep, #e6dcd0);
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow: inset 0 2px 5px rgba(44, 34, 29, 0.11);
}
.k23-dock-pebble {
  position: absolute;
  top: 5px;
  left: 0;
  height: calc(100% - 10px);
  border-radius: 12px 9px 14px 10px;
  background: linear-gradient(180deg, var(--k23-btn-top, #a44d2d) 0%, var(--k23-btn-bot, #8a3d20) 100%);
  box-shadow:
    0 4px 10px -4px rgba(138, 61, 32, 0.55),
    inset 0 1px 0 rgba(255, 240, 228, 0.25);
  pointer-events: none;
  transition: none;
}
.k23-dock-root[data-k23-ready="1"] .k23-dock-pebble {
  transition:
    transform 260ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1)),
    width 260ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1));
}
.k23-dock-item {
  position: relative;
  z-index: 1;
  flex: 1 1 0;
  min-width: 0;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k23-text, #2c221d);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  padding: 8px 6px;
  border-radius: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: color 200ms ease, padding 200ms ease;
}
.k23-dock-item[aria-current="page"] {
  color: #ffffff;
}
.k23-dock-item:not([aria-current="page"]):hover {
  color: var(--k23-accent-deep, #964628);
}
.k23-dock-code {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10px;
  opacity: 0.9;
}
.k23-dock-root[data-compact="true"] .k23-dock-code {
  display: none;
}
.k23-dock-root[data-compact="true"] .k23-dock-item {
  padding: 6px 4px;
  font-size: 12px;
}
.k23-dock-ribbon {
  margin-top: 12px;
  padding: 9px 12px;
  border-radius: 12px 9px 14px 10px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}
.k23-dock-status {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--k23-text, #2c221d);
}
.k23-dock-ember {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background-color: var(--k23-accent, #b85d3b);
  box-shadow: 0 0 0 3px rgba(184, 93, 59, 0.22);
}
.k23-dock-note {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.k23-dock-temp {
  flex-shrink: 0;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
  background-color: var(--k23-surface-deep, #e6dcd0);
  padding: 3px 8px;
  border-radius: 999px;
}
@media (max-width: 420px) {
  .k23-dock-root {
    padding: 11px 10px 12px;
  }
  .k23-dock-code {
    display: none;
  }
  .k23-dock-item {
    font-size: 11.5px;
    padding: 7px 3px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-dock-root,
  .k23-dock-root *,
  .k23-dock-root *::before,
  .k23-dock-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampIndex(idx: number, len: number): number {
  if (len <= 0 || !Number.isFinite(idx)) return 0;
  return Math.max(0, Math.min(len - 1, Math.floor(idx)));
}

function getBorderLeft(el: HTMLElement): number {
  const cs = typeof window !== 'undefined' && window.getComputedStyle ? window.getComputedStyle(el) : null;
  const bl = cs ? parseFloat(cs.borderLeftWidth) : Number.NaN;
  return Number.isFinite(bl) ? bl : (el.clientLeft || 0);
}

export function NavbarDock({
  brand = '素窑 · SUYAO KILN',
  items = DEFAULT_ITEMS,
  initialIndex = 0,
  defaultCompact = false,
  className = '',
  onSelect,
}: NavbarDockProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    clampIndex(initialIndex, safeItems.length),
  );
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [indicator, setIndicator] = useState<{ x: number; width: number }>({ x: 0, width: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const boundedIndex = clampIndex(activeIndex, safeItems.length);
  const currentItem = safeItems[boundedIndex] ?? DEFAULT_ITEMS[0];

  const syncIndicator = useCallback(() => {
    const tray = trayRef.current;
    const btn = btnRefs.current[boundedIndex];
    if (!tray || !btn) return;
    const trayRect = tray.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nextX = btnRect.left - trayRect.left - getBorderLeft(tray);
    const nextW = btnRect.width;
    setIndicator((prev) =>
      prev.x === nextX && prev.width === nextW ? prev : { x: nextX, width: nextW },
    );
  }, [boundedIndex]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, compact, safeItems.length]);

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
    const tray = trayRef.current;
    if (!tray) return;
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(syncIndicator);
      observer.observe(tray);
    }
    window.addEventListener('resize', syncIndicator);
    const rafId = window.requestAnimationFrame(syncIndicator);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncIndicator);
      if (observer) observer.disconnect();
    };
  }, [syncIndicator]);

  const selectIndex = useCallback(
    (next: number, shouldFocus: boolean) => {
      const len = safeItems.length;
      if (len === 0) return;
      const wrapped = ((next % len) + len) % len;
      setActiveIndex(wrapped);
      const picked = safeItems[wrapped];
      if (picked && onSelect) onSelect(wrapped, picked);
      if (shouldFocus) {
        btnRefs.current[wrapped]?.focus({ preventScroll: true });
      }
    },
    [onSelect, safeItems],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex(boundedIndex + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex(boundedIndex - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(safeItems.length - 1, true);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`k23-kiln-root k23-dock-root${className ? ` ${className}` : ''}`}
      data-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k23-dock-head">
        <div className="k23-dock-brand">
          <span className="k23-dock-emblem" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 5h10l1.8 5.2c.6 1.8.2 3.8-1 5.3L16 18.5c-.5.6-1.2 1-2 1h-4c-.8 0-1.5-.4-2-1l-1.8-3c-1.2-1.5-1.6-3.5-1-5.3L7 5Z"
                stroke="#964628"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 11.5c2.2 1 4.8 1 7 0"
                stroke="#b85d3b"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="k23-dock-title">{brand}</span>
        </div>
        <button
          type="button"
          className="k23-dock-toggle"
          aria-pressed={compact}
          onClick={() => setCompact((prev) => !prev)}
        >
          {compact ? '展开窑签' : '精简窑签'}
        </button>
      </div>

      <nav className="k23-dock-tray" aria-label="素窑器物导览" ref={trayRef}>
        <span
          className="k23-dock-pebble"
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translate3d(${indicator.x}px, 0, 0)`,
          }}
        />
        {safeItems.map((item, idx) => {
          const isCurrent = idx === boundedIndex;
          return (
            <button
              key={`${item.code}-${item.label}`}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className="k23-dock-item"
              aria-current={isCurrent ? 'page' : undefined}
              tabIndex={isCurrent ? 0 : -1}
              onClick={() => selectIndex(idx, false)}
              onKeyDown={handleKeyDown}
            >
              <span className="k23-dock-code">{item.code}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {currentItem ? (
        <div className="k23-dock-ribbon" role="status" aria-live="polite">
          <span className="k23-dock-status">
            <span className="k23-dock-ember" aria-hidden="true" />
            <span className="k23-dock-note">{currentItem.note}</span>
          </span>
          <span className="k23-dock-temp">{currentItem.temp}</span>
        </div>
      ) : null}
    </div>
  );
}

export default NavbarDock;
