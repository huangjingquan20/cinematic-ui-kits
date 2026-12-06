import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface NavbarDockItem {
  id: string;
  num: string;
  label: string;
  folio: string;
  note: string;
}

export interface NavbarDockProps {
  brand?: string;
  issue?: string;
  deckLeft?: string;
  deckRight?: string;
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  onSelect?: (item: NavbarDockItem) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'cover', num: '01', label: '封面', folio: 'P. 014', note: '丝绒光影与建筑廓形 · 封面专题' },
  { id: 'couture', num: '02', label: '高定', folio: 'P. 042', note: '工坊手工褶皱与斜裁工艺图录' },
  { id: 'interview', num: '03', label: '专访', folio: 'P. 088', note: '与三位织物策展人的午后对谈' },
  { id: 'catalog', num: '04', label: '书目', folio: 'P. 146', note: '纸张克重索引与往期典藏书目' },
];

const STYLES = `
.k09-nav-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 18px 14px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-nav-root,
.k09-nav-root *,
.k09-nav-root *::before,
.k09-nav-root *::after {
  box-sizing: border-box;
}
.k09-nav-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
}
.k09-nav-brand {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}
.k09-nav-title {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--k09-text, #1c1714);
  line-height: 1;
}
.k09-nav-issue {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--k09-accent, #8c1d2c);
  white-space: nowrap;
}
.k09-nav-fold {
  appearance: none;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-muted, #635850);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: 4px 9px;
  border-radius: 1px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    background-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-nav-fold:hover {
  color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
}
.k09-nav-fold[aria-pressed='true'] {
  background-color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
}
.k09-nav-deckwrap {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity 0.26s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
  opacity: 1;
}
.k09-nav-root[data-folded='true'] .k09-nav-deckwrap {
  grid-template-rows: 0fr;
  opacity: 0;
}
.k09-nav-deckinner {
  overflow: hidden;
  min-height: 0;
}
.k09-nav-deck {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 0 0 10px;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 12px;
  color: var(--k09-muted, #635850);
}
.k09-nav-rule {
  border-top: 2px solid var(--k09-border-ink, #1c1714);
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  height: 5px;
  margin-bottom: 2px;
}
.k09-nav-bar {
  position: relative;
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
}
.k09-nav-item {
  appearance: none;
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--k09-muted, #635850);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13px;
  letter-spacing: 0.04em;
  padding: 10px 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-nav-item:hover {
  color: var(--k09-text, #1c1714);
}
.k09-nav-item[aria-current='page'] {
  color: var(--k09-accent, #8c1d2c);
  font-weight: 600;
}
.k09-nav-num {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  opacity: 0.72;
}
.k09-nav-ink {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  background-color: var(--k09-accent, #8c1d2c);
  pointer-events: none;
  transition: transform 0.34s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    width 0.34s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-nav-folio {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  font-size: 12px;
  color: var(--k09-text, #1c1714);
}
.k09-nav-foliocode {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k09-accent, #8c1d2c);
  letter-spacing: 0.06em;
  flex-shrink: 0;
}
.k09-nav-foliotext {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  color: var(--k09-muted, #635850);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k09-nav-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: -2px;
}
@container (max-width: 400px) {
  .k09-nav-title { font-size: 17px; letter-spacing: 0.1em; }
  .k09-nav-num { display: none; }
  .k09-nav-item { font-size: 12.5px; padding: 9px 4px; }
  .k09-nav-deck { font-size: 11px; }
}
@media (max-width: 440px) {
  .k09-nav-root { padding: 13px 12px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-nav-root,
  .k09-nav-root *,
  .k09-nav-root *::before,
  .k09-nav-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function NavbarDock({
  brand = 'VÉLOUR',
  issue = 'NO. 09 · 帷幕志',
  deckLeft = '巴黎 · 上海 · 秋冬季高定影像特刊',
  deckRight = 'ISSN 2096-0914',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  onSelect,
  className,
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const initialIndex = Math.max(
    0,
    safeItems.findIndex((it) => it.id === defaultActiveId)
  );
  const [activeIdx, setActiveIdx] = useState(initialIndex);
  const [folded, setFolded] = useState(false);
  const [inkRect, setInkRect] = useState({ x: 0, w: 0 });

  const barRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const clampedIdx = Number.isFinite(activeIdx)
    ? Math.min(Math.max(0, Math.trunc(activeIdx)), safeItems.length - 1)
    : 0;
  const currentItem = safeItems[clampedIdx] ?? safeItems[0]!;

  const measureInk = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (!btn) return;
    setInkRect({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, [clampedIdx]);

  const scheduleMeasure = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measureInk();
    });
  }, [measureInk]);

  useLayoutEffect(() => {
    measureInk();
  }, [measureInk, safeItems.length]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(bar);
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

  const selectIndex = (idx: number, focusTarget: boolean) => {
    const next = (idx + safeItems.length) % safeItems.length;
    setActiveIdx(next);
    const chosen = safeItems[next];
    if (chosen && onSelect) onSelect(chosen);
    if (focusTarget) {
      btnRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      selectIndex(clampedIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      selectIndex(clampedIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      selectIndex(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      selectIndex(safeItems.length - 1, true);
    }
  };

  return (
    <div
      className={className ? `k09-nav-root ${className}` : 'k09-nav-root'}
      data-folded={folded ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <header className="k09-nav-head">
        <div className="k09-nav-brand">
          <span className="k09-nav-title">{brand}</span>
          <span className="k09-nav-issue">{issue}</span>
        </div>
        <button
          type="button"
          className="k09-nav-fold"
          aria-pressed={folded}
          onClick={() => setFolded((prev) => !prev)}
        >
          {folded ? '展开刊头' : '折起刊头'}
        </button>
      </header>

      <div className="k09-nav-deckwrap">
        <div className="k09-nav-deckinner">
          <div className="k09-nav-deck">
            <span>{deckLeft}</span>
            <span>{deckRight}</span>
          </div>
        </div>
      </div>

      <div className="k09-nav-rule" aria-hidden="true" />

      <nav className="k09-nav-bar" aria-label="刊物栏目导览" ref={barRef}>
        {safeItems.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            className="k09-nav-item"
            aria-current={idx === clampedIdx ? 'page' : undefined}
            onClick={() => selectIndex(idx, false)}
            onKeyDown={handleKeyDown}
          >
            <span className="k09-nav-num">{item.num}</span>
            <span>{item.label}</span>
          </button>
        ))}
        <span
          className="k09-nav-ink"
          aria-hidden="true"
          style={{
            width: `${inkRect.w}px`,
            transform: `translate3d(${inkRect.x}px, 0, 0)`,
          }}
        />
      </nav>

      <div className="k09-nav-folio" aria-live="polite">
        <span className="k09-nav-foliocode">{currentItem.folio}</span>
        <span className="k09-nav-foliotext">{currentItem.note}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
