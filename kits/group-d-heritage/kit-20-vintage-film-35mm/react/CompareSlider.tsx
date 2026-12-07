import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  beforeLabel?: string;
  afterLabel?: string;
  frameCode?: string;
  onPositionChange?: (pct: number) => void;
  className?: string;
}

const STYLES = `
.k20-cmp-root,
.k20-cmp-root *,
.k20-cmp-root *::before,
.k20-cmp-root *::after {
  box-sizing: border-box;
}
.k20-cmp-root {
  position: relative;
  width: 100%;
  max-width: 530px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-cmp-sprocket {
  height: 11px;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(180deg, #0d0b0a 0 2px, transparent 2px 9px, #0d0b0a 9px 11px),
    repeating-linear-gradient(90deg, transparent 0 6px, #241e19 6px 14px, transparent 14px 22px);
}
.k20-cmp-stage {
  position: relative;
  width: 100%;
  height: 232px;
  background: #100c0a;
  border-top: 1px solid rgba(232, 156, 74, 0.18);
  border-bottom: 1px solid rgba(232, 156, 74, 0.18);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k20-cmp-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.k20-cmp-graded { clip-path: inset(0 0 0 calc(var(--k20-split, 50) * 1%)); }
.k20-cmp-svg { display: block; width: 100%; height: 100%; }
.k20-cmp-badge {
  position: absolute;
  top: 10px;
  padding: 3px 8px;
  border-radius: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  pointer-events: none;
}
.k20-cmp-badge-left {
  left: 10px;
  background: rgba(48, 49, 51, 0.86);
  color: #d7d8da;
  border: 1px solid rgba(215, 216, 218, 0.25);
}
.k20-cmp-badge-right {
  right: 10px;
  background: rgba(22, 19, 17, 0.88);
  color: var(--k20-halation, #f59e0b);
  border: 1px solid rgba(232, 156, 74, 0.45);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.4);
}
.k20-cmp-sub {
  position: absolute;
  bottom: 9px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  pointer-events: none;
}
.k20-cmp-sub-left { left: 10px; color: rgba(215, 216, 218, 0.78); }
.k20-cmp-sub-right { right: 10px; color: rgba(232, 156, 74, 0.9); }
.k20-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--k20-split, 50) * 1%);
  width: 2px;
  margin-left: -1px;
  background: var(--k20-halation, #f59e0b);
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.72);
  pointer-events: none;
  z-index: 4;
}
.k20-cmp-knob {
  position: absolute;
  top: 50%;
  left: calc(var(--k20-split, 50) * 1%);
  transform: translate(-50%, -50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #3a3026, #18130f 75%);
  border: 2px solid var(--k20-brass, #c89b54);
  color: var(--k20-accent, #e89c4a);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 3px rgba(13, 11, 10, 0.65), 0 0 16px rgba(245, 158, 11, 0.45);
  z-index: 5;
  cursor: ew-resize;
}
.k20-cmp-rebate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 7px 12px;
  background: var(--k20-bg-deep, #0d0b0a);
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
  color: var(--k20-accent, #e89c4a);
}
.k20-cmp-rebate-mid { color: var(--k20-text, #f3e9dc); }
.k20-cmp-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-cmp-root *,
  .k20-cmp-root *::before,
  .k20-cmp-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function CompareSlider({
  initialPosition = 50,
  beforeLabel = 'RAW 负片底片 (LOG)',
  afterLabel = '35mm 暖调冲印 (2383 LUT)',
  frameCode = 'FRAME 32A · 1.85:1',
  onPositionChange,
  className = '',
}: CompareSliderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const skyId = `k20-cmp-sky-${uid}`;
  const lampId = `k20-cmp-lamp-${uid}`;
  const awningId = `k20-cmp-awning-${uid}`;

  const [split, setSplit] = useState<number>(Math.max(4, Math.min(96, Math.round(initialPosition))));
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const updateSplit = (next: number) => {
    const clamped = Math.max(4, Math.min(96, Math.round(next)));
    setSplit(clamped);
    onPositionChange?.(clamped);
  };

  const fromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    updateSplit(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore synthetic pointer */
    }
    fromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    fromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateSplit(split - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateSplit(split + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      updateSplit(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      updateSplit(96);
    }
  };

  const rootStyle = { '--k20-split': split } as CSSProperties;

  return (
    <div className={`k20-cmp-root ${className}`.trim()} style={rootStyle} data-k20-compare="">
      <style>{STYLES}</style>
      <div className="k20-cmp-sprocket" aria-hidden="true" />

      <div
        ref={stageRef}
        className="k20-cmp-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div className="k20-cmp-layer">
          <svg className="k20-cmp-svg" viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="560" height="320" fill="#303133" />
            <rect x="0" y="220" width="560" height="100" fill="#3a3b3e" />
            <path d="M0 220 V112 H64 V156 H118 V92 H190 V220 Z" fill="#45474a" />
            <path d="M356 220 V96 H430 V132 H488 V78 H560 V220 Z" fill="#45474a" />
            <rect x="148" y="108" width="232" height="112" fill="#525458" />
            <rect x="136" y="142" width="256" height="28" rx="2" fill="#63666a" />
            <rect x="150" y="149" width="228" height="14" rx="1" fill="#8f9194" />
            <rect x="176" y="176" width="54" height="44" fill="#3b3d40" />
            <rect x="242" y="176" width="56" height="44" fill="#77797d" />
            <rect x="310" y="176" width="44" height="44" fill="#3b3d40" />
            <rect x="430" y="88" width="6" height="136" fill="#36383b" />
            <path d="M433 88 Q433 64 404 64" stroke="#36383b" strokeWidth="5" fill="none" />
            <circle cx="404" cy="68" r="14" fill="#c2bfb8" />
            <rect x="168" y="236" width="180" height="4" rx="2" fill="#6e7073" opacity="0.55" />
            <rect x="368" y="244" width="76" height="5" rx="2" fill="#929497" opacity="0.5" />
            <rect x="206" y="264" width="128" height="4" rx="2" fill="#5d5f62" opacity="0.45" />
            <rect x="356" y="276" width="96" height="4" rx="2" fill="#7f8184" opacity="0.4" />
          </svg>
          <span className="k20-cmp-badge k20-cmp-badge-left">{beforeLabel}</span>
          <span className="k20-cmp-sub k20-cmp-sub-left">14-STOP FLAT</span>
        </div>

        <div className="k20-cmp-layer k20-cmp-graded">
          <svg className="k20-cmp-svg" viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d0a09" />
                <stop offset="100%" stopColor="#221712" />
              </linearGradient>
              <radialGradient id={lampId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff4d6" stopOpacity="1" />
                <stop offset="28%" stopColor="#f59e0b" stopOpacity="0.88" />
                <stop offset="56%" stopColor="#c94030" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#c94030" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={awningId} cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#c94030" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#100c0a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="560" height="320" fill={`url(#${skyId})`} />
            <rect x="0" y="220" width="560" height="100" fill="#130e0b" />
            <path d="M0 220 V112 H64 V156 H118 V92 H190 V220 Z" fill="#1b1410" />
            <path d="M356 220 V96 H430 V132 H488 V78 H560 V220 Z" fill="#1b1410" />
            <ellipse cx="264" cy="186" rx="190" ry="96" fill={`url(#${awningId})`} />
            <rect x="148" y="108" width="232" height="112" fill="#241913" />
            <rect x="136" y="142" width="256" height="28" rx="2" fill="#3a2318" stroke="#c94030" strokeOpacity="0.55" />
            <rect x="150" y="149" width="228" height="14" rx="1" fill="#f3c57c" />
            <rect x="176" y="176" width="54" height="44" fill="#140d0a" />
            <rect x="242" y="176" width="56" height="44" fill="#e89c4a" />
            <rect x="310" y="176" width="44" height="44" fill="#140d0a" />
            <rect x="430" y="88" width="6" height="136" fill="#0d0a08" />
            <path d="M433 88 Q433 64 404 64" stroke="#0d0a08" strokeWidth="5" fill="none" />
            <circle cx="404" cy="68" r="88" fill={`url(#${lampId})`} />
            <circle cx="404" cy="68" r="14" fill="#fff6df" />
            <rect x="168" y="236" width="180" height="4" rx="2" fill="#e89c4a" opacity="0.72" />
            <rect x="368" y="244" width="76" height="5" rx="2" fill="#f59e0b" opacity="0.82" />
            <rect x="206" y="264" width="128" height="4" rx="2" fill="#c94030" opacity="0.6" />
            <rect x="356" y="276" width="96" height="4" rx="2" fill="#e89c4a" opacity="0.55" />
          </svg>
          <span className="k20-cmp-badge k20-cmp-badge-right">{afterLabel}</span>
          <span className="k20-cmp-sub k20-cmp-sub-right">KODAK 2383 · +HALATION</span>
        </div>

        <div className="k20-cmp-divider" aria-hidden="true" />
        <div
          className="k20-cmp-knob"
          role="slider"
          tabIndex={0}
          aria-label="对比 RAW 负片底片与 35mm 暖调冲印效果"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={split}
          aria-valuetext={`${split}% 位置`}
          onKeyDown={handleKeyDown}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M7 6 3 10l4 4M13 6l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="k20-cmp-rebate">
        <span>{frameCode}</span>
        <span className="k20-cmp-rebate-mid">SPLIT {split}%</span>
        <span>ECN-2 → 2383 LUT</span>
      </div>

      <div className="k20-cmp-sprocket" aria-hidden="true" />
    </div>
  );
}

export default CompareSlider;
