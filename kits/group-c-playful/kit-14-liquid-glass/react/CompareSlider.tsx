import React, { useId, useRef, useState } from 'react';

export interface CompareSliderProps {
  className?: string;
  title?: string;
  beforeLabel?: string;
  afterLabel?: string;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
}

const STYLES = `
.k14-cmp-stage,
.k14-cmp-stage *,
.k14-cmp-stage *::before,
.k14-cmp-stage *::after {
  box-sizing: border-box;
}
.k14-cmp-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 18px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.k14-cmp-head { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k14-cmp-title { font-size: 13px; font-weight: 700; letter-spacing: -0.015em; }
.k14-cmp-controls { display: inline-flex; align-items: center; gap: 5px; }
.k14-cmp-preset {
  padding: 3px 9px; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.86);
  background: rgba(255, 255, 255, 0.68);
  color: var(--k14-text-secondary, #515158);
  font-family: inherit; font-size: 11px; font-weight: 600;
  cursor: pointer; font-variant-numeric: tabular-nums;
  transition: background-color 200ms ease, color 200ms ease;
}
.k14-cmp-preset:hover { background: rgba(255, 255, 255, 0.96); color: var(--k14-accent, #0071e3); }
.k14-cmp-readout {
  padding: 3px 9px; border-radius: 999px;
  background: rgba(0, 113, 227, 0.12); color: var(--k14-accent-deep, #0058b0);
  font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.k14-cmp-viewport {
  position: relative; z-index: 2; width: 100%; height: 226px;
  border-radius: 20px; overflow: hidden; overflow: clip;
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 0.9), 0 14px 32px -10px rgba(15, 42, 86, 0.18);
  touch-action: none; user-select: none; cursor: ew-resize;
}
.k14-cmp-layer { position: absolute; inset: 0; }
.k14-cmp-before { will-change: clip-path; }
.k14-cmp-svg { width: 100%; height: 100%; display: block; }
.k14-cmp-pill {
  position: absolute; top: 12px; z-index: 4; padding: 4px 10px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  -webkit-backdrop-filter: blur(12px) saturate(160%);
  backdrop-filter: blur(12px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  font-size: 11px; font-weight: 600; color: var(--k14-text, #1d1d1f); pointer-events: none;
}
.k14-cmp-pill-l { left: 12px; }
.k14-cmp-pill-r { right: 12px; color: var(--k14-accent, #0071e3); }
.k14-cmp-line {
  position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.98) 50%, rgba(255, 255, 255, 0.45));
  box-shadow: 0 0 12px rgba(0, 113, 227, 0.48);
  z-index: 6; pointer-events: none;
}
.k14-cmp-handle {
  position: absolute; top: 50%; width: 42px; height: 42px; margin-left: -21px; margin-top: -21px;
  z-index: 8; border-radius: 999px;
  background: linear-gradient(150deg, rgba(255, 255, 255, 0.92), rgba(238, 246, 255, 0.72));
  -webkit-backdrop-filter: blur(14px) saturate(185%);
  backdrop-filter: blur(14px) saturate(185%);
  border: 1.5px solid rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 1), 0 8px 20px -4px rgba(0, 113, 227, 0.34);
  color: var(--k14-accent, #0071e3);
  display: flex; align-items: center; justify-content: center; cursor: ew-resize;
  transition: transform 220ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 220ms ease;
}
.k14-cmp-viewport[data-k14-dragging="true"] .k14-cmp-handle {
  transform: scale(1.1);
  box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 1), 0 0 0 6px rgba(0, 113, 227, 0.14), 0 10px 24px -4px rgba(0, 113, 227, 0.42);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-cmp-pill, .k14-cmp-handle { background: rgba(255, 255, 255, 0.92); }
}
.k14-cmp-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-cmp-stage *,
  .k14-cmp-stage *::before,
  .k14-cmp-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function CompareSlider({
  className = '',
  title = '光学镜片折射增透对比',
  beforeLabel = '标准透光 · RAW',
  afterLabel = '液态增透 · HDR',
  defaultPosition = 52,
  onPositionChange,
}: CompareSliderProps) {
  const [pos, setPos] = useState<number>(Math.round(Math.min(100, Math.max(0, defaultPosition))));
  const [dragging, setDragging] = useState<boolean>(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const uid = useId().replace(/:/g, '');

  const hdrBgId = `${uid}-hdr-bg`;
  const hdrLensId = `${uid}-hdr-lens`;
  const hdrRayId = `${uid}-hdr-ray`;
  const rawBgId = `${uid}-raw-bg`;

  const applyPos = (next: number) => {
    const clamped = Math.round(Math.min(100, Math.max(0, next)));
    setPos(clamped);
    onPositionChange?.(clamped);
  };

  const fromClientX = (clientX: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applyPos(Math.min(98, Math.max(2, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    fromClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic event fallback */
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    fromClientX(e.clientX);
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
    const step = e.shiftKey ? 15 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      applyPos(pos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      applyPos(pos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      applyPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      applyPos(100);
    }
  };

  return (
    <div className={`k14-stage k14-cmp-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-cmp-head">
        <span className="k14-cmp-title">{title}</span>
        <div className="k14-cmp-controls">
          {[25, 50, 75].map((preset) => (
            <button
              key={preset}
              type="button"
              className="k14-cmp-preset"
              onClick={() => applyPos(preset)}
            >
              {preset}%
            </button>
          ))}
          <span className="k14-cmp-readout">HDR 覆盖 {100 - pos}%</span>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="k14-cmp-viewport"
        data-k14-dragging={dragging ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k14-cmp-layer k14-cmp-after">
          <svg className="k14-cmp-svg" viewBox="0 0 560 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id={hdrBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#dbeafe" />
                <stop offset="48%" stopColor="#ede9fe" />
                <stop offset="100%" stopColor="#fce7f3" />
              </linearGradient>
              <radialGradient id={hdrLensId} cx="38%" cy="34%" r="62%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
                <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.62" />
                <stop offset="72%" stopColor="#0071e3" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.88" />
              </radialGradient>
              <linearGradient id={hdrRayId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="50%" stopColor="#0071e3" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="560" height="280" fill={`url(#${hdrBgId})`} />
            <g stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1">
              <line x1="0" y1="70" x2="560" y2="70" />
              <line x1="0" y1="140" x2="560" y2="140" />
              <line x1="0" y1="210" x2="560" y2="210" />
              <line x1="140" y1="0" x2="140" y2="280" />
              <line x1="280" y1="0" x2="280" y2="280" />
              <line x1="420" y1="0" x2="420" y2="280" />
            </g>
            <path d="M20 205C120 120 220 95 280 140C340 185 435 165 540 72" stroke={`url(#${hdrRayId})`} strokeWidth="5" fill="none" />
            <path d="M20 165C140 145 210 120 280 140C350 160 440 135 540 118" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2.2" fill="none" />
            <circle cx="280" cy="140" r="102" fill="none" stroke="#60a5fa" strokeWidth="1.6" strokeOpacity="0.55" />
            <circle cx="280" cy="140" r="82" fill="rgba(255,255,255,0.28)" stroke="#ffffff" strokeWidth="2" />
            <circle cx="280" cy="140" r="62" fill={`url(#${hdrLensId})`} stroke="#ffffff" strokeWidth="2.4" />
            <ellipse cx="256" cy="116" rx="22" ry="11" transform="rotate(-28 256 116)" fill="#ffffff" fillOpacity="0.72" />
            <circle cx="312" cy="166" r="10" fill="#f9a8d4" fillOpacity="0.72" />
            <circle cx="348" cy="114" r="6" fill="#38bdf8" fillOpacity="0.85" />
          </svg>
          <span className="k14-cmp-pill k14-cmp-pill-r">{afterLabel}</span>
        </div>

        <div className="k14-cmp-layer k14-cmp-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <svg className="k14-cmp-svg" viewBox="0 0 560 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id={rawBgId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e5e9f0" />
                <stop offset="100%" stopColor="#d8dee9" />
              </linearGradient>
            </defs>
            <rect width="560" height="280" fill={`url(#${rawBgId})`} />
            <g stroke="#94a3b8" strokeOpacity="0.32" strokeWidth="1">
              <line x1="0" y1="70" x2="560" y2="70" />
              <line x1="0" y1="140" x2="560" y2="140" />
              <line x1="0" y1="210" x2="560" y2="210" />
              <line x1="140" y1="0" x2="140" y2="280" />
              <line x1="280" y1="0" x2="280" y2="280" />
              <line x1="420" y1="0" x2="420" y2="280" />
            </g>
            <path d="M20 155H540" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" fill="none" />
            <circle cx="280" cy="140" r="102" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx="280" cy="140" r="82" fill="rgba(255,255,255,0.22)" stroke="#94a3b8" strokeWidth="1.4" />
            <circle cx="280" cy="140" r="62" fill="#cbd5e1" fillOpacity="0.68" stroke="#94a3b8" strokeWidth="1.8" />
            <ellipse cx="258" cy="118" rx="18" ry="8" transform="rotate(-28 258 118)" fill="#f8fafc" fillOpacity="0.45" />
          </svg>
          <span className="k14-cmp-pill k14-cmp-pill-l">{beforeLabel}</span>
        </div>

        <div className="k14-cmp-line" style={{ left: `${pos}%` }} aria-hidden="true" />
        <div
          className="k14-cmp-handle"
          style={{ left: `${pos}%` }}
          role="slider"
          tabIndex={0}
          aria-label="拖动对比标准光学与液态增透效果"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`HDR 覆盖 ${100 - pos}%`}
          onKeyDown={handleKeyDown}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M7.8 5.5L3.3 10L7.8 14.5M12.2 5.5L16.7 10L12.2 14.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default CompareSlider;
