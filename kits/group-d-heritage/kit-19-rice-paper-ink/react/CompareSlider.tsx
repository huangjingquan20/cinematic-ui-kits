import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
  onPositionChange?: (pos: number) => void;
  className?: string;
}

const STYLES = `
.k19-cmp-root,
.k19-cmp-root *,
.k19-cmp-root *::before,
.k19-cmp-root *::after {
  box-sizing: border-box;
}
.k19-cmp-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 14px 16px 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-cmp-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-cmp-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k19-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k19-cmp-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k19-text, #1c1917);
}
.k19-cmp-readout {
  font-family: var(--k19-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--k19-accent, #b83227);
  font-variant-numeric: tabular-nums;
  padding: 2px 8px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-sm, 2px);
}
.k19-cmp-stage {
  position: relative;
  width: 100%;
  height: 220px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.26));
  border-radius: var(--k19-radius-md, 4px);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k19-cmp-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.k19-cmp-overlay {
  clip-path: inset(0 calc((100 - var(--k19-pos, 52)) * 1%) 0 0);
}
.k19-cmp-svg {
  display: block;
  width: 100%;
  height: 100%;
}
.k19-cmp-tag {
  position: absolute;
  top: 10px;
  padding: 3px 8px;
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  border-radius: 2px;
  pointer-events: none;
}
.k19-cmp-tag-left {
  left: 10px;
  background: rgba(28, 25, 23, 0.82);
  color: var(--k19-surface, #fbf8f2);
}
.k19-cmp-tag-right {
  right: 10px;
  background: rgba(251, 248, 242, 0.9);
  color: var(--k19-text, #1c1917);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
}
.k19-cmp-axis {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--k19-pos, 52) * 1%);
  width: 2px;
  margin-left: -1px;
  background: var(--k19-text, #1c1917);
  pointer-events: none;
  z-index: 4;
}
.k19-cmp-handle {
  position: absolute;
  top: 50%;
  left: calc(var(--k19-pos, 52) * 1%);
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--k19-surface, #fbf8f2);
  border: 2px solid var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--k19-font-serif, serif);
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(28, 25, 23, 0.28);
  z-index: 5;
  cursor: ew-resize;
}
.k19-cmp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--k19-muted, #625950);
}
.k19-cmp-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-cmp-root *,
  .k19-cmp-root *::before,
  .k19-cmp-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function CompareSlider({
  beforeLabel = '水墨晕染',
  afterLabel = '工笔白描',
  initialPosition = 52,
  onPositionChange,
  className = '',
}: CompareSliderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-cmp-${uid}`;
  const skyId = `k19-sky-${uid}`;
  const farId = `k19-far-${uid}`;
  const midId = `k19-mid-${uid}`;
  const nearId = `k19-near-${uid}`;

  const [pos, setPos] = useState<number>(Math.max(0, Math.min(100, Math.round(initialPosition))));
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const updatePos = (next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next)));
    setPos(clamped);
    onPositionChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    updatePos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore synthetic pointerId */
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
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

  const rootStyle = { '--k19-pos': pos } as CSSProperties;

  return (
    <div className={`k19-cmp-root ${className}`.trim()} style={rootStyle} data-k19-compare="">
      <style>{STYLES}</style>
      <svg className="k19-cmp-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-cmp-wrap">
        <div className="k19-cmp-head">
          <h3 className="k19-cmp-title">画意对比 · 落墨前后</h3>
          <span className="k19-cmp-readout">
            {beforeLabel} {pos}%
          </span>
        </div>

        <div
          ref={stageRef}
          className="k19-cmp-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          <div className="k19-cmp-layer">
            <svg className="k19-cmp-svg" viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="480" height="220" fill="#fbf8f2" />
              <circle cx="358" cy="54" r="20" fill="none" stroke="#b89b6a" strokeWidth="1.2" strokeDasharray="3 3" />
              <path d="M0 148 Q58 76 122 108 T248 82 T372 102 T480 78" fill="none" stroke="#625950" strokeWidth="1.2" />
              <path d="M0 172 Q84 102 162 138 T316 106 T480 132" fill="none" stroke="#3b3530" strokeWidth="1.35" />
              <path d="M0 198 Q106 146 206 174 T404 152 L480 164" fill="none" stroke="#1c1917" strokeWidth="1.4" />
              <path d="M188 188 Q232 154 276 188" fill="none" stroke="#3b3530" strokeWidth="1.4" />
              <path d="M204 188 Q232 166 260 188" fill="none" stroke="#625950" strokeWidth="1.1" />
              <path d="M56 218 C64 166 74 128 94 74" fill="none" stroke="#3b3530" strokeWidth="1.5" />
              <path d="M78 124 C98 114 116 106 130 96" fill="none" stroke="#625950" strokeWidth="1.2" />
              <path d="M84 104 C64 96 50 94 36 98" fill="none" stroke="#625950" strokeWidth="1.1" />
              <path d="M294 64 Q300 58 306 64 Q312 58 318 64" fill="none" stroke="#3b3530" strokeWidth="1.2" />
              <path d="M322 76 Q326 72 330 76 Q334 72 338 76" fill="none" stroke="#625950" strokeWidth="1.1" />
              <rect x="424" y="156" width="26" height="44" rx="2" fill="none" stroke="#b83227" strokeWidth="1.2" strokeDasharray="3 2" />
            </svg>
            <span className="k19-cmp-tag k19-cmp-tag-right">{afterLabel}</span>
          </div>

          <div className="k19-cmp-layer k19-cmp-overlay">
            <svg className="k19-cmp-svg" viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ece2ce" />
                  <stop offset="100%" stopColor="#f6f1e7" />
                </linearGradient>
                <linearGradient id={farId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4b6358" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#4b6358" stopOpacity="0.06" />
                </linearGradient>
                <linearGradient id={midId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2c2723" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#2c2723" stopOpacity="0.14" />
                </linearGradient>
                <linearGradient id={nearId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1c1917" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#1c1917" stopOpacity="0.34" />
                </linearGradient>
              </defs>
              <rect width="480" height="220" fill={`url(#${skyId})`} />
              <circle cx="358" cy="54" r="20" fill="#b89b6a" fillOpacity="0.45" />
              <path d="M0 148 Q58 76 122 108 T248 82 T372 102 T480 78 L480 220 L0 220 Z" fill={`url(#${farId})`} />
              <ellipse cx="170" cy="136" rx="110" ry="14" fill="#fbf8f2" fillOpacity="0.52" />
              <path d="M0 172 Q84 102 162 138 T316 106 T480 132 L480 220 L0 220 Z" fill={`url(#${midId})`} />
              <path d="M0 198 Q106 146 206 174 T404 152 L480 164 L480 220 L0 220 Z" fill={`url(#${nearId})`} />
              <path d="M188 188 Q232 154 276 188 L260 188 Q232 166 204 188 Z" fill="#1c1917" />
              <path d="M56 218 C64 166 74 128 94 74" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
              <path d="M78 124 C98 114 116 106 130 96" fill="none" stroke="#4b6358" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M84 104 C64 96 50 94 36 98" fill="none" stroke="#4b6358" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M294 64 Q300 58 306 64 Q312 58 318 64" fill="none" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M322 76 Q326 72 330 76 Q334 72 338 76" fill="none" stroke="#1c1917" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="424" y="156" width="26" height="44" rx="2" fill="#b83227" />
              <text x="437" y="174" textAnchor="middle" fill="#fbf8f2" fontSize="11" fontFamily="serif" fontWeight="700">
                山
              </text>
              <text x="437" y="191" textAnchor="middle" fill="#fbf8f2" fontSize="11" fontFamily="serif" fontWeight="700">
                水
              </text>
            </svg>
            <span className="k19-cmp-tag k19-cmp-tag-left">{beforeLabel}</span>
          </div>

          <div className="k19-cmp-axis" aria-hidden="true" />
          <div
            className="k19-cmp-handle"
            role="slider"
            tabIndex={0}
            aria-label={`拖拽对比${beforeLabel}与${afterLabel}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pos}
            onKeyDown={handleKeyDown}
          >
            ‹ ›
          </div>
        </div>

        <div className="k19-cmp-foot">
          <span>拖拽或按左右方向键细调画卷对比</span>
          <span>泾县生宣 · 泼墨对照</span>
        </div>
      </div>
    </div>
  );
}

export default CompareSlider;
