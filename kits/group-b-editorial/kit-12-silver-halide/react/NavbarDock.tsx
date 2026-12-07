import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ContactFrameItem {
  id: string;
  code: string;
  label: string;
  meta: string;
}

export interface NavbarDockProps {
  brand?: string;
  frames?: ContactFrameItem[];
  defaultFrameIndex?: number;
  defaultWedgeOpen?: boolean;
  onFrameSelect?: (frame: ContactFrameItem, index: number) => void;
}

const DEFAULT_FRAMES: ContactFrameItem[] = [
  { id: '12a', code: '12A', label: '印相', meta: 'FRAME 12A · 硫酸钡纤维印相' },
  { id: '13a', code: '13A', label: '分区', meta: 'FRAME 13A · 十一阶分区测光' },
  { id: '14a', code: '14A', label: '纸基', meta: 'FRAME 14A · 315g 收藏纸基' },
  { id: '15a', code: '15A', label: '典藏', meta: 'FRAME 15A · 硒调色限量典藏' },
];

const ZONE_STEPS = [
  { label: '0', bg: '#0b0b0a', fg: '#fbfbf9' },
  { label: 'I', bg: '#1c1c1a', fg: '#fbfbf9' },
  { label: 'II', bg: '#30302d', fg: '#fbfbf9' },
  { label: 'III', bg: '#454541', fg: '#fbfbf9' },
  { label: 'IV', bg: '#5c5c57', fg: '#fbfbf9' },
  { label: 'V', bg: '#787872', fg: '#fbfbf9' },
  { label: 'VI', bg: '#94948d', fg: '#111111' },
  { label: 'VII', bg: '#b2b2ab', fg: '#111111' },
  { label: 'VIII', bg: '#cecec7', fg: '#111111' },
  { label: 'IX', bg: '#e6e6e0', fg: '#111111' },
  { label: 'X', bg: '#fbfbf9', fg: '#111111' },
] as const;

