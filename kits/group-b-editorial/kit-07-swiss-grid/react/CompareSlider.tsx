import React, { useId, useRef, useState } from 'react';

export interface CompareSliderProps {
  className?: string;
  initialPosition?: number;
  beforeLabel?: string;
  afterLabel?: string;
  onPositionChange?: (position: number) => void;
}

type K07CssVars = React.CSSProperties & Record<`--k07-${string}`, string | number>;

const STYLES = `
.k07-compare-stage-wrap {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-compare-stage-wrap, .k07-compare-stage-wrap *, .k07-compare-stage-wrap *::before, .k07-compare-stage-wrap *::after { box-sizing: border-box; }
.k07-compare-stage-wrap :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-compare-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; background: var(--k07-surface); border: 1px solid var(--k07-border); border-bottom: 0; }
.k07-compare-title-row { display: flex; align-items: center; gap: 8px; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.06em; color: var(--k07-muted); }
.k07-compare-readout { color: var(--k07-text); font-weight: 700; }
.k07-compare-jumps { display: inline-flex; gap: 4px; }
.k07-compare-jump { appearance: none; border: 1px solid var(--k07-border); background: var(--k07-bg); color: var(--k07-text); padding: 2px 7px; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; font-weight: 700; cursor: pointer; transition: background-color 150ms var(--k07-ease), color 150ms var(--k07-ease), border-color 150ms var(--k07-ease); }
.k07-compare-jump:hover, .k07-compare-jump.k07-is-active { background: var(--k07-border-strong); border-color: var(--k07-border-strong); color: #ffffff; }
.k07-compare-viewport { position: relative; width: 100%; height: 236px; overflow: hidden; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); touch-action: none; user-select: none; cursor: ew-resize; }
.k07-compare-layer { position: absolute; inset: 0; }
.k07-compare-layer-before { clip-path: inset(0 calc(100% - var(--k07-pos, 50%)) 0 0); }
.k07-compare-svg { display: block; width: 100%; height: 100%; }
.k07-compare-stamp { position: absolute; top: 10px; padding: 3px 8px; font-family: var(--k07-font-mono); font-size: 10px; font-weight: 700; letter-spacing: 0.06em; pointer-events: none; }
.k07-compare-stamp-before { left: 10px; background: #ffffff; color: #111318; border: 1px solid #111318; }
.k07-compare-stamp-after { right: 10px; background: #111318; color: #ffffff; border: 1px solid #111318; }
.k07-compare-divider { position: absolute; top: 0; bottom: 0; left: var(--k07-pos, 50%); width: 2px; margin-left: -1px; background: var(--k07-accent); pointer-events: none; z-index: 4; }
.k07-compare-grip { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 34px; height: 34px; background: #ffffff; border: 1px solid var(--k07-border-strong); color: var(--k07-accent); display: flex; align-items: center; justify-content: center; pointer-events: auto; cursor: ew-resize; box-shadow: 0 2px 8px rgba(17, 19, 24, 0.14); }
.k07-compare-grip:hover { background: var(--k07-accent); border-color: var(--k07-accent); color: #ffffff; }
.k07-compare-grip-svg { width: 18px; height: 18px; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .k07-compare-stage-wrap, .k07-compare-stage-wrap *, .k07-compare-stage-wrap *::before, .k07-compare-stage-wrap *::after { transition-duration: 0.01ms !important; }
}
`;

