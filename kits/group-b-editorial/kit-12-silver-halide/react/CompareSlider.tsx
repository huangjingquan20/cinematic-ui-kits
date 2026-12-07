import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  kicker?: string;
  leftLabel?: string;
  rightLabel?: string;
  defaultPosition?: number;
  stops?: number[];
  onPositionChange?: (position: number) => void;
}

const DEFAULT_STOPS = [25, 50, 75];

const STYLES = `
.k12-proof-root {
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
.k12-proof-root *, .k12-proof-root *::before, .k12-proof-root *::after {
  box-sizing: border-box;
}
.k12-proof-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  flex-wrap: wrap;
}
.k12-proof-kicker {
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-proof-readout {
  color: var(--k12-muted, #52524e);
  font-variant-numeric: tabular-nums;
}
.k12-proof-stage {
  position: relative;
  width: 100%;
  height: 174px;
  border: 2px solid var(--k12-accent, #111111);
  background-color: #111111;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k12-proof-pane {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.k12-proof-pane svg {
  width: 100%;
  height: 100%;
  display: block;
}
.k12-proof-neg {
  clip-path: inset(0 calc(100% - var(--k12-proof-pos, 50%)) 0 0);
}
.k12-proof-label {
  position: absolute;
  bottom: 8px;
  padding: 3px 8px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  pointer-events: none;
}
.k12-proof-label-l {
  left: 8px;
  background-color: #fbfbf9;
  color: #111111;
  border: 1px solid #111111;
}
.k12-proof-label-r {
  right: 8px;
  background-color: #111111;
  color: #fbfbf9;
  border: 1px solid #fbfbf9;
}
.k12-proof-rule {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k12-proof-pos, 50%);
  width: 2px;
  background-color: #111111;
  box-shadow: 0 0 0 1px #fbfbf9;
  transform: translateX(-1px);
  pointer-events: none;
}
.k12-proof-knob {
  appearance: none;
  position: absolute;
  top: 50%;
  left: var(--k12-proof-pos, 50%);
  width: 32px;
  height: 32px;
  border-radius: 0;
  border: 2px solid #111111;
  background: linear-gradient(90deg, #111111 0%, #111111 50%, #fbfbf9 50%, #fbfbf9 100%);
  box-shadow: 0 0 0 1px #fbfbf9;
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  cursor: ew-resize;
  transition: transform 0.16s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-proof-knob:hover { transform: translate(-50%, -50%) scale(1.06); }
.k12-proof-knob:active { transform: translate(-50%, -50%) scale(0.95); }
.k12-proof-knob:focus-visible, .k12-proof-stop:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-proof-arrow-l {
  color: #fbfbf9;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
.k12-proof-arrow-r {
  color: #111111;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
.k12-proof-bar {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k12-proof-stops {
  display: inline-flex;
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
}
.k12-proof-stop {
  appearance: none;
  border: none;
  border-right: 1px solid var(--k12-border, #d0d0ca);
  border-radius: 0;
  background-color: transparent;
  color: var(--k12-text, #151514);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  padding: 5px 10px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.k12-proof-stop:last-child { border-right: none; }
.k12-proof-stop:hover { background-color: var(--k12-surface-recessed, #e7e7e2); }
.k12-proof-stop[aria-pressed='true'] {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-proof-tip {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k12-muted, #52524e);
}
@media (max-width: 440px) {
  .k12-proof-root { padding: 10px; }
  .k12-proof-stage { height: 156px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-proof-root *, .k12-proof-root *::before, .k12-proof-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampSplit(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 50;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function CompareSlider({
  kicker = 'NEGATIVE / POSITIVE SPLIT',
  leftLabel = '银盐负片',
  rightLabel = '硒调正像',
  defaultPosition = 50,
  stops,
  onPositionChange,
}: CompareSliderProps = {}) {
  const validStops =
    stops && stops.length > 0
      ? Array.from(new Set(stops.filter((v) => Number.isFinite(v)).map((v) => clampSplit(v))))
      : DEFAULT_STOPS;
  const safeStops = validStops.length > 0 ? validStops : DEFAULT_STOPS;

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [pct, setPct] = useState(() => clampSplit(defaultPosition));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(false);
  const pidRef = useRef<number | null>(null);
  const unbindWinRef = useRef<(() => void) | null>(null);

  const commit = useCallback(
    (nextRaw: number) => {
      const clamped = clampSplit(nextRaw);
      setPct(clamped);
      onPositionChange?.(clamped);
    },
    [onPositionChange],
  );

  const stopDrag = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    if (stageRef.current && pidRef.current !== null) {
      try {
        stageRef.current.releasePointerCapture(pidRef.current);
      } catch {
        /* ignore synthetic release */
      }
    }
    pidRef.current = null;
    if (unbindWinRef.current) {
      unbindWinRef.current();
      unbindWinRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopDrag();
  }, [stopDrag]);

  const projectX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    commit(((clientX - rect.left) / rect.width) * 100);
  };

  const handleDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.button !== 0) return;
    stopDrag();
    activeRef.current = true;
    pidRef.current = ev.pointerId;
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore synthetic capture */
    }
    const onWin = (winEv: globalThis.PointerEvent) => {
      if (pidRef.current !== null && winEv.pointerId !== pidRef.current) return;
      stopDrag();
    };
    window.addEventListener('pointerup', onWin);
    window.addEventListener('pointercancel', onWin);
    unbindWinRef.current = () => {
      window.removeEventListener('pointerup', onWin);
      window.removeEventListener('pointercancel', onWin);
    };
    projectX(ev.clientX);
  };

  const handleMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (!activeRef.current) return;
    if (pidRef.current !== null && ev.pointerId !== pidRef.current) return;
    if (ev.pointerType === 'mouse' && ev.buttons === 0) {
      stopDrag();
      return;
    }
    projectX(ev.clientX);
  };

  const handleEnd = (ev: PointerEvent<HTMLDivElement>) => {
    if (pidRef.current !== null && ev.pointerId !== pidRef.current) return;
    stopDrag();
  };

  const handleKey = (ev: KeyboardEvent<HTMLButtonElement>) => {
    const step = ev.shiftKey ? 10 : 2;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      commit(pct - step);
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      commit(pct + step);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      commit(0);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      commit(100);
    }
  };

  const posBgId = `k12-pos-${uid}`;
  const negBgId = `k12-neg-${uid}`;
  const rootStyle = { '--k12-proof-pos': `${pct}%` } as CSSProperties;

  return (
    <section className="k12-proof-root" style={rootStyle} aria-label="银盐负片与硒调正像对比">
      <style>{STYLES}</style>
      <div className="k12-proof-top">
        <span className="k12-proof-kicker">{kicker}</span>
        <span className="k12-proof-readout" aria-live="polite">
          {leftLabel} {pct}% / {rightLabel} {100 - pct}%
        </span>
      </div>

      <div
        className="k12-proof-stage"
        ref={stageRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleEnd}
        onPointerCancel={handleEnd}
      >
        <div className="k12-proof-pane k12-proof-pos" aria-hidden="true">
          <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <linearGradient id={posBgId} x1="0" y1="0" x2="420" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f6f6f2" />
                <stop offset="65%" stopColor="#b8b8b0" />
                <stop offset="100%" stopColor="#363632" />
              </linearGradient>
            </defs>
            <rect width="420" height="180" fill={`url(#${posBgId})`} />
            <polygon points="0,180 180,22 420,22 420,180" fill="#181817" />
            <polygon points="118,180 210,70 420,70 420,180" fill="#ecece6" />
            <polygon points="172,180 242,102 420,102 420,180" fill="#121211" />
            <polygon points="228,180 278,134 420,134 420,180" fill="#fbfbf9" />
            <rect x="44" y="26" width="52" height="154" fill="#111111" />
            <rect x="96" y="26" width="12" height="154" fill="#fbfbf9" />
            <circle cx="330" cy="48" r="18" fill="#fbfbf9" />
          </svg>
        </div>

        <div className="k12-proof-pane k12-proof-neg" aria-hidden="true">
          <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <linearGradient id={negBgId} x1="0" y1="0" x2="420" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#141413" />
                <stop offset="65%" stopColor="#565651" />
                <stop offset="100%" stopColor="#d4d4ce" />
              </linearGradient>
            </defs>
            <rect width="420" height="180" fill={`url(#${negBgId})`} />
            <polygon points="0,180 180,22 420,22 420,180" fill="#e8e8e2" />
            <polygon points="118,180 210,70 420,70 420,180" fill="#1d1d1b" />
            <polygon points="172,180 242,102 420,102 420,180" fill="#efefea" />
            <polygon points="228,180 278,134 420,134 420,180" fill="#111111" />
            <rect x="44" y="26" width="52" height="154" fill="#f3f3ee" />
            <rect x="96" y="26" width="12" height="154" fill="#151514" />
            <circle cx="330" cy="48" r="18" fill="#111111" />
          </svg>
        </div>

        <span className="k12-proof-label k12-proof-label-l">{leftLabel}</span>
        <span className="k12-proof-label k12-proof-label-r">{rightLabel}</span>

        <div className="k12-proof-rule" aria-hidden="true" />
        <button
          type="button"
          className="k12-proof-knob"
          role="slider"
          tabIndex={0}
          aria-label={`拖动对比${leftLabel}与${rightLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${leftLabel} ${pct}%，${rightLabel} ${100 - pct}%`}
          onKeyDown={handleKey}
        >
          <span className="k12-proof-arrow-l" aria-hidden="true">‹</span>
          <span className="k12-proof-arrow-r" aria-hidden="true">›</span>
        </button>
      </div>

      <div className="k12-proof-bar">
        <div className="k12-proof-stops" role="group" aria-label="快速定位比例">
          {safeStops.map((val) => (
            <button
              key={val}
              type="button"
              className="k12-proof-stop"
              aria-pressed={pct === val}
              onClick={() => commit(val)}
            >
              {val}%
            </button>
          ))}
        </div>
        <span className="k12-proof-tip">SHIFT + ARROW = ±10%</span>
      </div>
    </section>
  );
}

export default CompareSlider;
