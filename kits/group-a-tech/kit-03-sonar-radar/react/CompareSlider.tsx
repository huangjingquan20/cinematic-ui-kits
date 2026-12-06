import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  defaultPosition?: number;
  leftLabel?: string;
  rightLabel?: string;
  onChangePosition?: (pct: number) => void;
  className?: string;
}

const STYLES = `
.k03-cmp-root,
.k03-cmp-root *,
.k03-cmp-root *::before,
.k03-cmp-root *::after { box-sizing: border-box; }
.k03-cmp-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 9px; }
.k03-cmp-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-cmp-presets { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
.k03-cmp-pre {
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.9);
  color: var(--k03-muted, #7eb8b2);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  padding: 3px 6px;
  border-radius: 2px;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
}
.k03-cmp-pre:hover { border-color: var(--k03-accent, #10f5a0); color: var(--k03-accent, #10f5a0); }
.k03-cmp-stage {
  position: relative;
  width: 100%;
  height: 172px;
  border: 1px solid rgba(19, 66, 76, 0.95);
  border-radius: 3px;
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
  background: #030e11;
}
.k03-cmp-layer { position: absolute; inset: 0; }
.k03-cmp-layer-clean { clip-path: inset(0 calc(100% - var(--k03-pos, 54%)) 0 0); }
.k03-cmp-svg { display: block; width: 100%; height: 100%; }
.k03-cmp-tag {
  position: absolute;
  top: 8px;
  padding: 2px 7px;
  border-radius: 2px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  pointer-events: none;
}
.k03-cmp-tag-l { left: 8px; background: var(--k03-accent, #10f5a0); color: var(--k03-ink-on-accent, #041114); }
.k03-cmp-tag-r {
  right: 8px;
  background: rgba(4, 17, 20, 0.88);
  border: 1px solid var(--k03-border, #13424c);
  color: var(--k03-muted, #7eb8b2);
}
.k03-cmp-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k03-pos, 54%);
  width: 2px;
  margin-left: -1px;
  background: var(--k03-accent, #10f5a0);
  box-shadow: 0 0 10px rgba(16, 245, 160, 0.72);
  pointer-events: none;
}
.k03-cmp-handle {
  position: absolute;
  top: 50%;
  left: var(--k03-pos, 54%);
  width: 32px;
  height: 32px;
  margin-left: -16px;
  margin-top: -16px;
  border-radius: 50%;
  border: 2px solid var(--k03-accent, #10f5a0);
  background: rgba(4, 17, 20, 0.94);
  color: var(--k03-accent, #10f5a0);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  box-shadow: 0 0 14px rgba(16, 245, 160, 0.35);
}
.k03-cmp-handle:focus-visible,
.k03-cmp-pre:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-cmp-foot {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
.k03-cmp-val { color: var(--k03-accent, #10f5a0); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .k03-cmp-root, .k03-cmp-root *, .k03-cmp-root *::before, .k03-cmp-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampPct(v: number, fallback = 54): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;
}

export function CompareSlider({
  defaultPosition = 54,
  leftLabel = '降噪地形 CLEAN',
  rightLabel = '原始杂波 RAW',
  onChangePosition,
  className = '',
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const [pct, setPct] = useState<number>(() => clampPct(defaultPosition, 54));
  const draggingRef = useRef<boolean>(false);

  const rawGradId = `${uid}-raw`;
  const clnGradId = `${uid}-cln`;
  const ridgeGradId = `${uid}-rdg`;

  const applyPct = (next: number) => {
    const clamped = clampPct(next, 54);
    setPct(clamped);
    onChangePosition?.(clamped);
  };

  const updateFromClientX = (stage: HTMLDivElement, clientX: number) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    applyPct(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    updateFromClientX(e.currentTarget, e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.currentTarget, e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      applyPct(pct - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      applyPct(pct + step);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      applyPct(pct - 15);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      applyPct(pct + 15);
    } else if (e.key === 'Home') {
      e.preventDefault();
      applyPct(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      applyPct(100);
    }
  };

  const rootStyle = { '--k03-pos': `${pct}%` } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-cmp-root ${className}`.trim()} style={rootStyle} aria-label="声学降噪对比滑块">
        <div className="k03-cmp-head">
          <span className="k03-cmp-title">声学降噪对比 · BATHYMETRY</span>
          <div className="k03-cmp-presets">
            {[25, 50, 75].map((jump) => (
              <button key={jump} type="button" className="k03-cmp-pre" onClick={() => applyPct(jump)}>
                {jump}%
              </button>
            ))}
          </div>
        </div>
        <div
          className="k03-cmp-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          <div className="k03-cmp-layer">
            <svg className="k03-cmp-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={rawGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#07191d" />
                  <stop offset="100%" stopColor="#030c0e" />
                </linearGradient>
              </defs>
              <rect width="480" height="180" fill={`url(#${rawGradId})`} />
              <g stroke="rgba(126,184,178,0.22)" strokeWidth="1" fill="none">
                <path d="M0 42 L35 30 L70 50 L110 28 L145 55 L185 36 L220 58 L260 32 L305 56 L350 38 L395 62 L440 34 L480 48" />
                <path d="M0 84 L40 72 L78 96 L118 68 L156 98 L194 74 L240 104 L282 70 L328 100 L372 78 L416 106 L480 84" />
                <path d="M0 128 L44 114 L86 142 L132 118 L178 148 L226 116 L276 144 L330 120 L382 146 L432 122 L480 138" />
              </g>
              <g fill="rgba(126,184,178,0.34)">
                <circle cx="52" cy="44" r="1.8" /><circle cx="112" cy="88" r="2" /><circle cx="164" cy="52" r="1.5" />
                <circle cx="218" cy="126" r="2.2" /><circle cx="274" cy="64" r="1.8" /><circle cx="332" cy="112" r="2" />
                <circle cx="390" cy="48" r="1.6" /><circle cx="436" cy="96" r="2" /><circle cx="308" cy="148" r="1.8" />
                <circle cx="144" cy="138" r="1.6" /><circle cx="248" cy="36" r="1.5" /><circle cx="412" cy="142" r="1.8" />
              </g>
            </svg>
            <span className="k03-cmp-tag k03-cmp-tag-r">{rightLabel}</span>
          </div>

          <div className="k03-cmp-layer k03-cmp-layer-clean">
            <svg className="k03-cmp-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={clnGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06252c" />
                  <stop offset="100%" stopColor="#031216" />
                </linearGradient>
                <linearGradient id={ridgeGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10f5a0" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#10f5a0" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <rect width="480" height="180" fill={`url(#${clnGradId})`} />
              <g stroke="rgba(56,232,255,0.16)" strokeWidth="1">
                <line x1="0" y1="45" x2="480" y2="45" />
                <line x1="0" y1="90" x2="480" y2="90" />
                <line x1="0" y1="135" x2="480" y2="135" />
                <line x1="120" y1="0" x2="120" y2="180" />
                <line x1="240" y1="0" x2="240" y2="180" />
                <line x1="360" y1="0" x2="360" y2="180" />
              </g>
              <path d="M0 132 Q80 94 150 110 T300 72 T480 106 L480 180 L0 180 Z" fill={`url(#${ridgeGradId})`} />
              <path d="M0 132 Q80 94 150 110 T300 72 T480 106" fill="none" stroke="#10f5a0" strokeWidth="2.2" />
              <path d="M0 150 Q90 118 165 130 T315 96 T480 126" fill="none" stroke="#38e8ff" strokeWidth="1.4" strokeDasharray="4 3" />
              <circle cx="300" cy="72" r="4" fill="#10f5a0" />
              <circle cx="300" cy="72" r="9" fill="none" stroke="#10f5a0" strokeWidth="1.2" opacity="0.7" />
            </svg>
            <span className="k03-cmp-tag k03-cmp-tag-l">{leftLabel}</span>
          </div>

          <div className="k03-cmp-line" aria-hidden="true" />
          <div
            className="k03-cmp-handle"
            role="slider"
            tabIndex={0}
            aria-label="声学降噪对比滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={`${pct}%`}
            onKeyDown={handleKeyDown}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M5 4L2 8l3 4M11 4l3 4-3 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <div className="k03-cmp-foot">
          <span>
            降噪重构 <span className="k03-cmp-val">{pct}%</span>
          </span>
          <span>原始声呐 {100 - pct}%</span>
        </div>
      </section>
    </>
  );
}

export default CompareSlider;
