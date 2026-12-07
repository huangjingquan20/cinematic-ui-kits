import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CodexChapterItem {
  readonly roman: string;
  readonly label: string;
  readonly code: string;
  readonly incipit: string;
}

export interface NavbarDockProps {
  readonly brand?: string;
  readonly crestLetter?: string;
  readonly chapters?: readonly CodexChapterItem[];
  readonly initialIndex?: number;
  readonly defaultCompact?: boolean;
  readonly className?: string;
  readonly onSelect?: (index: number, item: CodexChapterItem) => void;
}

const DEFAULT_CHAPTERS: readonly CodexChapterItem[] = [
  { roman: 'I.', label: '经卷', code: 'MS. LAT. 1348', incipit: '卷一 · 小牛皮对开圣咏原抄本' },
  { roman: 'II.', label: '泥金', code: 'FOL. 42v', incipit: '卷二 · 锤炼金箔与青金石细密画' },
  { roman: 'III.', label: '蜡印', code: 'SIG. VII', incipit: '卷三 · 威尼斯朱砂蜂蜡纹章钤印' },
  { roman: 'IV.', label: '馆藏', code: 'ARCH. IV', incipit: '卷四 · 恒湿珍本库编目与借阅' },
];

const STYLES = `
.k24-folio-nav,
.k24-folio-nav *,
.k24-folio-nav *::before,
.k24-folio-nav *::after {
  box-sizing: border-box;
}
.k24-folio-nav {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px 15px 15px;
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
.k24-folio-mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 4px 10px;
  border-bottom: 1px double var(--k24-border, #ccb98e);
  margin-bottom: 10px;
}
.k24-folio-script {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k24-folio-crest {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 50%;
  background-color: var(--k24-accent, #8f251b);
  color: var(--k24-surface, #f8f0dc);
  display: grid;
  place-items: center;
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 12px;
  font-weight: 700;
  box-shadow: inset 0 0 0 2px rgba(196, 154, 56, 0.65);
}
.k24-folio-brand {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k24-text, #231a12);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k24-folio-mode {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k24-gold-ink, #75520e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-gold-ink, #75520e);
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}
.k24-folio-mode:hover {
  background-color: var(--k24-gold-ink, #75520e);
  color: #ffffff;
}
.k24-folio-mode:focus-visible,
.k24-folio-chap:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-folio-ribbon-bar {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 4px 4px 12px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
}
.k24-folio-tassel {
  position: absolute;
  bottom: 3px;
  left: 0;
  height: 5px;
  background-color: var(--k24-accent, #8f251b);
  border-radius: 1px 1px 4px 4px;
  pointer-events: none;
  transition: none;
}
.k24-folio-nav[data-k24-ready="1"] .k24-folio-tassel {
  transition:
    transform 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1)),
    width 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-folio-tassel::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 4px;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 5px solid var(--k24-accent, #8f251b);
}
.k24-folio-chap {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k24-muted, #574636);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 12.5px;
  font-weight: 700;
  padding: 7px 4px;
  border-radius: 3px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: color 180ms ease, background-color 180ms ease;
}
.k24-folio-chap[aria-current="page"] {
  color: var(--k24-accent, #8f251b);
  background-color: rgba(143, 37, 27, 0.08);
}
.k24-folio-chap:not([aria-current="page"]):hover {
  color: var(--k24-text, #231a12);
}
.k24-folio-roman {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 11px;
  color: var(--k24-gold-ink, #75520e);
}
.k24-folio-nav[data-compact="true"] .k24-folio-roman {
  display: none;
}
.k24-folio-colophon {
  margin-top: 10px;
  padding: 8px 10px;
  background-color: var(--k24-surface-deep, #e3d3ad);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
}
.k24-folio-incipit {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--k24-text, #231a12);
  font-weight: 600;
}
.k24-folio-code {
  flex-shrink: 0;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-lapis, #243b6b);
}
@media (max-width: 420px) {
  .k24-folio-nav {
    padding: 11px 10px;
  }
  .k24-folio-roman {
    display: none;
  }
  .k24-folio-chap {
    font-size: 12px;
    padding: 6px 2px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-folio-nav,
  .k24-folio-nav *,
  .k24-folio-nav *::before,
  .k24-folio-nav *::after {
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

export function NavbarDock({
  brand = 'SCRIPTORIUM AUREUM',
  crestLetter = 'S',
  chapters = DEFAULT_CHAPTERS,
  initialIndex = 0,
  defaultCompact = false,
  className = '',
  onSelect,
}: NavbarDockProps = {}) {
  const safeChapters = chapters.length > 0 ? chapters : DEFAULT_CHAPTERS;
  const [active, setActive] = useState<number>(() => clampIdx(initialIndex, safeChapters.length));
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [tassel, setTassel] = useState<{ x: number; width: number }>({ x: 0, width: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bounded = clampIdx(active, safeChapters.length);
  const current = safeChapters[bounded] ?? DEFAULT_CHAPTERS[0];

  const syncTassel = useCallback(() => {
    const bar = barRef.current;
    const btn = btnRefs.current[bounded];
    if (!bar || !btn) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const inset = Math.min(10, btnRect.width * 0.16);
    const nextX = btnRect.left - barRect.left - getBorderLeft(bar) + inset;
    const nextW = Math.max(12, btnRect.width - inset * 2);
    setTassel((prev) =>
      prev.x === nextX && prev.width === nextW ? prev : { x: nextX, width: nextW },
    );
  }, [bounded]);

  useLayoutEffect(() => {
    syncTassel();
  }, [syncTassel, compact, safeChapters.length]);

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
    const bar = barRef.current;
    if (!bar) return;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncTassel);
      ro.observe(bar);
    }
    window.addEventListener('resize', syncTassel);
    const rafId = window.requestAnimationFrame(syncTassel);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncTassel);
      if (ro) ro.disconnect();
    };
  }, [syncTassel]);

  const selectChap = useCallback(
    (next: number, shouldFocus: boolean) => {
      const len = safeChapters.length;
      if (len === 0) return;
      const wrapped = ((next % len) + len) % len;
      setActive(wrapped);
      const picked = safeChapters[wrapped];
      if (picked && onSelect) onSelect(wrapped, picked);
      if (shouldFocus) btnRefs.current[wrapped]?.focus({ preventScroll: true });
    },
    [onSelect, safeChapters],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectChap(bounded + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectChap(bounded - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectChap(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectChap(safeChapters.length - 1, true);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`k24-codex-root k24-folio-nav${className ? ` ${className}` : ''}`}
      data-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k24-folio-mast">
        <div className="k24-folio-script">
          <span className="k24-folio-crest" aria-hidden="true">
            {crestLetter}
          </span>
          <span className="k24-folio-brand">{brand}</span>
        </div>
        <button
          type="button"
          className="k24-folio-mode"
          aria-pressed={compact}
          onClick={() => setCompact((c) => !c)}
        >
          {compact ? '显示卷号' : '缩略卷号'}
        </button>
      </div>

      <nav className="k24-folio-ribbon-bar" aria-label="抄本卷帙章节导览" ref={barRef}>
        <span
          className="k24-folio-tassel"
          aria-hidden="true"
          style={{
            width: `${tassel.width}px`,
            transform: `translate3d(${tassel.x}px, 0, 0)`,
          }}
        />
        {safeChapters.map((chap, idx) => {
          const isCurrent = idx === bounded;
          return (
            <button
              key={chap.code}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className="k24-folio-chap"
              aria-current={isCurrent ? 'page' : undefined}
              tabIndex={isCurrent ? 0 : -1}
              onClick={() => selectChap(idx, false)}
              onKeyDown={handleKeyDown}
            >
              <span className="k24-folio-roman">{chap.roman}</span>
              <span>{chap.label}</span>
            </button>
          );
        })}
      </nav>

      {current ? (
        <div className="k24-folio-colophon" role="status" aria-live="polite">
          <span className="k24-folio-incipit">{current.incipit}</span>
          <span className="k24-folio-code">{current.code}</span>
        </div>
      ) : null}
    </div>
  );
}

export default NavbarDock;
