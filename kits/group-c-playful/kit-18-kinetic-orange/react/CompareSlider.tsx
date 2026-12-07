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

const DEFAULT_PRESETS = [20, 50, 80];

const STYLES = `
.k18-grip-root,
.k18-grip-root *,
.k18-grip-root *::before,
.k18-grip-root *::after {
  box-sizing: border-box;
}
.k18-grip-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-grip-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-grip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k18-grip-title { font-size: 13px; font-weight: 800; }
.k18-grip-presets { display: inline-flex; gap: 4px; }
.k18-grip-jump {
  appearance: none;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-muted, #9aa4b2);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
}
.k18-grip-jump[aria-pressed="true"] {
  background: var(--k18-accent, #ff5500);
  border-color: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-grip-viewport {
  position: relative;
  width: 100%;
  height: 176px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--k18-border, #303740);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: ew-resize;
  background: var(--k18-bg, #111315);
}
.k18-grip-layer { position: absolute; inset: 0; }
.k18-grip-before {
  clip-path: inset(0 calc(100% - var(--k18-pos, 50%)) 0 0);
}
.k18-grip-svg { display: block; width: 100%; height: 100%; }
.k18-grip-tag {
  position: absolute;
  top: 9px;
  padding: 3px 8px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 900;
  pointer-events: none;
  white-space: nowrap;
  transform: skewX(-10deg);
}
.k18-grip-tag span { display: inline-block; transform: skewX(10deg); }
.k18-grip-tag-left {
  left: 10px;
  background: #23282e;
  color: #f3f5f7;
  border: 1px solid #4b5563;
}
.k18-grip-tag-right {
  right: 10px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-grip-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k18-pos, 50%);
  width: 2px;
  transform: translateX(-1px);
  background: var(--k18-volt-lime, #bef264);
  pointer-events: none;
}
.k18-grip-handle {
  position: absolute;
  top: 50%;
  left: var(--k18-pos, 50%);
  transform: translate(-50%, -50%) skewX(-10deg);
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 2px solid var(--k18-ink-on-accent, #0e1012);
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  display: grid;
  place-items: center;
  cursor: ew-resize;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.48);
}
.k18-grip-handle svg { transform: skewX(10deg); }
.k18-grip-foot {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: var(--k18-muted, #9aa4b2);
}
.k18-grip-pct {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 800;
  color: var(--k18-volt-lime, #bef264);
  font-variant-numeric: tabular-nums;
}
.k18-grip-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k18-grip-root,
  .k18-grip-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function clampPos(value: number, fallback = 50): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;
}

export function CompareSlider({
  title = '常规 EVA 发泡 vs K18 氮气碳板推进',
  beforeLabel = '普通 EVA 缓震 58%',
  afterLabel = 'K18 氮气碳板 89.2%',
  defaultPosition = 50,
  presets = DEFAULT_PRESETS,
  onPositionChange,
  className,
}: CompareSliderProps) {
  const uid = useId();
  const nitroBgId = `${uid}-nbg`;
  const nitroGlowId = `${uid}-nglow`;
  const evaBgId = `${uid}-ebg`;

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

  const fromX = (clientX: number) => {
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
    fromX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    fromX(e.clientX);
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

  const rootStyle = { '--k18-pos': `${pos}%` } as CSSProperties;

  return (
    <div
      className={className ? `k18-grip-root ${className}` : 'k18-grip-root'}
      style={rootStyle}
    >
      <style>{STYLES}</style>
      <div className="k18-grip-head">
        <span className="k18-grip-title">{title}</span>
        <div className="k18-grip-presets" role="group" aria-label="对比快捷位置">
          {safePresets.map((p, idx) => (
            <button
              key={`${p}-${idx}`}
              type="button"
              className="k18-grip-jump"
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
        className="k18-grip-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k18-grip-layer">
          <svg className="k18-grip-svg" viewBox="0 0 480 176" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={nitroBgId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1a1e22" />
                <stop offset="100%" stopColor="#111315" />
              </linearGradient>
              <radialGradient id={nitroGlowId} cx="68%" cy="54%" r="48%">
                <stop offset="0%" stopColor="#ff5500" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#111315" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="480" height="176" fill={`url(#${nitroBgId})`} />
            <ellipse cx="320" cy="96" rx="190" ry="72" fill={`url(#${nitroGlowId})`} />
            <line x1="16" y1="148" x2="464" y2="148" stroke="#303740" strokeWidth="2" strokeDasharray="14 8" />
            <path d="M56 104 Q152 88 262 96 Q356 102 426 68 Q440 96 406 122 Q290 144 156 142 Q66 138 56 104 Z" fill="#23282e" stroke="#ff7a33" strokeWidth="2" />
            <path d="M84 118 Q206 122 312 110 Q374 102 418 78" stroke="#ff5500" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M180 76 Q256 44 334 56" stroke="#bef264" strokeWidth="2.4" strokeDasharray="6 4" strokeLinecap="round" />
            <path d="M276 62 Q346 34 408 48" stroke="#ff5500" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="404,42 416,49 402,54" fill="#bef264" />
            <g fill="#bef264">
              <rect x="116" y="140" width="22" height="6" rx="2" />
              <rect x="160" y="141" width="22" height="6" rx="2" />
              <rect x="292" y="132" width="24" height="6" rx="2" />
              <rect x="336" y="124" width="24" height="6" rx="2" />
              <rect x="378" y="114" width="22" height="6" rx="2" />
            </g>
          </svg>
          <span className="k18-grip-tag k18-grip-tag-right">
            <span>{afterLabel}</span>
          </span>
        </div>

        <div className="k18-grip-layer k18-grip-before">
          <svg className="k18-grip-svg" viewBox="0 0 480 176" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={evaBgId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22262b" />
                <stop offset="100%" stopColor="#171a1e" />
              </linearGradient>
            </defs>
            <rect width="480" height="176" fill={`url(#${evaBgId})`} />
            <line x1="16" y1="148" x2="464" y2="148" stroke="#374151" strokeWidth="2" />
            <path d="M56 116 Q162 114 268 118 Q358 122 420 112 Q428 130 402 138 Q286 146 154 146 Q64 144 56 116 Z" fill="#374151" stroke="#6b7280" strokeWidth="1.6" />
            <g stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
              <line x1="160" y1="74" x2="160" y2="104" />
              <path d="M154 98 L160 106 L166 98" fill="none" />
              <line x1="250" y1="74" x2="250" y2="104" />
              <path d="M244 98 L250 106 L256 98" fill="none" />
              <line x1="340" y1="74" x2="340" y2="104" />
              <path d="M334 98 L340 106 L346 98" fill="none" />
            </g>
          </svg>
          <span className="k18-grip-tag k18-grip-tag-left">
            <span>{beforeLabel}</span>
          </span>
        </div>

        <div className="k18-grip-divider" aria-hidden="true" />
        <div
          ref={handleRef}
          className="k18-grip-handle"
          role="slider"
          tabIndex={0}
          aria-label="常规 EVA 与氮气碳板推进对比滑块"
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
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="k18-grip-foot" aria-live="polite">
        <span>拖动斜切手柄或按方向键实时对比</span>
        <span className="k18-grip-pct">{pos}% 分界</span>
      </div>
    </div>
  );
}

export default CompareSlider;