export function CompareSlider({
  className = '',
  initialPosition = 50,
  beforeLabel = 'SPEC · 蓝图线稿',
  afterLabel = 'RENDER · 建筑成图',
  onPositionChange,
}: CompareSliderProps): React.ReactElement {
  const uid = useId();
  const clampedInit = Math.max(0, Math.min(100, initialPosition));
  const [pos, setPos] = useState<number>(clampedInit);
  const draggingRef = useRef<boolean>(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const commitPos = (next: number) => {
    const clamped = Math.max(0, Math.min(100, next));
    setPos(clamped);
    onPositionChange?.(Math.round(clamped));
  };

  const updateFromClientX = (clientX: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    updateFromClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in sandboxed test harnesses may not support pointer capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture release mismatch
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitPos(pos - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitPos(pos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(100);
    }
  };

  const rounded = Math.round(pos);
  const skyGradId = `${uid}-sky`;
  const glassGradId = `${uid}-glass`;
  const viewportStyle: K07CssVars = { '--k07-pos': `${pos.toFixed(2)}%` };

  return (
    <div className={['k07-root', 'k07-compare-stage-wrap', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <div className="k07-compare-head">
        <div className="k07-compare-title-row">
          <span>FIG. 08 · ELEVATION COMPARE</span>
          <span className="k07-compare-readout">
            GRID {rounded}% / RENDER {100 - rounded}%
          </span>
        </div>
        <div className="k07-compare-jumps">
          {[25, 50, 75].map((preset) => (
            <button
              key={preset}
              type="button"
              className={rounded === preset ? 'k07-compare-jump k07-is-active' : 'k07-compare-jump'}
              onClick={() => commitPos(preset)}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>

      <div
        ref={viewportRef}
        className="k07-compare-viewport"
        style={viewportStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k07-compare-layer">
          <svg className="k07-compare-svg" viewBox="0 0 520 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e5eaf2" />
                <stop offset="100%" stopColor="#f7f8fa" />
              </linearGradient>
              <linearGradient id={glassGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#191f2a" />
                <stop offset="48%" stopColor="#273142" />
                <stop offset="100%" stopColor="#11151d" />
              </linearGradient>
            </defs>
            <rect width="520" height="236" fill={`url(#${skyGradId})`} />
            <rect x="0" y="184" width="520" height="52" fill="#e1e5ec" />
            <polygon points="74,184 452,184 484,218 46,218" fill="#cfd6e2" opacity="0.65" />
            <rect x="48" y="64" width="420" height="18" fill="#ffffff" stroke="#c3cad6" strokeWidth="1" />
            <rect x="64" y="82" width="388" height="7" fill="#232730" />
            <rect x="82" y="89" width="352" height="95" fill={`url(#${glassGradId})`} />
            <polygon points="104,89 144,89 112,184 82,184" fill="#ffffff" opacity="0.09" />
            <polygon points="222,89 272,89 234,184 190,184" fill="#ffffff" opacity="0.07" />
            <polygon points="348,89 384,89 354,184 322,184" fill="#ffffff" opacity="0.08" />
            <g fill="#f2f4f8">
              <rect x="82" y="89" width="8" height="95" />
              <rect x="166" y="89" width="6" height="95" />
              <rect x="252" y="89" width="6" height="95" />
              <rect x="338" y="89" width="6" height="95" />
              <rect x="426" y="89" width="8" height="95" />
            </g>
            <rect x="258" y="114" width="80" height="70" fill="#e11d2e" />
            <rect x="284" y="128" width="28" height="56" fill="#111318" />
            <line x1="298" y1="128" x2="298" y2="184" stroke="#ffffff" strokeWidth="1" opacity="0.5" />
            <rect x="74" y="178" width="372" height="6" fill="#ffffff" />
            <line x1="0" y1="184" x2="520" y2="184" stroke="#9aa3b2" strokeWidth="1" />
          </svg>
          <span className="k07-compare-stamp k07-compare-stamp-after">{afterLabel}</span>
        </div>

        <div className="k07-compare-layer k07-compare-layer-before">
          <svg className="k07-compare-svg" viewBox="0 0 520 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="520" height="236" fill="#f7f8fa" />
            <g stroke="#d6dae2" strokeWidth="0.75">
              <line x1="0" y1="32" x2="520" y2="32" />
              <line x1="0" y1="64" x2="520" y2="64" />
              <line x1="0" y1="96" x2="520" y2="96" />
              <line x1="0" y1="128" x2="520" y2="128" />
              <line x1="0" y1="160" x2="520" y2="160" />
              <line x1="0" y1="192" x2="520" y2="192" />
              <line x1="48" y1="0" x2="48" y2="236" />
              <line x1="86" y1="0" x2="86" y2="236" />
              <line x1="169" y1="0" x2="169" y2="236" />
              <line x1="255" y1="0" x2="255" y2="236" />
              <line x1="341" y1="0" x2="341" y2="236" />
              <line x1="430" y1="0" x2="430" y2="236" />
              <line x1="468" y1="0" x2="468" y2="236" />
            </g>
            <g stroke="#5a6270" strokeWidth="1" strokeDasharray="4 3">
              <line x1="86" y1="22" x2="86" y2="210" />
              <line x1="169" y1="22" x2="169" y2="210" />
              <line x1="255" y1="22" x2="255" y2="210" />
              <line x1="341" y1="22" x2="341" y2="210" />
              <line x1="430" y1="22" x2="430" y2="210" />
            </g>
            <rect x="48" y="64" width="420" height="18" fill="#ffffff" stroke="#111318" strokeWidth="1.2" />
            <rect x="64" y="82" width="388" height="7" fill="none" stroke="#111318" strokeWidth="1" />
            <rect x="82" y="89" width="352" height="95" fill="none" stroke="#111318" strokeWidth="1.2" />
            <g stroke="#111318" strokeWidth="1" fill="#ffffff">
              <rect x="82" y="89" width="8" height="95" />
              <rect x="166" y="89" width="6" height="95" />
              <rect x="252" y="89" width="6" height="95" />
              <rect x="338" y="89" width="6" height="95" />
              <rect x="426" y="89" width="8" height="95" />
            </g>
            <rect x="258" y="114" width="80" height="70" fill="rgba(225, 29, 46, 0.08)" stroke="#e11d2e" strokeWidth="1.2" />
            <line x1="258" y1="114" x2="338" y2="184" stroke="#e11d2e" strokeWidth="0.8" strokeDasharray="3 2" />
            <rect x="284" y="128" width="28" height="56" fill="none" stroke="#111318" strokeWidth="1" />
            <line x1="0" y1="184" x2="520" y2="184" stroke="#111318" strokeWidth="1.2" />
            <g stroke="#e11d2e" strokeWidth="1">
              <line x1="48" y1="48" x2="468" y2="48" />
              <line x1="48" y1="44" x2="48" y2="52" />
              <line x1="468" y1="44" x2="468" y2="52" />
              <line x1="30" y1="64" x2="30" y2="184" />
              <line x1="26" y1="64" x2="34" y2="64" />
              <line x1="26" y1="184" x2="34" y2="184" />
            </g>
            <g fill="#e11d2e" fontFamily="ui-monospace, Menlo, monospace" fontSize="8.5" fontWeight="700">
              <text x="218" y="43">L = 48.0m · CANTILEVER 6.4m</text>
              <text x="12" y="128" transform="rotate(-90 12 128)">H = 14.2m</text>
            </g>
            <g fill="#5a6270" fontFamily="ui-monospace, Menlo, monospace" fontSize="8.5" fontWeight="700">
              <text x="82" y="222">A</text>
              <text x="165" y="222">B</text>
              <text x="251" y="222">C</text>
              <text x="337" y="222">D</text>
              <text x="426" y="222">E</text>
              <text x="380" y="206">GRID 8.0MM</text>
            </g>
          </svg>
          <span className="k07-compare-stamp k07-compare-stamp-before">{beforeLabel}</span>
        </div>

        <div className="k07-compare-divider">
          <div
            className="k07-compare-grip"
            role="slider"
            tabIndex={0}
            aria-label="蓝图线稿与建筑成图对比滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rounded}
            onKeyDown={handleKeyDown}
          >
            <svg className="k07-compare-grip-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M6.5 5L2.5 9L6.5 13M11.5 5L15.5 9L11.5 13M9 3V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompareSlider;