const STYLES = `
.k12-strip-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-strip-root *, .k12-strip-root *::before, .k12-strip-root *::after {
  box-sizing: border-box;
}
.k12-strip-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k12-border, #d0d0ca);
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.k12-strip-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--k12-mono, 'SFMono-Regular', ui-monospace, monospace);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--k12-accent, #111111);
}
.k12-strip-mark {
  display: inline-block;
  width: 10px;
  height: 10px;
  background-color: var(--k12-accent, #111111);
  box-shadow: inset 3px 0 0 var(--k12-surface, #fbfbf9);
}
.k12-strip-wedge-btn {
  appearance: none;
  padding: 4px 10px;
  border: 1px solid var(--k12-accent, #111111);
  border-radius: 0;
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 0.18s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    color 0.18s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    transform 0.16s ease;
}
.k12-strip-wedge-btn:hover, .k12-strip-wedge-btn[aria-expanded='true'] {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-strip-wedge-btn:active {
  transform: translateY(1px);
}
.k12-strip-wedge-btn:focus-visible, .k12-strip-frame:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-strip-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
}
.k12-strip-mask {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background-color: var(--k12-accent, #111111);
  pointer-events: none;
  transition: transform 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    width 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    opacity 0.16s ease;
}
.k12-strip-frame {
  position: relative;
  z-index: 1;
  appearance: none;
  border: none;
  border-right: 1px solid var(--k12-border, #d0d0ca);
  background-color: transparent;
  color: var(--k12-text, #151514);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 9px 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  transition: color 0.18s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-strip-frame:last-child { border-right: none; }
.k12-strip-frame:hover { color: var(--k12-accent, #111111); }
.k12-strip-frame[aria-current='page'] { color: var(--k12-surface, #fbfbf9); }
.k12-strip-code {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  opacity: 0.72;
}
.k12-strip-wedge-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-strip-wedge-wrap[data-open='true'] {
  grid-template-rows: 1fr;
}
.k12-strip-wedge-inner {
  overflow: hidden;
  min-height: 0;
}
.k12-strip-zones {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(11, minmax(0, 1fr));
  border: 1px solid var(--k12-accent, #111111);
}
.k12-strip-z {
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 9px;
  font-weight: 600;
}
.k12-strip-foot {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k12-muted, #52524e);
}
.k12-strip-readout {
  color: var(--k12-text, #151514);
  font-weight: 600;
}
@media (max-width: 440px) {
  .k12-strip-root { padding: 10px; }
  .k12-strip-code { display: none; }
  .k12-strip-z { font-size: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-strip-root *, .k12-strip-root *::before, .k12-strip-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampFrame(raw: number | undefined, len: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function NavbarDock({
  brand = 'ARGENTUM · 12A',
  frames,
  defaultFrameIndex = 0,
  defaultWedgeOpen = false,
  onFrameSelect,
}: NavbarDockProps = {}) {
  const safeFrames = frames && frames.length > 0 ? frames : DEFAULT_FRAMES;
  const wedgeId = useId();

  const [activeIdx, setActiveIdx] = useState(() => clampFrame(defaultFrameIndex, safeFrames.length));
  const [wedgeOpen, setWedgeOpen] = useState(Boolean(defaultWedgeOpen));
  const [maskPos, setMaskPos] = useState({ left: 0, width: 0, ready: false });

  const trackRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const bounded = Math.min(Math.max(0, activeIdx), safeFrames.length - 1);
  const currentFrame = safeFrames[bounded] ?? safeFrames[0];

  const syncMask = useCallback(() => {
    const btn = btnRefs.current[bounded];
    if (!btn) return;
    setMaskPos({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [bounded]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      syncMask();
    });
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncMask, safeFrames.length, wedgeOpen]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        syncMask();
      });
    });
    ro.observe(track);
    return () => {
      ro.disconnect();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncMask]);

  const choose = (next: number, moveFocus: boolean) => {
    const wrapped = ((next % safeFrames.length) + safeFrames.length) % safeFrames.length;
    setActiveIdx(wrapped);
    const chosen = safeFrames[wrapped];
    if (chosen) onFrameSelect?.(chosen, wrapped);
    if (moveFocus) btnRefs.current[wrapped]?.focus({ preventScroll: true });
  };

  const onKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      choose(bounded + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      choose(bounded - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      choose(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      choose(safeFrames.length - 1, true);
    }
  };

  return (
    <header className="k12-strip-root">
      <style>{STYLES}</style>
      <div className="k12-strip-bar">
        <div className="k12-strip-brand">
          <span className="k12-strip-mark" aria-hidden="true" />
          <span>{brand}</span>
        </div>
        <button
          type="button"
          className="k12-strip-wedge-btn"
          aria-expanded={wedgeOpen}
          aria-controls={wedgeId}
          onClick={() => setWedgeOpen((prev) => !prev)}
        >
          灰阶标尺 Z0–ZX
        </button>
      </div>

      <nav
        className="k12-strip-track"
        aria-label="银盐接触样片导航"
        ref={trackRef}
        style={{ gridTemplateColumns: `repeat(${safeFrames.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k12-strip-mask"
          aria-hidden="true"
          style={{
            width: `${maskPos.width}px`,
            transform: `translate3d(${maskPos.left}px, 0, 0)`,
            opacity: maskPos.ready ? 1 : 0,
          }}
        />
        {safeFrames.map((frame, idx) => {
          const isCurr = idx === bounded;
          return (
            <button
              key={frame.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className="k12-strip-frame"
              aria-current={isCurr ? 'page' : undefined}
              tabIndex={isCurr ? 0 : -1}
              onClick={() => choose(idx, false)}
              onKeyDown={onKeyDown}
            >
              <span className="k12-strip-code">{frame.code}</span>
              <span>{frame.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="k12-strip-wedge-wrap" id={wedgeId} data-open={String(wedgeOpen)}>
        <div className="k12-strip-wedge-inner">
          <div className="k12-strip-zones" aria-label="十一级分区曝光灰阶">
            {ZONE_STEPS.map((z) => (
              <span
                key={z.label}
                className="k12-strip-z"
                style={{ backgroundColor: z.bg, color: z.fg }}
              >
                {z.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="k12-strip-foot">
        <span>BARYTA PRESS</span>
        <span className="k12-strip-readout" aria-live="polite">
          {currentFrame ? currentFrame.meta : ''}
        </span>
      </div>
    </header>
  );
}

export default NavbarDock;
