import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  min?: number;
  max?: number;
  className?: string;
  onChange?: (position: number) => void;
}

const STYLES = `
.k22-cmp-root,
.k22-cmp-root *,
.k22-cmp-root *::before,
.k22-cmp-root *::after {
  box-sizing: border-box;
}
.k22-cmp-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2f2119 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.54);
  overflow: hidden;
  overflow: clip;
}
.k22-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k22-cmp-title { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13.5px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-cmp-readout { padding: 2px 8px; border-radius: 5px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36)); font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10.5px; color: var(--k22-amber, #f59e0b); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.k22-cmp-stage {
  position: relative;
  width: 100%;
  height: 204px;
  border-radius: 8px;
  border: 1.5px solid rgba(212, 168, 83, 0.45);
  background: #120d0a;
  overflow: hidden;
  overflow: clip;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
  box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.72);
}
.k22-cmp-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.k22-cmp-layer-dry { z-index: 2; clip-path: inset(0 calc(100% - var(--k22-cmp-pos)) 0 0); background: linear-gradient(180deg, #161b22 0%, #0e1217 100%); }
.k22-cmp-layer-tube { z-index: 1; background: radial-gradient(ellipse at 65% 50%, #3a2310 0%, #1c120a 65%, #120b07 100%); }
.k22-cmp-svg { width: 100%; height: 100%; display: block; }
.k22-cmp-pill { position: absolute; top: 8px; padding: 2px 7px; border-radius: 5px; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; background: rgba(18, 12, 8, 0.88); border: 1px solid rgba(212, 168, 83, 0.34); pointer-events: none; z-index: 4; }
.k22-cmp-pill-l { left: 8px; color: #93c5fd; border-color: rgba(147, 197, 253, 0.38); }
.k22-cmp-pill-r { right: 8px; color: var(--k22-accent-bright, #efd08d); }
.k22-cmp-rail { position: absolute; top: 0; bottom: 0; left: var(--k22-cmp-pos); width: 2px; margin-left: -1px; background: linear-gradient(180deg, #f3d796, #c69232, #f3d796); z-index: 5; pointer-events: none; }
.k22-cmp-fader {
  position: absolute;
  top: 50%;
  left: var(--k22-cmp-pos);
  transform: translate(-50%, -50%);
  z-index: 6;
  appearance: none;
  width: 32px;
  height: 54px;
  padding: 0;
  border-radius: 5px;
  border: 1.5px solid #f5dfa6;
  background: linear-gradient(180deg, #ebd08d 0%, #c69337 50%, #8f641c 100%);
  color: #1c1209;
  display: grid;
  place-items: center;
  cursor: ew-resize;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 250, 232, 0.7);
  touch-action: none;
}
.k22-cmp-fader::before,
.k22-cmp-fader::after { content: ''; position: absolute; left: 5px; right: 5px; height: 2px; background: rgba(34, 21, 9, 0.55); border-radius: 1px; }
.k22-cmp-fader::before { top: 8px; }
.k22-cmp-fader::after { bottom: 8px; }
.k22-cmp-fader:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-cmp-foot { margin-top: 8px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-text-muted, #c2ab8f); }
@media (prefers-reduced-motion: reduce) {
  .k22-cmp-root *,
  .k22-cmp-root *::before,
  .k22-cmp-root *::after {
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
  initialPosition = 50,
  min = 5,
  max = 95,
  className = '',
  onChange,
}: CompareSliderProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const glowId = `k22-cmp-glow-${uid}`;
  const safeMin = Math.max(0, Math.min(45, min));
  const safeMax = Math.max(55, Math.min(100, max));
  const clamp = (v: number) => Math.max(safeMin, Math.min(safeMax, Math.round(v)));

  const [pos, setPos] = useState<number>(() => clamp(initialPosition));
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
      commitPos(pos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitPos(pos + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(safeMin);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(safeMax);
    }
  };

  const stageStyle = { '--k22-cmp-pos': `${pos}%` } as CSSProperties;

  return (
    <div className={`k22-cmp-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-cmp-head">
        <span className="k22-cmp-title">声学示波对比 · 数码干声 / 甲类胆韵</span>
        <span className="k22-cmp-readout">胆韵 {100 - pos}%</span>
      </div>

      <div
        ref={stageRef}
        className="k22-cmp-stage"
        style={stageStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <span className="k22-cmp-pill k22-cmp-pill-l">PCM DRY · 干冷量化</span>
        <span className="k22-cmp-pill k22-cmp-pill-r">300B CLASS-A · 偶次谐波</span>

        <div className="k22-cmp-layer k22-cmp-layer-tube" aria-hidden="true">
          <svg className="k22-cmp-svg" viewBox="0 0 460 204" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <radialGradient id={glowId} cx="55%" cy="50%" r="48%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="460" height="204" fill={`url(#${glowId})`} />
            <circle cx="290" cy="102" r="72" stroke="#d4a853" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="290" cy="102" r="48" stroke="#f59e0b" strokeOpacity="0.26" strokeWidth="1" />
            <circle cx="290" cy="102" r="24" stroke="#efd08d" strokeOpacity="0.35" strokeWidth="1" />
            <line x1="0" y1="102" x2="460" y2="102" stroke="#d4a853" strokeOpacity="0.28" strokeDasharray="4 4" />
            <path d="M0 102 C38 36, 76 36, 115 102 C154 168, 192 168, 230 102 C268 36, 306 36, 345 102 C384 168, 422 168, 460 102" stroke="#f59e0b" strokeWidth="3" />
            <path d="M0 102 C38 56, 76 56, 115 102 C154 148, 192 148, 230 102 C268 56, 306 56, 345 102 C384 148, 422 148, 460 102" stroke="#efd08d" strokeOpacity="0.6" strokeWidth="1.4" />
            <text x="230" y="186" textAnchor="middle" fill="#efd08d" fontFamily="monospace" fontSize="10">
              CLASS-A 300B · 温暖偶次谐波声场
            </text>
          </svg>
        </div>

        <div className="k22-cmp-layer k22-cmp-layer-dry" aria-hidden="true">
          <svg className="k22-cmp-svg" viewBox="0 0 460 204" preserveAspectRatio="xMidYMid slice" fill="none">
            <path d="M0 52 H460 M0 102 H460 M0 152 H460 M92 18 V186 M184 18 V186 M276 18 V186 M368 18 V186" stroke="#93c5fd" strokeOpacity="0.14" strokeWidth="1" />
            <path
              d="M0 102 H20 V74 H40 V54 H60 V54 H80 V74 H100 V102 H120 V130 H140 V150 H160 V150 H180 V130 H200 V102 H220 V74 H240 V54 H260 V54 H280 V74 H300 V102 H320 V130 H340 V150 H360 V150 H380 V130 H400 V102 H420 V74 H440 V54 H460"
              stroke="#93c5fd"
              strokeWidth="2"
            />
            <text x="230" y="186" textAnchor="middle" fill="#93c5fd" fontFamily="monospace" fontSize="10">
              PCM 44.1kHz DRY · ZERO HARMONIC BLOOM
            </text>
          </svg>
        </div>

        <div className="k22-cmp-rail" aria-hidden="true" />
        <button
          type="button"
          className="k22-cmp-fader"
          role="slider"
          aria-label="拖动或使用左右方向键对比数码干声与甲类胆韵波形"
          aria-valuemin={safeMin}
          aria-valuemax={safeMax}
          aria-valuenow={pos}
          onKeyDown={handleKeyDown}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="k22-cmp-foot">
        <span>滑动黄铜推子或 ← / → / Shift+方向键 / Home / End</span>
        <span>MIN {safeMin}% · MAX {safeMax}%</span>
      </div>
    </div>
  );
}

export default CompareSlider;
