import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  defaultPercent?: number;
  beforeLabel?: string;
  afterLabel?: string;
  onChange?: (percent: number) => void;
  className?: string;
}

const STYLES = `
.k01-root[data-k01-r-compare],
.k01-root[data-k01-r-compare] *,
.k01-root[data-k01-r-compare] *::before,
.k01-root[data-k01-r-compare] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-compare] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-cmp-shell {
  width: 100%;
  max-width: 520px;
  padding: 16px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k01-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k01-cmp-title { font-size: 13px; font-weight: 600; color: #e2e8f0; }
.k01-cmp-ratio { font-family: var(--k01-font-mono); font-variant-numeric: tabular-nums; font-size: 11.5px; color: var(--k01-accent); }
.k01-cmp-presets { display: inline-flex; gap: 5px; }
.k01-cmp-preset {
  appearance: none;
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(15, 23, 42, 0.9);
  color: var(--k01-muted);
  font-family: var(--k01-font-mono);
  font-size: 10.5px;
  cursor: pointer;
}
.k01-cmp-viewport {
  position: relative;
  width: 100%;
  height: 224px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(34, 211, 238, 0.34);
  background: #070b14;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k01-cmp-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.k01-cmp-layer--after { clip-path: inset(0 calc(100% - var(--k01-pos, 52%)) 0 0); }
.k01-cmp-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.k01-cmp-tag {
  position: absolute;
  top: 10px;
  padding: 4px 9px;
  border-radius: 999px;
  font-family: var(--k01-font-mono);
  font-size: 10.5px;
  font-weight: 600;
  pointer-events: none;
  z-index: 2;
}
.k01-cmp-tag--left {
  left: 10px;
  background: rgba(7, 11, 20, 0.85);
  border: 1px solid rgba(34, 211, 238, 0.65);
  color: #cffafe;
}
.k01-cmp-tag--right {
  right: 10px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.32);
  color: #cbd5e1;
}
.k01-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k01-pos, 52%);
  width: 2px;
  margin-left: -1px;
  background: linear-gradient(180deg, #22d3ee, #a855f7, #22d3ee);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.85);
  pointer-events: none;
  z-index: 4;
}
.k01-cmp-handle {
  position: absolute;
  top: 50%;
  left: var(--k01-pos, 52%);
  width: 38px;
  height: 38px;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  background: rgba(7, 11, 20, 0.92);
  border: 1.5px solid #22d3ee;
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.65);
  display: grid;
  place-items: center;
  cursor: ew-resize;
  z-index: 5;
}
.k01-root[data-k01-r-compare] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.25);
}
@media (prefers-reduced-motion: reduce) {
  .k01-cmp-preset { transition: none; }
}
`;

