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

const PRESETS = [25, 50, 75] as const;

const clampPos = (v: number, fallback: number): number =>
  Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;

const STYLES = `
.k10-cmp-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 16px;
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
  overflow: hidden;
  overflow: clip;
}
.k10-cmp-root,
.k10-cmp-root *,
.k10-cmp-root *::before,
.k10-cmp-root *::after {
  box-sizing: border-box;
}
.k10-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 11px;
  flex-wrap: wrap;
}
.k10-cmp-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--k10-text, #262320);
}
.k10-cmp-jumps {
  display: inline-flex;
  gap: 4px;
  padding: 2px;
  border-radius: 999px;
  background-color: var(--k10-trough, #e0d7c7);
  border: 1px solid var(--k10-border, #d5ccbe);
}
.k10-cmp-jump {
  appearance: none;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k10-muted, #5c554c);
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  padding: 3px 8px;
  cursor: pointer;
  transition: background-color 0.2s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.2s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-cmp-jump[aria-pressed='true'] {
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-accent-deep, #5e4936);
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(38, 35, 32, 0.12);
}
.k10-cmp-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  min-height: 196px;
  border-radius: 8px;
  border: 1px solid var(--k10-border, #d5ccbe);
  background-color: var(--k10-surface, #eae3d6);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k10-cmp-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.k10-cmp-layer--honed {
  clip-path: inset(0 calc(100% - var(--k10-cmp-pos, 50%)) 0 0);
}
.k10-cmp-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.k10-cmp-tag {
  position: absolute;
  bottom: 9px;
  padding: 3px 9px;
  border-radius: 999px;
  font-family: var(--k10-font-mono, monospace);
  font-size: 9.5px;
  letter-spacing: 0.05em;
  pointer-events: none;
  z-index: 4;
}
.k10-cmp-tag--left {
  left: 9px;
  background-color: rgba(248, 245, 239, 0.92);
  color: var(--k10-accent-deep, #5e4936);
  border: 1px solid var(--k10-border, #d5ccbe);
}
.k10-cmp-tag--right {
  right: 9px;
  background-color: rgba(38, 35, 32, 0.8);
  color: #f2ede4;
}
.k10-cmp-seam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k10-cmp-pos, 50%);
  width: 2px;
  background-color: var(--k10-accent, #7c634b);
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 5;
}
.k10-cmp-grip {
  appearance: none;
  position: absolute;
  top: 50%;
  left: var(--k10-cmp-pos, 50%);
  width: 24px;
  height: 54px;
  border-radius: 999px;
  border: 1.5px solid var(--k10-accent-deep, #5e4936);
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-accent-deep, #5e4936);
  box-shadow: 0 5px 14px rgba(38, 35, 32, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 0;
  cursor: ew-resize;
  z-index: 6;
  transition: transform 0.16s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-cmp-grip:hover {
  transform: translate(-50%, -50%) scale(1.06);
}
.k10-cmp-grip:focus-visible {
  outline: 2px solid var(--k10-text, #262320);
  outline-offset: 3px;
}
.k10-cmp-flute {
  width: 2px;
  height: 22px;
  border-radius: 2px;
  background-color: var(--k10-accent, #7c634b);
}
.k10-cmp-foot {
  margin-top: 9px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--k10-muted, #5c554c);
}
.k10-cmp-readout {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k10-accent-deep, #5e4936);
}
@media (prefers-reduced-motion: reduce) {
  .k10-cmp-root,
  .k10-cmp-root *,
  .k10-cmp-root *::before,
  .k10-cmp-root *::after {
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
  title = '原矿洞石荒料 / 精磨展厅实景对照',
  leftLabel = '精磨展厅',
  rightLabel = '原矿荒料 · EL +4.20M',
  defaultPosition = 50,
  onPositionChange,
  className,
}: CompareSliderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [pos, setPos] = useState(() => clampPos(defaultPosition, 50));
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gripRef = useRef<HTMLButtonElement | null>(null);
  const winEndRef = useRef<((ev: globalThis.PointerEvent) => void) | null>(null);

  const rawId = `${uid}-raw`;
  const wallId = `${uid}-wall`;
  const lightId = `${uid}-light`;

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
    gripRef.current?.focus({ preventScroll: true });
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

  const stageStyle = { '--k10-cmp-pos': `${pos}%` } as CSSProperties;

  return (
    <div className={className ? `k10-cmp-root ${className}` : 'k10-cmp-root'}>
      <style>{STYLES}</style>
      <div className="k10-cmp-head">
        <span className="k10-cmp-title">{title}</span>
        <div className="k10-cmp-jumps" role="group" aria-label="剖面快捷位置">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="k10-cmp-jump"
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
        className="k10-cmp-stage"
        style={stageStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k10-cmp-layer">
          <svg
            className="k10-cmp-svg"
            viewBox="0 0 480 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={rawId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c9bfb0" />
                <stop offset="50%" stopColor="#b5a795" />
                <stop offset="100%" stopColor="#8f806e" />
              </linearGradient>
            </defs>
            <rect width="480" height="300" fill={`url(#${rawId})`} />
            <g stroke="#6c5e4e" fill="none" opacity="0.55">
              <path d="M0 44 Q120 38 240 48 T480 40" strokeWidth="2" />
              <path d="M0 88 Q140 96 280 84 T480 92" strokeWidth="1.6" />
              <path d="M0 136 Q110 128 240 140 T480 132" strokeWidth="2.2" />
              <path d="M0 184 Q150 192 290 180 T480 188" strokeWidth="1.8" />
              <path d="M0 232 Q120 226 260 236 T480 228" strokeWidth="2" />
            </g>
            <rect
              x="24"
              y="64"
              width="160"
              height="62"
              fill="rgba(74, 62, 49, 0.14)"
              stroke="#5c4e3f"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <rect
              x="292"
              y="122"
              width="152"
              height="94"
              fill="rgba(74, 62, 49, 0.18)"
              stroke="#5c4e3f"
              strokeWidth="1"
            />
            <g fill="#5e4f40" opacity="0.45">
              <ellipse cx="322" cy="146" rx="14" ry="3" />
              <ellipse cx="378" cy="162" rx="22" ry="3.5" />
              <ellipse cx="348" cy="192" rx="18" ry="2.8" />
              <ellipse cx="412" cy="144" rx="11" ry="2.4" />
            </g>
            <text x="454" y="34" textAnchor="end" fontFamily="monospace" fontSize="11" fill="#2f2822">
              QUARRY BENCH · EL +4.20M
            </text>
          </svg>
        </div>

        <div className="k10-cmp-layer k10-cmp-layer--honed">
          <svg
            className="k10-cmp-svg"
            viewBox="0 0 480 300"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f7f3eb" />
                <stop offset="100%" stopColor="#e5dccd" />
              </linearGradient>
              <linearGradient id={lightId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffef8" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#fffef8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="480" height="300" fill={`url(#${wallId})`} />
            <path
              d="M124 252 V136 C124 68 176 26 240 26 C304 26 356 68 356 136 V252 Z"
              fill="#ebe3d5"
              stroke="#c7bba7"
              strokeWidth="1.5"
            />
            <polygon points="184,26 296,26 346,244 134,244" fill={`url(#${lightId})`} />
            <rect x="0" y="252" width="480" height="48" fill="#dfd5c4" />
            <line x1="0" y1="252" x2="480" y2="252" stroke="#c3b6a2" strokeWidth="1.2" />
            <rect x="198" y="210" width="84" height="42" fill="#f5f0e7" stroke="#c5b8a4" strokeWidth="1.1" />
            <path
              d="M225 112 H255 C254 132 262 156 260 208 H220 C218 156 226 132 225 112 Z"
              fill="#efe8dc"
              stroke="#9e8b74"
              strokeWidth="1.2"
            />
            <ellipse cx="240" cy="209" rx="26" ry="4" fill="rgba(62, 51, 40, 0.14)" />
            <text x="26" y="34" fontFamily="monospace" fontSize="11" fill="#7c634b">
              HONED GALLERY · 420 LX
            </text>
          </svg>
        </div>

        <span className="k10-cmp-tag k10-cmp-tag--left">{leftLabel}</span>
        <span className="k10-cmp-tag k10-cmp-tag--right">{rightLabel}</span>
        <div className="k10-cmp-seam" aria-hidden="true" />

        <button
          ref={gripRef}
          type="button"
          className="k10-cmp-grip"
          role="slider"
          aria-label="拖动调整精磨展厅与原矿荒料对照比例"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          onKeyDown={handleKeyDown}
        >
          <span className="k10-cmp-flute" aria-hidden="true" />
          <span className="k10-cmp-flute" aria-hidden="true" />
        </button>
      </div>

      <div className="k10-cmp-foot">
        <span>拖动竖向雕石握柄或按方向键调节剖面</span>
        <span className="k10-cmp-readout">
          {leftLabel === '精磨展厅' ? '精磨' : leftLabel} {pos}% ·{' '}
          {rightLabel === '原矿荒料 · EL +4.20M' ? '原矿' : rightLabel} {100 - pos}%
        </span>
      </div>
    </div>
  );
}

export default CompareSlider;
