import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface GalleryWingItem {
  id: string;
  code: string;
  label: string;
  wingNote: string;
  climate: string;
}

export interface NavbarDockProps {
  brandEn?: string;
  brandCn?: string;
  wings?: GalleryWingItem[];
  defaultWingId?: string;
  onSelectWing?: (wing: GalleryWingItem) => void;
  className?: string;
}

const DEFAULT_WINGS: GalleryWingItem[] = [
  { id: 'g1', code: 'G1', label: '雕塑', wingNote: 'G1 雕塑穹廊 · 罗马洞石单体展陈', climate: '21°C · 48%RH' },
  { id: 'g2', code: 'G2', label: '器物', wingNote: 'G2 器物展厅 · 手工素石与古铜容器', climate: '20°C · 45%RH' },
  { id: 'g3', code: 'G3', label: '光影', wingNote: 'G3 光影中庭 · 北向锯齿天窗漫射', climate: '420 lx · 5200K' },
  { id: 'g4', code: 'G4', label: '典藏', wingNote: 'G4 典藏库房 · 限量编号复刻石作', climate: '19°C · 46%RH' },
];

const STYLES = `
.k10-nav-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 16px 13px;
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
.k10-nav-root,
.k10-nav-root *,
.k10-nav-root *::before,
.k10-nav-root *::after {
  box-sizing: border-box;
}
.k10-nav-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.k10-nav-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k10-nav-archmark {
  width: 18px;
  height: 20px;
  flex-shrink: 0;
  color: var(--k10-accent, #7c634b);
}
.k10-nav-name {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--k10-text, #262320);
  white-space: nowrap;
}
.k10-nav-cn {
  font-size: 11px;
  color: var(--k10-muted, #5c554c);
  white-space: nowrap;
}
.k10-nav-mode {
  appearance: none;
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: 999px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-muted, #5c554c);
  font-family: inherit;
  font-size: 11px;
  padding: 4px 10px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
  transition: background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    border-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-nav-mode[aria-pressed='true'] {
  background-color: var(--k10-accent, #7c634b);
  border-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
  box-shadow: none;
}
.k10-nav-tray {
  position: relative;
  display: flex;
  align-items: stretch;
  padding: 4px;
  border-radius: 8px;
  background-color: var(--k10-trough, #e0d7c7);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 2px 4px rgba(38, 35, 32, 0.08);
}
.k10-nav-shuttle {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 6px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid rgba(124, 99, 75, 0.22);
  box-shadow: 0 3px 8px rgba(38, 35, 32, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  pointer-events: none;
  z-index: 1;
  transition: transform 0.34s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    width 0.34s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-nav-btn {
  appearance: none;
  position: relative;
  z-index: 2;
  flex: 1 1 0;
  min-width: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--k10-muted, #5c554c);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  padding: 8px 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-nav-btn:hover,
.k10-nav-btn[aria-current='page'] {
  color: var(--k10-text, #262320);
}
.k10-nav-btn[aria-current='page'] {
  font-weight: 600;
}
.k10-nav-code {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
  letter-spacing: 0.04em;
}
.k10-nav-root[data-compact='true'] .k10-nav-label {
  display: none;
}
.k10-nav-climate {
  margin-top: 11px;
  padding: 7px 10px;
  border-radius: 6px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
  color: var(--k10-muted, #5c554c);
}
.k10-nav-wing {
  color: var(--k10-text, #262320);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k10-nav-env {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
  white-space: nowrap;
  flex-shrink: 0;
}
.k10-nav-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 400px) {
  .k10-nav-cn { display: none; }
  .k10-nav-btn { font-size: 11.5px; padding: 7px 3px; gap: 3px; }
  .k10-nav-climate { padding: 6px 8px; font-size: 10.5px; }
}
@media (max-width: 440px) {
  .k10-nav-root { padding: 12px 11px 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-nav-root,
  .k10-nav-root *,
  .k10-nav-root *::before,
  .k10-nav-root *::after {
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
  brandEn = 'MUSEUM LITHOS',
  brandCn = '素石美术馆',
  wings = DEFAULT_WINGS,
  defaultWingId,
  onSelectWing,
  className,
}: NavbarDockProps) {
  const safeWings = wings.length > 0 ? wings : DEFAULT_WINGS;
  const initIdx = Math.max(
    0,
    safeWings.findIndex((w) => w.id === defaultWingId)
  );
  const [activeIdx, setActiveIdx] = useState(initIdx);
  const [compact, setCompact] = useState(false);
  const [shuttle, setShuttle] = useState({ x: 0, w: 0 });

  const trayRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const clampedIdx = Number.isFinite(activeIdx)
    ? Math.min(Math.max(0, Math.trunc(activeIdx)), safeWings.length - 1)
    : 0;
  const activeWing = safeWings[clampedIdx] ?? safeWings[0]!;

  const measureShuttle = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (!btn) return;
    setShuttle({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, [clampedIdx]);

  const scheduleMeasure = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measureShuttle();
    });
  }, [measureShuttle]);

  useLayoutEffect(() => {
    measureShuttle();
  }, [measureShuttle, compact, safeWings.length]);

  useEffect(() => {
    const tray = trayRef.current;
    if (!tray) return undefined;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(tray);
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

  const selectIndex = (idx: number, shouldFocus: boolean) => {
    const next = (idx + safeWings.length) % safeWings.length;
    setActiveIdx(next);
    const chosen = safeWings[next];
    if (chosen && onSelectWing) onSelectWing(chosen);
    if (shouldFocus) {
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
      selectIndex(safeWings.length - 1, true);
    }
  };

  return (
    <div
      className={className ? `k10-nav-root ${className}` : 'k10-nav-root'}
      data-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k10-nav-top">
        <div className="k10-nav-brand">
          <svg className="k10-nav-archmark" viewBox="0 0 18 20" fill="none" aria-hidden="true">
            <path d="M2 18V9C2 5.13 5.13 2 9 2C12.87 2 16 5.13 16 9V18" stroke="currentColor" strokeWidth="1.5" />
            <line x1="1" y1="18" x2="17" y2="18" stroke="currentColor" strokeWidth="1.5" />
            <line x1="9" y1="7" x2="9" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          </svg>
          <span className="k10-nav-name">{brandEn}</span>
          <span className="k10-nav-cn">{brandCn}</span>
        </div>
        <button
          type="button"
          className="k10-nav-mode"
          aria-pressed={compact}
          onClick={() => setCompact((prev) => !prev)}
        >
          {compact ? '完整展名' : '简码模式'}
        </button>
      </div>

      <nav className="k10-nav-tray" aria-label="美术馆展厅导览" ref={trayRef}>
        <span
          className="k10-nav-shuttle"
          aria-hidden="true"
          style={{
            width: `${shuttle.w}px`,
            transform: `translate3d(${shuttle.x}px, 0, 0)`,
          }}
        />
        {safeWings.map((wing, idx) => (
          <button
            key={wing.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            className="k10-nav-btn"
            aria-current={idx === clampedIdx ? 'page' : undefined}
            onClick={() => selectIndex(idx, false)}
            onKeyDown={handleKeyDown}
          >
            <span className="k10-nav-code">{wing.code}</span>
            <span className="k10-nav-label">{wing.label}</span>
          </button>
        ))}
      </nav>

      <div className="k10-nav-climate" aria-live="polite">
        <span className="k10-nav-wing">{activeWing.wingNote}</span>
        <span className="k10-nav-env">{activeWing.climate}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
