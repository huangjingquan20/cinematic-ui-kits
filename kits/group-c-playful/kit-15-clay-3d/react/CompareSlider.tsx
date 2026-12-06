import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  title?: string;
  initialPosition?: number;
  className?: string;
  onPositionChange?: (pos: number) => void;
}

const STYLES = `
.k15-cmp-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k15-cmp-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-cmp-stage *, .k15-cmp-stage *::before, .k15-cmp-stage *::after { box-sizing: border-box; }
.k15-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k15-cmp-title { margin: 0; font-size: 14px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-cmp-presets { display: inline-flex; gap: 6px; }
.k15-cmp-preset {
  appearance: none;
  border: 0;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}
.k15-cmp-preset:focus-visible, .k15-cmp-handle:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-cmp-viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 170px;
  border-radius: 22px;
  background: var(--k15-well, #f4e6d6);
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  box-shadow: inset 0 4px 10px rgba(138, 97, 73, 0.18), inset 0 -4px 8px rgba(255, 255, 255, 0.78);
}
.k15-cmp-layer { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.k15-cmp-before { clip-path: inset(0 calc(100% - var(--k15-pos, 54%)) 0 0); }
.k15-cmp-svg { width: 100%; height: 100%; display: block; }
.k15-cmp-badge { position: absolute; top: 10px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; pointer-events: none; }
.k15-cmp-badge-left { left: 10px; background: #efe0cf; color: #33201c; }
.k15-cmp-badge-right { right: 10px; background: var(--k15-butter, #fde4a2); color: var(--k15-butter-ink, #33201c); }
.k15-cmp-divider { position: absolute; top: 0; bottom: 0; left: var(--k15-pos, 54%); width: 3px; margin-left: -1.5px; background: #fff9f1; pointer-events: none; }
.k15-cmp-handle {
  position: absolute;
  top: 50%;
  left: var(--k15-pos, 54%);
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 2px solid #fff9f1;
  background: var(--k15-accent-deep, #b8382a);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  box-shadow: 0 8px 16px rgba(99, 57, 41, 0.28), inset 0 4px 6px rgba(255, 206, 194, 0.5);
  z-index: 4;
}
.k15-cmp-foot { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; font-weight: 700; color: var(--k15-muted, #6e554e); }
.k15-cmp-val { color: var(--k15-accent-deep, #b8382a); font-weight: 800; font-variant-numeric: tabular-nums; }
@media (max-width: 420px) {
  .k15-cmp-stage { padding: 12px; border-radius: 24px; }
  .k15-cmp-handle { width: 36px; height: 36px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-cmp-stage, .k15-cmp-stage *, .k15-cmp-stage *::before, .k15-cmp-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

function clampPos(v: number, fallback: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;
}

export function CompareSlider({
  title = '素坯生陶 vs 1180°C 窑变釉',
  initialPosition = 54,
  className = '',
  onPositionChange,
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const [pos, setPos] = useState(() => clampPos(initialPosition, 54));
  const draggingRef = useRef(false);
  const handleRef = useRef<HTMLDivElement | null>(null);

  const updatePos = (next: number) => {
    const clamped = clampPos(next, 54);
    setPos(clamped);
    if (onPositionChange) onPositionChange(clamped);
  };

  const updateFromClientX = (clientX: number, target: HTMLDivElement) => {
    const rect = target.getBoundingClientRect();
    if (!rect.width) return;
    updatePos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (ev: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore synthetic capture errors
    }
    updateFromClientX(ev.clientX, ev.currentTarget);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(ev.clientX, ev.currentTarget);
  };

  const handlePointerEnd = (ev: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    } catch {
      // Ignore if not captured
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const step = ev.shiftKey ? 10 : 5;
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      updatePos(pos - step);
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      updatePos(pos + step);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      updatePos(0);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      updatePos(100);
    }
  };

  const glazeBgId = `k15-cmp-gbg-${uid}`;
  const glazePotId = `k15-cmp-gpot-${uid}`;
  const bisqueBgId = `k15-cmp-bbg-${uid}`;
  const viewportStyle = { '--k15-pos': `${pos}%` } as CSSProperties;

  return (
    <div className={`k15-cmp-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k15-cmp-head">
        <h3 className="k15-cmp-title">{title}</h3>
        <div className="k15-cmp-presets" role="group" aria-label="快捷对比比例">
          {[20, 54, 85].map((pct) => (
            <button
              key={pct}
              type="button"
              className="k15-cmp-preset"
              onClick={() => updatePos(pct)}
            >
              {`${pct}%`}
            </button>
          ))}
        </div>
      </div>

      <div
        className="k15-cmp-viewport"
        style={viewportStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div className="k15-cmp-layer k15-cmp-after" aria-hidden="true">
          <svg className="k15-cmp-svg" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={glazeBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff9f1" />
                <stop offset="100%" stopColor="#fce8d5" />
              </linearGradient>
              <radialGradient id={glazePotId} cx="36%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#fff8f5" />
                <stop offset="58%" stopColor="#ff9a8d" />
                <stop offset="100%" stopColor="#cf5c4f" />
              </radialGradient>
            </defs>
            <rect width="400" height="225" fill={`url(#${glazeBgId})`} />
            <ellipse cx="200" cy="184" rx="108" ry="18" fill="#dfb99c" opacity="0.55" />
            <circle cx="318" cy="64" r="24" fill="#fde4a2" opacity="0.85" />
            <path
              d="M138 174c-18 0-30-14-30-31 0-16 11-28 26-30 7-22 28-38 56-38 22 0 41 11 50 28 19 2 34 18 34 38 0 19-14 33-34 33H138Z"
              fill={`url(#${glazePotId})`}
            />
            <ellipse cx="176" cy="108" rx="28" ry="11" fill="#ffffff" opacity="0.62" />
            <path d="M268 158c18-16 26-34 28-52" fill="none" stroke="#4d8f68" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="290" cy="122" rx="12" ry="7" fill="#b7e4c7" transform="rotate(-24 290 122)" />
          </svg>
          <span className="k15-cmp-badge k15-cmp-badge-right">1180°C 窑变釉</span>
        </div>

        <div className="k15-cmp-layer k15-cmp-before" aria-hidden="true">
          <svg className="k15-cmp-svg" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={bisqueBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#efe3d6" />
                <stop offset="100%" stopColor="#dfcbb7" />
              </linearGradient>
            </defs>
            <rect width="400" height="225" fill={`url(#${bisqueBgId})`} />
            <ellipse cx="200" cy="184" rx="108" ry="18" fill="#baa089" opacity="0.5" />
            <path
              d="M138 174c-18 0-30-14-30-31 0-16 11-28 26-30 7-22 28-38 56-38 22 0 41 11 50 28 19 2 34 18 34 38 0 19-14 33-34 33H138Z"
              fill="#ceb39b"
              stroke="#9e7f67"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle cx="158" cy="134" r="3" fill="#9e7f67" opacity="0.65" />
            <circle cx="194" cy="148" r="2.5" fill="#9e7f67" opacity="0.65" />
            <circle cx="222" cy="128" r="3" fill="#9e7f67" opacity="0.65" />
            <circle cx="176" cy="112" r="2.2" fill="#9e7f67" opacity="0.6" />
          </svg>
          <span className="k15-cmp-badge k15-cmp-badge-left">1020°C 素坯生陶</span>
        </div>

        <div className="k15-cmp-divider" aria-hidden="true" />

        <div
          ref={handleRef}
          className="k15-cmp-handle"
          role="slider"
          tabIndex={0}
          aria-label="拖动对比未上釉素坯与窑变釉面"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`素坯占比 ${pos}%`}
          onKeyDown={handleKeyDown}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M7 5L2.5 10 7 15M13 5l4.5 5-4.5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="k15-cmp-foot">
        <span>支持鼠标拖拽、触屏滑动与方向键微调</span>
        <span className="k15-cmp-val">{`素坯 ${pos}% · 釉面 ${100 - pos}%`}</span>
      </div>
    </div>
  );
}

export default CompareSlider;
