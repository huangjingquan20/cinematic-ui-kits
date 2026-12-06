import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export type CarbonXrayLayer = 'stress' | 'honeycomb';

export interface CompareSliderProps {
  defaultPosition?: number;
  defaultLayer?: CarbonXrayLayer;
  onChangePosition?: (pct: number) => void;
  className?: string;
}

const STYLES = `
.k04-xry-root,
.k04-xry-root *,
.k04-xry-root *::before,
.k04-xry-root *::after { box-sizing: border-box; }
.k04-xry-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-xry-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 9px; }
.k04-xry-title {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k04-xry-layer-btn {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-accent-alt, #fb923c);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
}
.k04-xry-layer-btn[aria-pressed="true"] {
  background: var(--k04-accent, #f97316);
  border-color: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-xry-stage {
  position: relative;
  width: 100%;
  height: 172px;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0a0a0d;
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k04-xry-pane { position: absolute; inset: 0; }
.k04-xry-pane-outer { clip-path: inset(0 calc(100% - var(--k04-pos, 52%)) 0 0); }
.k04-xry-svg { display: block; width: 100%; height: 100%; }
.k04-xry-tag {
  position: absolute;
  top: 8px;
  padding: 2px 7px;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 800;
  pointer-events: none;
}
.k04-xry-tag-l { left: 8px; background: rgba(10, 10, 12, 0.9); border: 1px solid var(--k04-border, #2c2f38); color: var(--k04-text, #f4f4f6); }
.k04-xry-tag-r { right: 8px; background: var(--k04-accent, #f97316); color: var(--k04-ink-on-accent, #0a0a0c); }
.k04-xry-beam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k04-pos, 52%);
  width: 2px;
  margin-left: -1px;
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 12px rgba(249, 115, 22, 0.8);
  pointer-events: none;
}
.k04-xry-caliper {
  position: absolute;
  top: 50%;
  left: var(--k04-pos, 52%);
  width: 42px;
  height: 26px;
  margin-left: -21px;
  margin-top: -13px;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0 50%);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
}
.k04-xry-caliper:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-xry-layer-btn:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-xry-layer-btn[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-xry-foot {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k04-muted, #a1a5b0);
  font-variant-numeric: tabular-nums;
}
.k04-xry-mode-lbl { color: var(--k04-accent-alt, #fb923c); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .k04-xry-root, .k04-xry-root *, .k04-xry-root *::before, .k04-xry-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampPct(v: number, fallback = 52): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback;
}

export function CompareSlider({
  defaultPosition = 52,
  defaultLayer = 'stress',
  onChangePosition,
  className = '',
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const [pct, setPct] = useState<number>(() => clampPct(defaultPosition, 52));
  const [layer, setLayer] = useState<CarbonXrayLayer>(
    defaultLayer === 'honeycomb' ? 'honeycomb' : 'stress'
  );
  const draggingRef = useRef<boolean>(false);

  const stressGradId = `${uid}-sg`;
  const hexPatId = `${uid}-hp`;
  const twillPatId = `${uid}-tp`;

  const applyPct = (next: number) => {
    const clamped = clampPct(next, 52);
    setPct(clamped);
    onChangePosition?.(clamped);
  };

  const updateFromX = (stage: HTMLDivElement, clientX: number) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    applyPct(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateFromX(e.currentTarget, e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromX(e.currentTarget, e.clientX);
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

  const isHoney = layer === 'honeycomb';
  const rootStyle = { '--k04-pos': `${pct}%` } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section
        className={`k04-xry-root ${className}`.trim()}
        data-xray={layer}
        style={rootStyle}
        aria-label="单体壳 X 射线透视对比滑块"
      >
        <div className="k04-xry-head">
          <span className="k04-xry-title">单体壳 X-RAY 透视 · CALIPER</span>
          <button
            type="button"
            className="k04-xry-layer-btn"
            aria-pressed={isHoney}
            onClick={() => setLayer((l) => (l === 'stress' ? 'honeycomb' : 'stress'))}
          >
            {isHoney ? '切至：应力分布' : '切至：蜂窝夹芯'}
          </button>
        </div>

        <div
          className="k04-xry-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          <div className="k04-xry-pane">
            <svg className="k04-xry-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={stressGradId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#f97316" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#fb923c" stopOpacity="0.22" />
                </linearGradient>
                <pattern id={hexPatId} width="24" height="20" patternUnits="userSpaceOnUse">
                  <path d="M6 0 L18 0 L24 10 L18 20 L6 20 L0 10 Z" fill="none" stroke="rgba(249,115,22,0.45)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="480" height="180" fill="#0d0d11" />
              <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                <line x1="0" y1="60" x2="480" y2="60" />
                <line x1="0" y1="120" x2="480" y2="120" />
                <line x1="160" y1="0" x2="160" y2="180" />
                <line x1="320" y1="0" x2="320" y2="180" />
              </g>
              {isHoney ? (
                <g>
                  <path
                    d="M24 124 C105 56 260 44 456 84 L456 122 C280 132 120 140 24 124 Z"
                    fill={`url(#${hexPatId})`}
                    stroke="#fb923c"
                    strokeWidth="2"
                  />
                  <line x1="120" y1="68" x2="120" y2="132" stroke="#f97316" strokeWidth="2" />
                  <line x1="280" y1="62" x2="280" y2="128" stroke="#f97316" strokeWidth="2" />
                </g>
              ) : (
                <g>
                  <path
                    d="M24 124 C105 56 260 44 456 84 L456 122 C280 132 120 140 24 124 Z"
                    fill={`url(#${stressGradId})`}
                    stroke="#f97316"
                    strokeWidth="2"
                  />
                  <path d="M70 118 L150 76 L240 112 L335 78 L420 106" fill="none" stroke="#fb923c" strokeWidth="1.6" strokeDasharray="5 3" />
                  <circle cx="150" cy="76" r="5" fill="#f97316" />
                  <circle cx="335" cy="78" r="5" fill="#f97316" />
                </g>
              )}
            </svg>
            <span className="k04-xry-tag k04-xry-tag-r">{isHoney ? 'X-RAY 蜂窝夹芯' : 'X-RAY 应力分布'}</span>
          </div>

          <div className="k04-xry-pane k04-xry-pane-outer">
            <svg className="k04-xry-svg" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <pattern id={twillPatId} width="12" height="12" patternUnits="userSpaceOnUse">
                  <rect width="12" height="12" fill="#14151a" />
                  <path d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
                  <path d="M0 0 L12 12" stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
                </pattern>
              </defs>
              <rect width="480" height="180" fill="#101116" />
              <path
                d="M24 124 C105 56 260 44 456 84 L456 122 C280 132 120 140 24 124 Z"
                fill={`url(#${twillPatId})`}
                stroke="#474c5c"
                strokeWidth="2"
              />
              <path d="M40 118 C122 66 264 56 440 88" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <rect x="142" y="102" width="16" height="24" fill="#2c2f38" stroke="#646a7d" strokeWidth="1" />
              <rect x="326" y="96" width="16" height="24" fill="#2c2f38" stroke="#646a7d" strokeWidth="1" />
            </svg>
            <span className="k04-xry-tag k04-xry-tag-l">3K 碳纤外蒙皮</span>
          </div>

          <div className="k04-xry-beam" aria-hidden="true" />
          <div
            className="k04-xry-caliper"
            role="slider"
            tabIndex={0}
            aria-label="碳纤外层与内部结构透视滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={`${pct}%`}
            onKeyDown={handleKeyDown}
          >
            {pct}%
          </div>
        </div>

        <div className="k04-xry-foot">
          <span>外蒙皮 {pct}%</span>
          <span className="k04-xry-mode-lbl">透视层：{isHoney ? '蜂窝夹芯' : '应力分布'}</span>
        </div>
      </section>
    </>
  );
}

export default CompareSlider;
