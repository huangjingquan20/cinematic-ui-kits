import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  title?: string;
  initialPosition?: number;
  className?: string;
  onPositionChange?: (pos: number) => void;
}

const STYLES = `
.k16-cmp-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
[data-canvas-theme="dark"] .k16-cmp-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-cmp-stage *, .k16-cmp-stage *::before, .k16-cmp-stage *::after { box-sizing: border-box; }
.k16-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k16-cmp-title { margin: 0; font-size: 14px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-cmp-jumps { display: inline-flex; gap: 5px; }
.k16-cmp-jump {
  appearance: none;
  border: 1.5px solid var(--k16-border, #f5b8d9);
  padding: 4px 8px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
}
.k16-cmp-jump:focus-visible, .k16-cmp-knob:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-cmp-viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 170px;
  border-radius: 18px;
  border: 2px solid var(--k16-border, #f5b8d9);
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.k16-cmp-layer { position: absolute; inset: 0; }
.k16-cmp-before { clip-path: inset(0 calc(100% - var(--k16-pos, 55%)) 0 0); }
.k16-cmp-svg { width: 100%; height: 100%; display: block; }
.k16-cmp-pill { position: absolute; top: 10px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 900; pointer-events: none; }
.k16-cmp-pill-l { left: 10px; background: #fffbfd; color: #2a0f24; border: 1.5px solid #e7c2d6; }
.k16-cmp-pill-r { right: 10px; background: var(--k16-lemon, #ffe047); color: #2a0f24; box-shadow: 0 2px 0 #d4b000; }
.k16-cmp-line { position: absolute; top: 0; bottom: 0; left: var(--k16-pos, 55%); width: 3px; margin-left: -1.5px; background: #ffffff; pointer-events: none; }
.k16-cmp-knob {
  position: absolute;
  top: 50%;
  left: var(--k16-pos, 55%);
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 2.5px solid #ffffff;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  box-shadow: 0 4px 0 #7b0741, 0 8px 16px rgba(196, 18, 107, 0.28);
  z-index: 4;
}
.k16-cmp-foot { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; font-weight: 700; color: var(--k16-muted, #6d4764); }
.k16-cmp-readout { color: var(--k16-accent-deep, #c4126b); font-weight: 900; font-variant-numeric: tabular-nums; }
@media (max-width: 420px) {
  .k16-cmp-stage { padding: 12px; border-radius: 20px; }
  .k16-cmp-knob { width: 36px; height: 36px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-cmp-stage, .k16-cmp-stage *, .k16-cmp-stage *::before, .k16-cmp-stage *::after {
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
  title = '普通静置果汁 vs 爆珠强气泡',
  initialPosition = 55,
  className = '',
  onPositionChange,
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const [pos, setPos] = useState(() => clampPos(initialPosition, 55));
  const draggingRef = useRef(false);
  const knobRef = useRef<HTMLDivElement | null>(null);

  const updatePos = (next: number) => {
    const clamped = clampPos(next, 55);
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
      // Ignore synthetic capture failures
    }
    updateFromClientX(ev.clientX, ev.currentTarget);
    knobRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(ev.clientX, ev.currentTarget);
  };

  const handlePointerUp = (ev: PointerEvent<HTMLDivElement>) => {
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

  const fizzBgId = `k16-cmp-fbg-${uid}`;
  const fizzLiqId = `k16-cmp-fliq-${uid}`;
  const stillBgId = `k16-cmp-sbg-${uid}`;
  const viewportStyle = { '--k16-pos': `${pos}%` } as CSSProperties;

  return (
    <div className={`k16-cmp-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k16-cmp-head">
        <h3 className="k16-cmp-title">{title}</h3>
        <div className="k16-cmp-jumps" role="group" aria-label="快速定位比例">
          {[25, 55, 85].map((pct) => (
            <button key={pct} type="button" className="k16-cmp-jump" onClick={() => updatePos(pct)}>
              {`${pct}%`}
            </button>
          ))}
        </div>
      </div>

      <div
        className="k16-cmp-viewport"
        style={viewportStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div className="k16-cmp-layer" aria-hidden="true">
          <svg className="k16-cmp-svg" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={fizzBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffe5f3" />
                <stop offset="100%" stopColor="#ffd0ea" />
              </linearGradient>
              <linearGradient id={fizzLiqId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff6cb5" />
                <stop offset="100%" stopColor="#c4126b" />
              </linearGradient>
            </defs>
            <rect width="400" height="225" fill={`url(#${fizzBgId})`} />
            <circle cx="88" cy="54" r="14" fill="#ffe047" opacity="0.9" />
            <circle cx="318" cy="68" r="16" fill="#6ef2c4" opacity="0.9" />
            <circle cx="332" cy="148" r="11" fill="#7c2ae8" opacity="0.7" />
            <path d="M148 48h104l-14 142c-2 10-10 17-20 17h-36c-10 0-18-7-20-17L148 48Z" fill="#fffbfd" stroke="#2a0f24" strokeWidth="3" />
            <path d="M156 86h88l-11 98c-1 8-8 14-16 14h-34c-8 0-15-6-16-14l-11-98Z" fill={`url(#${fizzLiqId})`} />
            <circle cx="182" cy="156" r="8" fill="#ffffff" opacity="0.82" />
            <circle cx="212" cy="134" r="10" fill="#ffe047" opacity="0.92" />
            <circle cx="196" cy="108" r="7" fill="#6ef2c4" opacity="0.92" />
            <circle cx="224" cy="96" r="6" fill="#ffffff" opacity="0.9" />
            <circle cx="174" cy="124" r="5" fill="#ffffff" opacity="0.88" />
            <circle cx="204" cy="68" r="8" fill="#ffe047" />
            <circle cx="184" cy="56" r="5" fill="#6ef2c4" />
            <circle cx="222" cy="60" r="6" fill="#ff3d9a" />
          </svg>
          <span className="k16-cmp-pill k16-cmp-pill-r">3.8x 强气泡爆珠</span>
        </div>

        <div className="k16-cmp-layer k16-cmp-before" aria-hidden="true">
          <svg className="k16-cmp-svg" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={stillBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f7edf2" />
                <stop offset="100%" stopColor="#ebd8e3" />
              </linearGradient>
            </defs>
            <rect width="400" height="225" fill={`url(#${stillBgId})`} />
            <path d="M148 48h104l-14 142c-2 10-10 17-20 17h-36c-10 0-18-7-20-17L148 48Z" fill="#faf5f8" stroke="#6d4764" strokeWidth="2.5" />
            <path d="M158 106h84l-9 78c-1 8-8 14-16 14h-34c-8 0-15-6-16-14l-9-78Z" fill="#df9ebc" />
            <line x1="158" y1="106" x2="242" y2="106" stroke="#b97296" strokeWidth="2" />
          </svg>
          <span className="k16-cmp-pill k16-cmp-pill-l">0 气泡静置果汁</span>
        </div>

        <div className="k16-cmp-line" aria-hidden="true" />

        <div
          ref={knobRef}
          className="k16-cmp-knob"
          role="slider"
          tabIndex={0}
          aria-label="拖动对比静置果汁与爆珠强气泡"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`静置果汁占比 ${pos}%`}
          onKeyDown={handleKeyDown}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7 5L2.5 10 7 15M13 5l4.5 5-4.5 5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="k16-cmp-foot">
        <span>拖拽手柄或按左右方向键体验充气反差</span>
        <span className="k16-cmp-readout">{`静置 ${pos}% · 爆珠 ${100 - pos}%`}</span>
      </div>
    </div>
  );
}

export default CompareSlider;