export function CompareSlider({
  defaultPercent = 52,
  beforeLabel = '标准光栅 · 60 FPS',
  afterLabel = '脉冲光追 · 240 FPS',
  onChange,
  className = '',
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const [pct, setPct] = useState(Math.max(0, Math.min(100, defaultPercent)));
  const draggingRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);

  const commitPct = (next: number) => {
    const clamped = Math.max(0, Math.min(100, next));
    setPct(clamped);
    onChange?.(Math.round(clamped));
  };

  const updateFromClientX = (clientX: number) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    commitPct(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    } catch {
      // Synthetic pointer events may omit active capture state
    }
    updateFromClientX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors on non-captured synthetic pointers
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitPct(pct - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitPct(pct + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPct(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPct(100);
    }
  };

  const shellStyle = { '--k01-pos': `${pct.toFixed(2)}%` } as CSSProperties;
  const rounded = Math.round(pct);

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-compare="">
      <style>{STYLES}</style>
      <section className="k01-cmp-shell" aria-label="光追光学拖拽对比滑块" style={shellStyle}>
        <div className="k01-cmp-head">
          <span className="k01-cmp-title">
            光学渲染引擎对比 · <span className="k01-cmp-ratio">光追覆盖 {rounded}%</span>
          </span>
          <div className="k01-cmp-presets" role="group" aria-label="对比比例预设">
            {[20, 50, 80].map((v) => (
              <button key={v} type="button" className="k01-cmp-preset" onClick={() => commitPct(v)}>
                {v}%
              </button>
            ))}
          </div>
        </div>

        <div
          ref={viewportRef}
          className="k01-cmp-viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="k01-cmp-layer">
            <svg className="k01-cmp-svg" viewBox="0 0 500 224" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="500" height="224" fill="#0b1120" />
              <g stroke="#1e293b" strokeWidth="1">
                <path d="M0 32H500 M0 64H500 M0 96H500 M0 128H500 M0 160H500 M0 192H500" />
                <path d="M50 0V224 M100 0V224 M150 0V224 M200 0V224 M250 0V224 M300 0V224 M350 0V224 M400 0V224 M450 0V224" />
              </g>
              <circle cx="250" cy="112" r="76" fill="none" stroke="#334155" strokeWidth="1.2" strokeDasharray="5 5" />
              <polygon points="250,42 310,77 310,147 250,182 190,147 190,77" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
              <polygon points="250,66 289,89 289,135 250,158 211,135 211,89" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
              <text x="364" y="198" fill="#64748b" fontFamily="ui-monospace, monospace" fontSize="11">
                RASTER · 60 FPS
              </text>
            </svg>
            <span className="k01-cmp-tag k01-cmp-tag--right">{beforeLabel}</span>
          </div>

          <div className="k01-cmp-layer k01-cmp-layer--after">
            <svg className="k01-cmp-svg" viewBox="0 0 500 224" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <radialGradient id={`k01-glow-${uid}`} cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
                  <stop offset="48%" stopColor="#a855f7" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#070b14" stopOpacity="1" />
                </radialGradient>
                <linearGradient id={`k01-prism-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="55%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <rect width="500" height="224" fill="#070b14" />
              <rect width="500" height="224" fill={`url(#k01-glow-${uid})`} />
              <g stroke="#22d3ee" strokeOpacity="0.14" strokeWidth="1">
                <path d="M0 32H500 M0 64H500 M0 96H500 M0 128H500 M0 160H500 M0 192H500" />
                <path d="M50 0V224 M100 0V224 M150 0V224 M200 0V224 M250 0V224 M300 0V224 M350 0V224 M400 0V224 M450 0V224" />
              </g>
              <circle cx="250" cy="112" r="88" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="6 4" />
              <circle cx="250" cy="112" r="66" fill="none" stroke="#a855f7" strokeOpacity="0.65" strokeWidth="1.5" />
              <polygon points="250,42 310,77 310,147 250,182 190,147 190,77" fill="#0f172a" fillOpacity="0.72" stroke={`url(#k01-prism-${uid})`} strokeWidth="2.4" />
              <polygon points="250,66 289,89 289,135 250,158 211,135 211,89" fill={`url(#k01-prism-${uid})`} fillOpacity="0.34" stroke="#67e8f9" strokeWidth="1.6" />
              <circle cx="250" cy="112" r="10" fill="#22d3ee" fillOpacity="0.9" />
              <text x="16" y="198" fill="#67e8f9" fontFamily="ui-monospace, monospace" fontSize="11">
                PLASMA RT · 240 FPS
              </text>
            </svg>
            <span className="k01-cmp-tag k01-cmp-tag--left">{afterLabel}</span>
          </div>

          <div className="k01-cmp-divider" aria-hidden="true" />
          <div
            ref={handleRef}
            className="k01-cmp-handle"
            role="slider"
            tabIndex={0}
            aria-label="光追画质对比滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rounded}
            aria-valuetext={`光追渲染区域 ${rounded}%`}
            onKeyDown={handleKeyDown}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7.5 6L3.5 10L7.5 14M12.5 6L16.5 10L12.5 14" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CompareSlider;
