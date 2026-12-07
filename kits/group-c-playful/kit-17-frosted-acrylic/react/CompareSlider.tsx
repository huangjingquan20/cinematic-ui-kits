import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  title?: string;
  beforeLabel?: string;
  afterLabel?: string;
  defaultPosition?: number;
  presets?: number[];
  onPositionChange?: (pos: number) => void;
  className?: string;
}

const DEFAULT_PRESETS = [25, 50, 75];

const STYLES = `
.k17-optics-root,
.k17-optics-root *,
.k17-optics-root *::before,
.k17-optics-root *::after {
  box-sizing: border-box;
}
.k17-optics-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-optics-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-optics-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k17-optics-title { font-size: 13px; font-weight: 700; }
.k17-optics-presets { display: inline-flex; gap: 4px; }
.k17-optics-chip {
  appearance: none;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-muted, #4b5a73);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-optics-chip[aria-pressed="true"] {
  color: var(--k17-accent-deep, #3730a3);
  border-color: var(--k17-accent, #4f46e5);
  background: #e9ecff;
}
.k17-optics-viewport {
  position: relative;
  width: 100%;
  height: 178px;
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: ew-resize;
  background: #182234;
}
.k17-optics-layer { position: absolute; inset: 0; }
.k17-optics-before {
  clip-path: inset(0 calc(100% - var(--k17-pos, 50%)) 0 0);
}
.k17-optics-svg { display: block; width: 100%; height: 100%; }
.k17-optics-tag {
  position: absolute;
  top: 9px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  pointer-events: none;
  white-space: nowrap;
}
.k17-optics-tag-left {
  left: 9px;
  color: #f5f8fc;
  background: rgba(24, 34, 52, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.25);
}
.k17-optics-tag-right {
  right: 9px;
  color: var(--k17-accent-deep, #3730a3);
  background: rgba(245, 248, 252, 0.94);
  border: 1px solid var(--k17-edge, #c9d6e5);
}
.k17-optics-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k17-pos, 50%);
  width: 2px;
  transform: translateX(-1px);
  background: var(--k17-accent, #4f46e5);
  pointer-events: none;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.75);
}
.k17-optics-handle {
  position: absolute;
  top: 50%;
  left: var(--k17-pos, 50%);
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1.5px solid var(--k17-accent, #4f46e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-accent-deep, #3730a3);
  display: grid;
  place-items: center;
  cursor: ew-resize;
  box-shadow: inset 0 1px 0 #ffffff, 0 3px 0 var(--k17-edge-shadow, #b6c6d9), 0 6px 14px rgba(24, 34, 52, 0.24);
}
.k17-optics-foot {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
}
.k17-optics-pct {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 700;
  color: var(--k17-accent, #4f46e5);
  font-variant-numeric: tabular-nums;
}
.k17-optics-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k17-optics-root,
  .k17-optics-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function clampPos(value: number, fallback = 50): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;
}

export function CompareSlider({
  title = '裸板眩光 vs K17 微珠磨砂匀光',
  beforeLabel = '未蚀刻裸板眩光',
  afterLabel = 'K17 微珠磨砂匀光',
  defaultPosition = 50,
  presets = DEFAULT_PRESETS,
  onPositionChange,
  className,
}: CompareSliderProps) {
  const uid = useId();
  const satinBgId = `${uid}-sbg`;
  const satinGlowId = `${uid}-sglow`;
  const rawBgId = `${uid}-rbg`;

  const [pos, setPos] = useState<number>(() => clampPos(defaultPosition, 50));
  const draggingRef = useRef<boolean>(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);

  const safePresets = presets.filter((p) => Number.isFinite(p)).map((p) => clampPos(p, 50));

  const commitPos = (next: number) => {
    const clamped = clampPos(next, pos);
    setPos(clamped);
    if (onPositionChange) onPositionChange(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    if (rect.width <= 0) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events
    }
    updateFromClientX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitPos(pos - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitPos(pos + step);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      commitPos(pos - 15);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      commitPos(pos + 15);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(100);
    }
  };

  const rootStyle = { '--k17-pos': `${pos}%` } as CSSProperties;

  return (
    <div
      className={className ? `k17-optics-root ${className}` : 'k17-optics-root'}
      style={rootStyle}
    >
      <style>{STYLES}</style>
      <div className="k17-optics-head">
        <span className="k17-optics-title">{title}</span>
        <div className="k17-optics-presets" role="group" aria-label="快捷对比位置">
          {safePresets.map((p, idx) => (
            <button
              key={`${p}-${idx}`}
              type="button"
              className="k17-optics-chip"
              aria-pressed={pos === p}
              onClick={() => commitPos(p)}
            >
              {p}%
            </button>
          ))}
        </div>
      </div>

      <div
        ref={viewportRef}
        className="k17-optics-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k17-optics-layer">
          <svg className="k17-optics-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={satinBgId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5f8fc" />
                <stop offset="52%" stopColor="#e3ebf5" />
                <stop offset="100%" stopColor="#d5e0ee" />
              </linearGradient>
              <radialGradient id={satinGlowId} cx="50%" cy="50%" r="52%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.34" />
                <stop offset="55%" stopColor="#4f46e5" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#e9eff5" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="480" height="180" fill={`url(#${satinBgId})`} />
            <ellipse cx="240" cy="90" rx="220" ry="74" fill={`url(#${satinGlowId})`} />
            <g stroke="#4f46e5" strokeOpacity="0.18" strokeWidth="1.5">
              <line x1="40" y1="20" x2="40" y2="160" />
              <line x1="80" y1="20" x2="80" y2="160" />
              <line x1="120" y1="20" x2="120" y2="160" />
              <line x1="160" y1="20" x2="160" y2="160" />
              <line x1="200" y1="20" x2="200" y2="160" />
              <line x1="240" y1="20" x2="240" y2="160" />
              <line x1="280" y1="20" x2="280" y2="160" />
              <line x1="320" y1="20" x2="320" y2="160" />
              <line x1="360" y1="20" x2="360" y2="160" />
              <line x1="400" y1="20" x2="400" y2="160" />
              <line x1="440" y1="20" x2="440" y2="160" />
            </g>
            <rect x="46" y="76" width="388" height="28" rx="14" fill="#ffffff" opacity="0.72" />
            <rect x="74" y="83" width="332" height="14" rx="7" fill="#4f46e5" opacity="0.24" />
          </svg>
          <span className="k17-optics-tag k17-optics-tag-right">{afterLabel}</span>
        </div>

        <div className="k17-optics-layer k17-optics-before">
          <svg className="k17-optics-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={rawBgId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1c273b" />
                <stop offset="100%" stopColor="#111827" />
              </linearGradient>
            </defs>
            <rect width="480" height="180" fill={`url(#${rawBgId})`} />
            <polygon points="30,0 90,0 240,180 190,180" fill="#ffffff" opacity="0.08" />
            <polygon points="280,0 320,0 440,180 410,180" fill="#ffffff" opacity="0.06" />
            <rect x="42" y="82" width="396" height="16" rx="3" fill="#0b111e" stroke="#475569" strokeWidth="1" />
            <g fill="#ffffff">
              <circle cx="76" cy="90" r="6" />
              <circle cx="130" cy="90" r="6" />
              <circle cx="184" cy="90" r="6" />
              <circle cx="238" cy="90" r="6" />
              <circle cx="292" cy="90" r="6" />
              <circle cx="346" cy="90" r="6" />
              <circle cx="400" cy="90" r="6" />
            </g>
            <g stroke="#a5b4fc" strokeWidth="1.2" opacity="0.85">
              <line x1="76" y1="68" x2="76" y2="112" />
              <line x1="130" y1="68" x2="130" y2="112" />
              <line x1="184" y1="68" x2="184" y2="112" />
              <line x1="238" y1="68" x2="238" y2="112" />
              <line x1="292" y1="68" x2="292" y2="112" />
              <line x1="346" y1="68" x2="346" y2="112" />
              <line x1="400" y1="68" x2="400" y2="112" />
            </g>
          </svg>
          <span className="k17-optics-tag k17-optics-tag-left">{beforeLabel}</span>
        </div>

        <div className="k17-optics-divider" aria-hidden="true" />
        <div
          ref={handleRef}
          className="k17-optics-handle"
          role="slider"
          tabIndex={0}
          aria-label="裸板眩光与微珠磨砂匀光对比滑块"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`${beforeLabel}占 ${pos}%，${afterLabel}占 ${100 - pos}%`}
          onKeyDown={handleKeyDown}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="k17-optics-foot" aria-live="polite">
        <span>拖动棱镜滑块或使用方向键调节</span>
        <span className="k17-optics-pct">{pos}% 覆盖</span>
      </div>
    </div>
  );
}

export default CompareSlider;
