import React, { useRef, useState } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  beforeLabel?: string;
  afterLabel?: string;
  onPositionChange?: (pct: number) => void;
  className?: string;
}

const STYLES = `
.k13-cmp-root,
.k13-cmp-root *,
.k13-cmp-root *::before,
.k13-cmp-root *::after {
  box-sizing: border-box;
}
.k13-cmp-stage {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px 14px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
[data-canvas-theme="dark"] .k13-cmp-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-cmp-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k13-cmp-pct {
  padding: 3px 9px;
  background: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
.k13-cmp-hint { font-size: 11.5px; font-weight: 800; color: var(--k13-muted, #4b5563); }
.k13-cmp-frame {
  position: relative;
  width: 100%;
  height: 230px;
  border: 3px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 6px 6px 0 var(--k13-border, #111111);
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k13-cmp-layer { position: absolute; inset: 0; }
.k13-cmp-after {
  background-color: #ffde00;
  background-image: radial-gradient(rgba(255, 46, 147, 0.34) 2px, transparent 2px);
  background-size: 12px 12px;
}
.k13-cmp-before {
  background-color: #fffbeb;
  background-image: linear-gradient(rgba(17, 17, 17, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(17, 17, 17, 0.08) 1px, transparent 1px);
  background-size: 16px 16px;
  will-change: clip-path;
}
.k13-cmp-svg { width: 100%; height: 100%; display: block; }
.k13-cmp-tag {
  position: absolute;
  top: 10px;
  z-index: 4;
  padding: 3px 8px;
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 900;
  pointer-events: none;
}
.k13-cmp-tag-l { left: 10px; background: var(--k13-surface, #ffffff); color: var(--k13-text, #111111); }
.k13-cmp-tag-r { right: 10px; background: var(--k13-accent-mint, #00e599); color: var(--k13-text, #111111); }
.k13-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 3px;
  margin-left: -1.5px;
  background: var(--k13-border, #111111);
  z-index: 6;
  pointer-events: none;
}
.k13-cmp-handle {
  position: absolute;
  top: 50%;
  width: 40px;
  height: 40px;
  margin-left: -20px;
  margin-top: -20px;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-accent, #ffde00);
  border: 3px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  cursor: ew-resize;
  transition: background-color 120ms ease, transform 100ms ease;
}
.k13-cmp-frame[data-k13-dragging="true"] .k13-cmp-handle {
  background: var(--k13-accent-alt, #ff2e93);
  transform: scale(1.06);
}
.k13-cmp-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-cmp-root *,
  .k13-cmp-root *::before,
  .k13-cmp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function CompareSlider({
  initialPosition = 52,
  beforeLabel = 'BEFORE · 黑白原稿线稿',
  afterLabel = 'AFTER · 荧光丝网成图',
  onPositionChange,
  className = '',
}: CompareSliderProps) {
  const [pos, setPos] = useState<number>(Math.round(Math.min(100, Math.max(0, initialPosition))));
  const [dragging, setDragging] = useState<boolean>(false);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const updatePos = (next: number) => {
    const clamped = Math.round(Math.min(100, Math.max(0, next)));
    setPos(clamped);
    onPositionChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (!rect.width) return;
    updatePos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    updateFromClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic event fallback */
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updatePos(pos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updatePos(pos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      updatePos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      updatePos(100);
    }
  };

  return (
    <div className={`k13-root k13-cmp-root k13-stage k13-cmp-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k13-cmp-bar">
        <span className="k13-cmp-pct">对比进度 {pos}%</span>
        <span className="k13-cmp-hint">拖拽或按 ← → 键调节</span>
      </div>

      <div
        ref={frameRef}
        className="k13-cmp-frame"
        data-k13-dragging={dragging ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k13-cmp-layer k13-cmp-after">
          <svg className="k13-cmp-svg" viewBox="0 0 480 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <polygon points="0,230 165,0 320,0 155,230" fill="#2563eb" stroke="#111111" strokeWidth="3" />
            <polygon
              points="365,30 383,52 412,48 400,74 422,94 393,99 387,128 363,111 337,125 339,96 314,84 339,70 335,41 360,54"
              fill="#ff2e93"
              stroke="#111111"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <text x="368" y="84" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="14" fontWeight="900" fill="#111111">
              DROP
            </text>
            <text x="368" y="100" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="14" fontWeight="900" fill="#111111">
              #09
            </text>
            <g>
              <rect x="176" y="42" width="128" height="106" rx="14" fill="#00e599" stroke="#111111" strokeWidth="3.5" />
              <polygon points="196,42 212,18 228,42" fill="#ff2e93" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
              <polygon points="252,42 268,18 284,42" fill="#ff2e93" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
              <rect x="196" y="68" width="88" height="44" rx="6" fill="#111111" />
              <circle cx="222" cy="90" r="10" fill="#ffde00" />
              <circle cx="258" cy="90" r="10" fill="#ffde00" />
              <rect x="214" y="124" width="52" height="12" rx="3" fill="#ffffff" stroke="#111111" strokeWidth="2.5" />
              <rect x="194" y="148" width="92" height="44" rx="8" fill="#ffffff" stroke="#111111" strokeWidth="3.5" />
              <path d="M214 166H266M214 176H248" stroke="#111111" strokeWidth="3" />
            </g>
            <g stroke="#111111" strokeWidth="2">
              <circle cx="34" cy="196" r="9" fill="#ffffff" />
              <path d="M34 183V209M21 196H47" />
              <rect x="332" y="182" width="118" height="28" fill="#ffffff" strokeWidth="2.5" />
              <path
                d="M342 188V204M348 188V204M356 188V204M362 188V204M372 188V204M378 188V204M388 188V204M398 188V204M406 188V204M416 188V204M426 188V204M436 188V204"
                stroke="#111111"
                strokeWidth="3"
              />
            </g>
          </svg>
          <span className="k13-cmp-tag k13-cmp-tag-r">{afterLabel}</span>
        </div>

        <div
          className="k13-cmp-layer k13-cmp-before"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <svg className="k13-cmp-svg" viewBox="0 0 480 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <polygon points="0,230 165,0 320,0 155,230" fill="none" stroke="#111111" strokeWidth="1.6" strokeDasharray="6 4" />
            <polygon
              points="365,30 383,52 412,48 400,74 422,94 393,99 387,128 363,111 337,125 339,96 314,84 339,70 335,41 360,54"
              fill="none"
              stroke="#111111"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text x="368" y="84" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="13" fontWeight="800" fill="#111111">
              DRAFT
            </text>
            <text x="368" y="100" textAnchor="middle" fontFamily="ui-monospace,monospace" fontSize="12" fontWeight="800" fill="#111111">
              140mm
            </text>
            <g fill="none" stroke="#111111">
              <rect x="176" y="42" width="128" height="106" rx="14" strokeWidth="2.2" />
              <polygon points="196,42 212,18 228,42" strokeWidth="2" />
              <polygon points="252,42 268,18 284,42" strokeWidth="2" />
              <rect x="196" y="68" width="88" height="44" rx="6" strokeWidth="2" strokeDasharray="4 3" />
              <circle cx="222" cy="90" r="10" strokeWidth="2" />
              <circle cx="258" cy="90" r="10" strokeWidth="2" />
              <path d="M222 76V104M208 90H236M258 76V104M244 90H272" strokeWidth="1.2" />
              <rect x="214" y="124" width="52" height="12" rx="3" strokeWidth="1.8" />
              <rect x="194" y="148" width="92" height="44" rx="8" strokeWidth="2.2" />
              <path d="M164 42V192M158 42H170M158 192H170" strokeWidth="1.5" />
              <text x="128" y="122" fontFamily="ui-monospace,monospace" fontSize="11" fontWeight="800" fill="#111111" stroke="none">
                140mm
              </text>
            </g>
            <g stroke="#111111" strokeWidth="1.6" fill="none">
              <circle cx="34" cy="196" r="9" />
              <path d="M34 183V209M21 196H47" />
              <rect x="332" y="182" width="118" height="28" strokeDasharray="4 3" />
            </g>
          </svg>
          <span className="k13-cmp-tag k13-cmp-tag-l">{beforeLabel}</span>
        </div>

        <div className="k13-cmp-divider" style={{ left: `${pos}%` }} aria-hidden="true" />
        <div
          className="k13-cmp-handle"
          style={{ left: `${pos}%` }}
          role="slider"
          tabIndex={0}
          aria-label="丝网印刷前后对比滑块"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`${pos}% 线稿对比`}
          onKeyDown={handleKeyDown}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.5 5L2.5 10L7.5 15M12.5 5L17.5 10L12.5 15" stroke="#111111" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default CompareSlider;
