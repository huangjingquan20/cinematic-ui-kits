import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  min?: number;
  max?: number;
  className?: string;
  onChange?: (position: number) => void;
}

const STYLES = `
.k21-cmp-root,
.k21-cmp-root *,
.k21-cmp-root *::before,
.k21-cmp-root *::after {
  box-sizing: border-box;
}
.k21-cmp-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px);
  background-size: 40px 40px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.44);
  overflow: hidden;
  overflow: clip;
}
.k21-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
}
.k21-cmp-title { color: var(--k21-accent, #67e8f9); font-weight: 700; letter-spacing: 0.05em; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k21-cmp-readout { padding: 2px 7px; background: var(--k21-surface-deep, #071930); border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36)); color: var(--k21-warn, #facc15); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.k21-cmp-stage {
  --k21-cmp-pos: 52%;
  position: relative;
  width: 100%;
  height: 204px;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.4));
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k21-cmp-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.k21-cmp-layer-before { z-index: 2; clip-path: inset(0 calc(100% - var(--k21-cmp-pos, 52%)) 0 0); background: #06172d; }
.k21-cmp-layer-after { z-index: 1; background: #0d2c54; }
.k21-cmp-svg { width: 100%; height: 100%; display: block; }
.k21-cmp-tag {
  position: absolute;
  top: 8px;
  padding: 2px 6px;
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  letter-spacing: 0.05em;
  background: rgba(7, 25, 48, 0.9);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.4));
  pointer-events: none;
  z-index: 4;
}
.k21-cmp-tag-l { left: 8px; color: var(--k21-text-muted, #9bc3e4); }
.k21-cmp-tag-r { right: 8px; color: var(--k21-accent, #67e8f9); }
.k21-cmp-divider { position: absolute; top: 0; bottom: 0; left: var(--k21-cmp-pos, 52%); width: 2px; margin-left: -1px; background: var(--k21-warn, #facc15); z-index: 5; pointer-events: none; }
.k21-cmp-handle {
  position: absolute;
  top: 50%;
  left: var(--k21-cmp-pos, 52%);
  transform: translate(-50%, -50%);
  z-index: 6;
  appearance: none;
  width: 30px;
  height: 52px;
  padding: 0;
  border: 1.5px solid var(--k21-warn, #facc15);
  background: #071930;
  color: var(--k21-warn, #facc15);
  display: grid;
  place-items: center;
  cursor: ew-resize;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
  touch-action: none;
}
.k21-cmp-handle::before,
.k21-cmp-handle::after { content: ''; position: absolute; left: 5px; right: 5px; height: 1px; background: var(--k21-accent, #67e8f9); }
.k21-cmp-handle::before { top: 6px; }
.k21-cmp-handle::after { bottom: 6px; }
.k21-cmp-handle:focus-visible { outline: 2px solid var(--k21-accent, #67e8f9); outline-offset: 2px; }
.k21-cmp-foot { margin-top: 8px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-text-muted, #9bc3e4); }
@media (prefers-reduced-motion: reduce) {
  .k21-cmp-root *,
  .k21-cmp-root *::before,
  .k21-cmp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function CompareSlider({
  initialPosition = 52,
  min = 5,
  max = 95,
  className = '',
  onChange,
}: CompareSliderProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hatchId = `k21-cmp-hatch-${uid}`;
  const DEFAULT_POS = 52;
  const rawMin = Number.isFinite(min) ? Math.max(0, Math.min(45, Math.round(min))) : 5;
  const rawMax = Number.isFinite(max) ? Math.max(55, Math.min(100, Math.round(max))) : 95;
  const safeMin = rawMin < rawMax ? rawMin : 5;
  const safeMax = rawMin < rawMax ? rawMax : 95;
  const clamp = (v: number): number => {
    if (!Number.isFinite(v)) {
      if (v === Infinity) return safeMax;
      if (v === -Infinity) return safeMin;
      return Math.max(safeMin, Math.min(safeMax, DEFAULT_POS));
    }
    return Math.max(safeMin, Math.min(safeMax, Math.round(v)));
  };

  const [pos, setPos] = useState<number>(() => clamp(initialPosition));
  const clampedPos = clamp(pos);
  const draggingRef = useRef<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const commitPos = (next: number) => {
    const clamped = clamp(next);
    setPos(clamped);
    onChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture failures
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer release failures
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      commitPos(clampedPos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitPos(clampedPos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(safeMin);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(safeMax);
    }
  };

  const stageStyle = { '--k21-cmp-pos': `${clampedPos}%` } as CSSProperties;

  return (
    <div className={`k21-cmp-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-cmp-head">
        <span className="k21-cmp-title">VERNIER COMPARE · 线框构图 / 剖视蓝图</span>
        <span className="k21-cmp-readout">X = {clampedPos}%</span>
      </div>

      <div
        ref={stageRef}
        className="k21-cmp-stage"
        style={stageStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <span className="k21-cmp-tag k21-cmp-tag-l">WIREFRAME · 构图线</span>
        <span className="k21-cmp-tag k21-cmp-tag-r">CUTAWAY · 剖视终稿</span>

        <div className="k21-cmp-layer k21-cmp-layer-after" aria-hidden="true">
          <svg className="k21-cmp-svg" viewBox="0 0 460 204" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <pattern id={hatchId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#67e8f9" strokeOpacity="0.45" strokeWidth="1.3" />
              </pattern>
            </defs>
            <path d="M0 102 H460 M230 16 V188" stroke="#67e8f9" strokeOpacity="0.22" strokeDasharray="10 4 2 4" />
            <path d="M74 52 H386 V78 H332 V126 H386 V152 H74 V126 H128 V78 H74 Z" fill={`url(#${hatchId})`} stroke="#eef8ff" strokeWidth="1.8" />
            <rect x="128" y="82" width="204" height="40" fill="#071d38" stroke="#67e8f9" strokeWidth="1.5" />
            <rect x="194" y="62" width="72" height="80" fill="#0e3666" stroke="#eef8ff" strokeWidth="1.6" />
            <circle cx="230" cy="102" r="22" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.6" />
            <circle cx="230" cy="102" r="8" fill="#67e8f9" fillOpacity="0.25" stroke="#eef8ff" strokeWidth="1.4" />
            <path d="M142 102 H182 M174 97 L184 102 L174 107" stroke="#facc15" strokeWidth="1.5" />
            <path d="M278 102 H318 M310 97 L320 102 L310 107" stroke="#facc15" strokeWidth="1.5" />
            <line x1="74" y1="172" x2="386" y2="172" stroke="#facc15" strokeWidth="1.1" />
            <polygon points="74,172 82,169 82,175" fill="#facc15" />
            <polygon points="386,172 378,169 378,175" fill="#facc15" />
            <text x="230" y="186" textAnchor="middle" fill="#facc15" fontFamily="monospace" fontSize="10">L = 312.00 ±0.01 mm · 45° SECTION</text>
          </svg>
        </div>

        <div className="k21-cmp-layer k21-cmp-layer-before" aria-hidden="true">
          <svg className="k21-cmp-svg" viewBox="0 0 460 204" preserveAspectRatio="xMidYMid slice" fill="none">
            <circle cx="230" cy="102" r="78" stroke="#67e8f9" strokeOpacity="0.25" strokeDasharray="4 4" strokeWidth="1" />
            <circle cx="230" cy="102" r="46" stroke="#67e8f9" strokeOpacity="0.32" strokeDasharray="2 3" strokeWidth="1" />
            <line x1="40" y1="52" x2="420" y2="52" stroke="#67e8f9" strokeOpacity="0.24" strokeDasharray="3 3" />
            <line x1="40" y1="152" x2="420" y2="152" stroke="#67e8f9" strokeOpacity="0.24" strokeDasharray="3 3" />
            <line x1="74" y1="24" x2="74" y2="180" stroke="#67e8f9" strokeOpacity="0.24" strokeDasharray="3 3" />
            <line x1="386" y1="24" x2="386" y2="180" stroke="#67e8f9" strokeOpacity="0.24" strokeDasharray="3 3" />
            <path d="M74 52 H386 V78 H332 V126 H386 V152 H74 V126 H128 V78 H74 Z" stroke="#9bc3e4" strokeWidth="1.2" strokeDasharray="6 3" />
            <rect x="128" y="82" width="204" height="40" stroke="#67e8f9" strokeOpacity="0.65" strokeWidth="1" />
            <rect x="194" y="62" width="72" height="80" stroke="#9bc3e4" strokeWidth="1.1" strokeDasharray="4 2" />
            <circle cx="230" cy="102" r="22" stroke="#67e8f9" strokeWidth="1.1" />
            <circle cx="230" cy="102" r="8" stroke="#9bc3e4" strokeWidth="1" />
            <path d="M70 52H78M74 48V56 M382 52H390M386 48V56 M190 62H198M194 58V66 M262 142H270M266 138V146" stroke="#67e8f9" strokeWidth="1.2" />
            <text x="230" y="186" textAnchor="middle" fill="#9bc3e4" fontFamily="monospace" fontSize="10">CONSTR-MESH · RAW GEOMETRY PASS</text>
          </svg>
        </div>

        <div className="k21-cmp-divider" aria-hidden="true" />
        <button
          type="button"
          className="k21-cmp-handle"
          role="slider"
          aria-label="拖动或使用左右方向键对比线框构图与剖视蓝图"
          aria-valuemin={safeMin}
          aria-valuemax={safeMax}
          aria-valuenow={clampedPos}
          onKeyDown={handleKeyDown}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
        </button>
      </div>

      <div className="k21-cmp-foot">
        <span>拖拽游标尺或 ← / → / Shift+方向键 / Home / End</span>
        <span>MIN {safeMin}% · MAX {safeMax}%</span>
      </div>
    </div>
  );
}

export default CompareSlider;
