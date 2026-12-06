import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  readonly title?: string;
  readonly beforeLabel?: string;
  readonly afterLabel?: string;
  readonly defaultPosition?: number;
  readonly min?: number;
  readonly max?: number;
  readonly className?: string;
  readonly onChange?: (position: number) => void;
}

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const STYLES = `
.k23-cmp-root,
.k23-cmp-root *,
.k23-cmp-root *::before,
.k23-cmp-root *::after {
  box-sizing: border-box;
}
.k23-cmp-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px 14px 14px;
  border-radius: 20px 14px 22px 16px;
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
.k23-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k23-cmp-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-cmp-readout {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.k23-cmp-gutter {
  padding: 4px 18px;
}
.k23-cmp-stage {
  position: relative;
  width: 100%;
  height: 186px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: ew-resize;
}
.k23-cmp-frame {
  position: absolute;
  inset: 0;
  border-radius: 15px 11px 17px 12px;
  overflow: hidden;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow: inset 0 2px 6px rgba(44, 34, 29, 0.14);
}
.k23-cmp-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k23-cmp-after {
  background:
    radial-gradient(circle at 65% 32%, rgba(199, 154, 107, 0.34), transparent 56%),
    linear-gradient(145deg, #efe2d2 0%, #dcc7b1 100%);
}
.k23-cmp-before {
  background:
    repeating-linear-gradient(0deg, rgba(44, 34, 29, 0.04) 0 2px, transparent 2px 7px),
    linear-gradient(145deg, #d7d1c8 0%, #bdb5a9 100%);
  clip-path: inset(0 calc((100 - var(--k23-pos, 50)) * 1%) 0 0);
}
.k23-cmp-badge {
  position: absolute;
  top: 9px;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 8px;
  pointer-events: none;
}
.k23-cmp-badge-l {
  left: 9px;
  background-color: rgba(44, 34, 29, 0.78);
  color: #ffffff;
}
.k23-cmp-badge-r {
  right: 9px;
  background-color: var(--k23-accent-deep, #964628);
  color: #ffffff;
}
.k23-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--k23-pos, 50) * 1%);
  width: 2px;
  transform: translateX(-50%);
  background-color: var(--k23-accent-deep, #964628);
  pointer-events: none;
}
.k23-cmp-handle {
  position: absolute;
  top: 50%;
  left: calc(var(--k23-pos, 50) * 1%);
  transform: translate(-50%, -50%);
  width: 32px;
  height: 32px;
  border-radius: 52% 48% 47% 53% / 54% 46% 54% 46%;
  border: 2px solid var(--k23-surface, #faf5ee);
  background: linear-gradient(180deg, var(--k23-btn-top, #a44d2d) 0%, var(--k23-btn-bot, #8a3d20) 100%);
  color: #ffffff;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 12px rgba(44, 34, 29, 0.36);
  cursor: ew-resize;
  z-index: 4;
}
.k23-cmp-handle:focus-visible {
  outline: 2px solid var(--k23-text, #2c221d);
  outline-offset: 2px;
}
.k23-cmp-presets {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.k23-cmp-pbtn {
  flex: 1 1 0;
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  padding: 5px 6px;
  border-radius: 10px 7px 11px 8px;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}
.k23-cmp-pbtn:hover {
  border-color: var(--k23-accent, #b85d3b);
  color: var(--k23-accent-deep, #964628);
}
.k23-cmp-pbtn:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k23-cmp-root {
    padding: 12px 10px;
  }
  .k23-cmp-stage {
    height: 162px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-cmp-root,
  .k23-cmp-root *,
  .k23-cmp-root *::before,
  .k23-cmp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function sanitizeBounds(minVal: number, maxVal: number): { low: number; high: number } {
  const rawLow = Number.isFinite(minVal) ? Math.max(0, Math.min(100, minVal)) : 0;
  const rawHigh = Number.isFinite(maxVal) ? Math.max(0, Math.min(100, maxVal)) : 100;
  return rawLow <= rawHigh ? { low: rawLow, high: rawHigh } : { low: rawHigh, high: rawLow };
}

function clampPos(value: number, low: number, high: number): number {
  const base = Number.isFinite(value) ? value : 50;
  return Math.max(low, Math.min(high, Math.round(base)));
}

export function CompareSlider({
  title = '素坯湿土 / 1260°C 柴烧成器',
  beforeLabel = '湿土素坯',
  afterLabel = '柴烧金缮',
  defaultPosition = 50,
  min = 0,
  max = 100,
  className = '',
  onChange,
}: CompareSliderProps = {}) {
  const { low, high } = sanitizeBounds(min, max);
  const [pos, setPos] = useState<number>(() => clampPos(defaultPosition, low, high));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const pointerIdRef = useRef<number | null>(null);

  const boundedPos = clampPos(pos, low, high);

  const updatePosition = useCallback(
    (next: number) => {
      const clamped = clampPos(next, low, high);
      setPos(clamped);
      if (onChange) onChange(clamped);
    },
    [high, low, onChange],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const stage = stageRef.current;
    if (stage && pointerIdRef.current !== null) {
      try {
        stage.releasePointerCapture(pointerIdRef.current);
      } catch {
        // Ignore non-active synthetic pointer release
      }
    }
    pointerIdRef.current = null;
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('pointercancel', endDrag);
  }, []);

  useEffect(() => {
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [endDrag]);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    updatePosition(pct);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback relies on window pointerup
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    updateFromClientX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updatePosition(boundedPos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updatePosition(boundedPos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      updatePosition(low);
    } else if (e.key === 'End') {
      e.preventDefault();
      updatePosition(high);
    }
  };

  const rootStyle: CssVars = { '--k23-pos': boundedPos };

  return (
    <div
      className={`k23-kiln-root k23-cmp-root${className ? ` ${className}` : ''}`}
      style={rootStyle}
    >
      <style>{STYLES}</style>
      <div className="k23-cmp-head">
        <span className="k23-cmp-title">{title}</span>
        <span className="k23-cmp-readout">窑变 {boundedPos}%</span>
      </div>

      <div className="k23-cmp-gutter">
        <div
          className="k23-cmp-stage"
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className="k23-cmp-frame">
            <div className="k23-cmp-layer k23-cmp-after" aria-hidden="true">
              <svg width="220" height="150" viewBox="0 0 220 150" fill="none">
                <ellipse cx="110" cy="130" rx="52" ry="10" fill="#2c221d" fillOpacity="0.18" />
                <path
                  d="M84 24c10-4 42-4 52 0l-3 14c17 14 27 32 24 54-3 22-17 34-30 38H93c-13-4-27-16-30-38-3-22 7-40 24-54l-3-14Z"
                  fill="#a44d2d"
                  stroke="#6e321e"
                  strokeWidth="2"
                />
                <path
                  d="M81 40c18 8 40 9 58 1 13 11 19 26 16 42-11 8-24 12-41 11-16-1-32-8-46-18 1-14 5-25 13-36Z"
                  fill="#526348"
                  fillOpacity="0.45"
                />
                <path
                  d="M98 46l8 18-6 16 11 19-4 22"
                  stroke="#c79a6b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <ellipse cx="110" cy="24" rx="26" ry="5.5" fill="#703520" stroke="#f2ebe3" strokeWidth="1.3" />
              </svg>
              <span className="k23-cmp-badge k23-cmp-badge-r">{afterLabel}</span>
            </div>

            <div className="k23-cmp-layer k23-cmp-before" aria-hidden="true">
              <svg width="220" height="150" viewBox="0 0 220 150" fill="none">
                <ellipse cx="110" cy="130" rx="52" ry="10" fill="#2c221d" fillOpacity="0.14" />
                <path
                  d="M84 24c10-4 42-4 52 0l-3 14c17 14 27 32 24 54-3 22-17 34-30 38H93c-13-4-27-16-30-38-3-22 7-40 24-54l-3-14Z"
                  fill="#9a9287"
                  stroke="#5e574e"
                  strokeWidth="2"
                />
                <path
                  d="M72 62c24 5 52 5 76 0M69 78c27 5 55 5 82 0M72 95c24 4 52 4 76 0M79 111c20 3 42 3 62 0"
                  stroke="#eae5dd"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <ellipse cx="110" cy="24" rx="26" ry="5.5" fill="#726b62" stroke="#e2dcd3" strokeWidth="1.3" />
              </svg>
              <span className="k23-cmp-badge k23-cmp-badge-l">{beforeLabel}</span>
            </div>

            <div className="k23-cmp-divider" aria-hidden="true" />
          </div>

          <div
            ref={handleRef}
            className="k23-cmp-handle"
            role="slider"
            tabIndex={0}
            aria-label="素坯湿土与柴烧成器对比位置"
            aria-valuemin={low}
            aria-valuemax={high}
            aria-valuenow={boundedPos}
            onKeyDown={handleKeyDown}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="k23-cmp-presets">
        <button type="button" className="k23-cmp-pbtn" onClick={() => updatePosition(20)}>
          素坯 20%
        </button>
        <button type="button" className="k23-cmp-pbtn" onClick={() => updatePosition(50)}>
          窑变 50%
        </button>
        <button type="button" className="k23-cmp-pbtn" onClick={() => updatePosition(80)}>
          成器 80%
        </button>
      </div>
    </div>
  );
}

export default CompareSlider;
