import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  title?: string;
  leftLabel?: string;
  rightLabel?: string;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
  className?: string;
}

const PRESETS = [20, 50, 80] as const;

const clampPos = (v: number, fallback: number): number =>
  Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;

const STYLES = `
.k09-cmp-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 16px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  overflow: hidden;
  overflow: clip;
}
.k09-cmp-root,
.k09-cmp-root *,
.k09-cmp-root *::before,
.k09-cmp-root *::after {
  box-sizing: border-box;
}
.k09-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 9px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k09-cmp-title {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
}
.k09-cmp-presets {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.k09-cmp-preset {
  appearance: none;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-muted, #635850);
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  padding: 3px 7px;
  border-radius: 1px;
  cursor: pointer;
  transition: background-color 0.2s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.2s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.2s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-cmp-preset[aria-pressed='true'] {
  background-color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
}
.k09-cmp-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  min-height: 196px;
  border: 1px solid var(--k09-border-ink, #1c1714);
  background-color: var(--k09-paper, #fffdf9);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k09-cmp-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.k09-cmp-layer--after {
  clip-path: inset(0 calc(100% - var(--k09-cmp-pos, 52%)) 0 0);
}
.k09-cmp-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.k09-cmp-tag {
  position: absolute;
  top: 9px;
  padding: 2px 7px;
  font-family: var(--k09-font-mono, monospace);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  pointer-events: none;
  z-index: 4;
}
.k09-cmp-tag--left {
  left: 9px;
  background-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
}
.k09-cmp-tag--right {
  right: 9px;
  background-color: rgba(250, 248, 245, 0.92);
  color: var(--k09-text, #1c1714);
  border: 1px solid var(--k09-border-ink, #1c1714);
}
.k09-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k09-cmp-pos, 52%);
  width: 2px;
  background-color: var(--k09-accent, #8c1d2c);
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 5;
}
.k09-cmp-knob {
  appearance: none;
  position: absolute;
  top: 50%;
  left: var(--k09-cmp-pos, 52%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid var(--k09-accent, #8c1d2c);
  background-color: rgba(250, 248, 245, 0.94);
  color: var(--k09-accent, #8c1d2c);
  box-shadow: 0 4px 14px rgba(28, 23, 20, 0.24), inset 0 0 0 2px var(--k09-border, #dfd7ca);
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  z-index: 6;
  padding: 0;
  transition: transform 0.16s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    background-color 0.2s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-cmp-knob:hover {
  background-color: #fffdf9;
  transform: translate(-50%, -50%) scale(1.06);
}
.k09-cmp-knob:focus-visible {
  outline: 2px solid var(--k09-border-ink, #1c1714);
  outline-offset: 3px;
}
.k09-cmp-foot {
  margin-top: 9px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--k09-muted, #635850);
}
.k09-cmp-readout {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k09-accent, #8c1d2c);
}
@media (prefers-reduced-motion: reduce) {
  .k09-cmp-root,
  .k09-cmp-root *,
  .k09-cmp-root *::before,
  .k09-cmp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function CompareSlider({
  title = '封面四色精印 / 校样线稿对照',
  leftLabel = '四色精印',
  rightLabel = '校样线稿',
  defaultPosition = 52,
  onPositionChange,
  className,
}: CompareSliderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [pos, setPos] = useState(() => clampPos(defaultPosition, 52));
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLButtonElement | null>(null);
  const winEndRef = useRef<((ev: globalThis.PointerEvent) => void) | null>(null);

  const paperId = `${uid}-paper`;
  const velvetId = `${uid}-velvet`;

  const detachWindowListeners = useCallback(() => {
    if (winEndRef.current) {
      window.removeEventListener('pointerup', winEndRef.current);
      window.removeEventListener('pointercancel', winEndRef.current);
      winEndRef.current = null;
    }
  }, []);

  useLayoutEffect(() => {
    return () => {
      draggingRef.current = false;
      detachWindowListeners();
    };
  }, [detachWindowListeners]);

  const applyPos = (next: number) => {
    const clamped = clampPos(next, pos);
    setPos(clamped);
    onPositionChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    applyPos(((clientX - rect.left) / rect.width) * 100);
  };

  const endDrag = useCallback(
    (pointerId?: number) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      detachWindowListeners();
      if (typeof pointerId === 'number' && stageRef.current) {
        try {
          stageRef.current.releasePointerCapture(pointerId);
        } catch {
          // Ignore
        }
      }
    },
    [detachWindowListeners]
  );

  const handlePointerDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    draggingRef.current = true;
    detachWindowListeners();
    const onWinEnd = (winEv: globalThis.PointerEvent) => {
      endDrag(winEv.pointerId);
    };
    winEndRef.current = onWinEnd;
    window.addEventListener('pointerup', onWinEnd);
    window.addEventListener('pointercancel', onWinEnd);
    updateFromClientX(ev.clientX);
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore synthetic PointerEvents without active pointer
    }
    knobRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (ev.pointerType === 'mouse' && ev.buttons === 0) {
      endDrag(ev.pointerId);
      return;
    }
    updateFromClientX(ev.clientX);
  };

  const handlePointerEnd = (ev: PointerEvent<HTMLDivElement>) => {
    endDrag(ev.pointerId);
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    const step = ev.shiftKey ? 10 : 5;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      applyPos(pos - step);
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      applyPos(pos + step);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      applyPos(0);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      applyPos(100);
    }
  };

  const stageStyle = { '--k09-cmp-pos': `${pos}%` } as CSSProperties;

  return (
    <div className={className ? `k09-cmp-root ${className}` : 'k09-cmp-root'}>
      <style>{STYLES}</style>
      <div className="k09-cmp-head">
        <span className="k09-cmp-title">{title}</span>
        <div className="k09-cmp-presets" role="group" aria-label="快捷比例">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="k09-cmp-preset"
              aria-pressed={pos === preset}
              onClick={() => applyPos(preset)}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stageRef}
        className="k09-cmp-stage"
        style={stageStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k09-cmp-layer">
          <svg
            className="k09-cmp-svg"
            viewBox="0 0 480 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <rect width="480" height="300" fill="#fbf9f6" />
            <g stroke="#d4cdc2" strokeWidth="0.8">
              <line x1="36" y1="0" x2="36" y2="300" />
              <line x1="156" y1="0" x2="156" y2="300" />
              <line x1="240" y1="0" x2="240" y2="300" strokeDasharray="4 4" />
              <line x1="324" y1="0" x2="324" y2="300" />
              <line x1="444" y1="0" x2="444" y2="300" />
              <line x1="0" y1="74" x2="480" y2="74" />
              <line x1="0" y1="258" x2="480" y2="258" />
            </g>
            <text
              x="240"
              y="64"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="40"
              letterSpacing="10"
              fill="none"
              stroke="#1c1714"
              strokeWidth="1"
            >
              VÉLOUR
            </text>
            <path
              d="M240 94 C272 108 300 144 312 246 L168 246 C180 144 208 108 240 94 Z"
              fill="none"
              stroke="#1c1714"
              strokeWidth="1.2"
              strokeDasharray="5 3"
            />
            <ellipse
              cx="240"
              cy="176"
              rx="52"
              ry="64"
              fill="none"
              stroke="#8c1d2c"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
            <line x1="156" y1="176" x2="324" y2="176" stroke="#8c1d2c" strokeWidth="0.7" />
            <g stroke="#1c1714" strokeWidth="1" fill="none">
              <circle cx="52" cy="276" r="5" />
              <line x1="44" y1="276" x2="60" y2="276" />
              <line x1="52" y1="268" x2="52" y2="284" />
              <text x="68" y="280" fontFamily="monospace" fontSize="10" fill="#635850" stroke="none">
                PROOF GRID · C0 M0 Y0 K100
              </text>
            </g>
          </svg>
        </div>

        <div className="k09-cmp-layer k09-cmp-layer--after">
          <svg
            className="k09-cmp-svg"
            viewBox="0 0 480 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={paperId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6efe3" />
                <stop offset="100%" stopColor="#e9dfd0" />
              </linearGradient>
              <linearGradient id={velvetId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9e2233" />
                <stop offset="55%" stopColor="#7c1624" />
                <stop offset="100%" stopColor="#4e0c16" />
              </linearGradient>
            </defs>
            <rect width="480" height="300" fill={`url(#${paperId})`} />
            <rect
              x="20"
              y="16"
              width="440"
              height="268"
              fill="none"
              stroke="#8c1d2c"
              strokeWidth="1"
              opacity="0.45"
            />
            <text
              x="240"
              y="64"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="40"
              fontWeight="700"
              letterSpacing="10"
              fill="#1c1714"
            >
              VÉLOUR
            </text>
            <line x1="60" y1="74" x2="420" y2="74" stroke="#1c1714" strokeWidth="1.5" />
            <path
              d="M240 94 C272 108 300 144 312 246 C284 256 262 244 240 254 C218 244 196 256 168 246 C180 144 208 108 240 94 Z"
              fill={`url(#${velvetId})`}
            />
            <path
              d="M240 94 C232 146 220 198 206 248"
              stroke="#faf8f5"
              strokeWidth="1.4"
              opacity="0.42"
              fill="none"
            />
            <path
              d="M240 94 C252 148 266 198 278 248"
              stroke="#2c050a"
              strokeWidth="1.6"
              opacity="0.42"
              fill="none"
            />
            <text
              x="240"
              y="278"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontStyle="italic"
              fontSize="11.5"
              fill="#8c1d2c"
            >
              AUTUMN / WINTER COUTURE · EDITION NO. 09
            </text>
          </svg>
        </div>

        <span className="k09-cmp-tag k09-cmp-tag--left">{leftLabel}</span>
        <span className="k09-cmp-tag k09-cmp-tag--right">{rightLabel}</span>
        <div className="k09-cmp-divider" aria-hidden="true" />

        <button
          ref={knobRef}
          type="button"
          className="k09-cmp-knob"
          role="slider"
          aria-label="拖动调整四色精印与校样线稿对比比例"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          onKeyDown={handleKeyDown}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.2" />
            <line x1="10" y1="2" x2="10" y2="5.5" stroke="currentColor" strokeWidth="1.2" />
            <line x1="10" y1="14.5" x2="10" y2="18" stroke="currentColor" strokeWidth="1.2" />
            <path d="M6.5 10L4 10M16 10L13.5 10" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>

      <div className="k09-cmp-foot">
        <span>拖拽印艺放大镜或使用方向键微调</span>
        <span className="k09-cmp-readout">
          {leftLabel === '四色精印' ? '精印' : leftLabel} {pos}% ·{' '}
          {rightLabel === '校样线稿' ? '校样' : rightLabel} {100 - pos}%
        </span>
      </div>
    </div>
  );
}

export default CompareSlider;
