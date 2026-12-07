import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  min?: number;
  max?: number;
  className?: string;
  onChange?: (position: number) => void;
}

interface PresetSpec {
  readonly label: string;
  readonly value: number;
}

const AUDITION_PRESETS: readonly PresetSpec[] = [
  { label: '干声 15%', value: 15 },
  { label: '平衡 50%', value: 50 },
  { label: '纯甲 85%', value: 85 },
];

type SplitResolver = (cur: number, step: number, lo: number, hi: number) => number;

const KEY_DELTAS: Readonly<Record<string, SplitResolver>> = {
  ArrowLeft: (cur, step) => cur - step,
  ArrowRight: (cur, step) => cur + step,
  Home: (_cur, _step, lo) => lo,
  End: (_cur, _step, _lo, hi) => hi,
};

const STYLES = `
.k22-osc-root,
.k22-osc-root *,
.k22-osc-root *::before,
.k22-osc-root *::after { box-sizing: border-box; }
.k22-osc-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(90deg, rgba(212, 168, 83, 0.028) 0, rgba(212, 168, 83, 0.028) 2px, transparent 2px, transparent 14px),
    linear-gradient(158deg, #2f2119 0%, #1d140f 65%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.54);
  overflow: hidden;
  overflow: clip;
}
.k22-osc-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  margin-bottom: 10px;
  border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
}
.k22-osc-heading {
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-osc-telemetry { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k22-osc-blend,
.k22-osc-thd {
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36));
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k22-osc-blend { color: var(--k22-amber, #f59e0b); }
.k22-osc-thd { color: var(--k22-accent-bright, #efd08d); }
.k22-osc-viewport {
  --k22-osc-split: 50%;
  position: relative;
  width: 100%;
  height: 192px;
  overflow: visible;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k22-osc-screen {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  border: 1.5px solid rgba(212, 168, 83, 0.46);
  background: #120d0a;
  overflow: hidden;
  overflow: clip;
  box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.72);
}
.k22-osc-pane { position: absolute; inset: 0; width: 100%; height: 100%; }
.k22-osc-base { z-index: 1; background: linear-gradient(180deg, #161b22 0%, #0e1217 100%); }
.k22-osc-clip {
  z-index: 2;
  clip-path: inset(0 calc(100% - var(--k22-osc-split, 50%)) 0 0);
  background: radial-gradient(ellipse at 35% 50%, #3a2310 0%, #1c120a 65%, #120b07 100%);
}
.k22-osc-svg { width: 100%; height: 100%; display: block; }
.k22-osc-badge {
  position: absolute;
  top: 8px;
  padding: 2px 7px;
  border-radius: 5px;
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  font-weight: 600;
  background: rgba(18, 12, 8, 0.9);
  border: 1px solid rgba(212, 168, 83, 0.36);
  pointer-events: none;
  z-index: 4;
  white-space: nowrap;
}
.k22-osc-badge-warm { left: 8px; color: var(--k22-accent-bright, #efd08d); }
.k22-osc-badge-dry { right: 8px; color: #93c5fd; border-color: rgba(147, 197, 253, 0.38); }
.k22-osc-beam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k22-osc-split, 50%);
  width: 2px;
  margin-left: -1px;
  background: linear-gradient(180deg, #fde68a 0%, #f59e0b 50%, #fde68a 100%);
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.6);
  z-index: 5;
  pointer-events: none;
}
.k22-osc-beam::before,
.k22-osc-beam::after {
  content: '';
  position: absolute;
  left: 50%;
  width: 6px;
  height: 6px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: #efd08d;
  border: 1px solid #1b1109;
}
.k22-osc-beam::before { top: 4px; }
.k22-osc-beam::after { bottom: 4px; }
.k22-osc-puck {
  position: absolute;
  top: 50%;
  left: var(--k22-osc-split, 50%);
  transform: translate(-50%, -50%);
  z-index: 6;
  appearance: none;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid #f5dfa6;
  background: repeating-conic-gradient(from 0deg, #f3d796 0deg 6deg, #9a6e22 6deg 12deg);
  color: #1b1109;
  display: grid;
  place-items: center;
  cursor: ew-resize;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.68), 0 0 0 2px rgba(21, 14, 10, 0.85);
  touch-action: none;
}
.k22-osc-puck-core {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  display: grid;
  place-items: center;
  box-shadow: inset 0 1px 0 rgba(255, 250, 232, 0.72);
  pointer-events: none;
}
.k22-osc-puck:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 3px; }
.k22-osc-deck { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
.k22-osc-preset {
  appearance: none;
  padding: 6px 6px;
  border-radius: 6px;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
}
.k22-osc-preset:hover { border-color: var(--k22-accent-bright, #efd08d); }
.k22-osc-preset[aria-pressed="true"] {
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  border-color: #f5dfa6;
  color: #1b1109;
  font-weight: 700;
}
.k22-osc-preset:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-osc-hint {
  margin-top: 6px;
  text-align: center;
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  color: var(--k22-text-muted, #c2ab8f);
}
@media (max-width: 390px) {
  .k22-osc-badge { font-size: 9px; padding: 2px 5px; }
  .k22-osc-blend, .k22-osc-thd { font-size: 9.5px; padding: 2px 5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k22-osc-root *,
  .k22-osc-root *::before,
  .k22-osc-root *::after {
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
  const amberGlowId = `k22-osc-glow-${uid}`;

  const boundMin = Number.isFinite(min) ? Math.max(0, Math.min(45, Math.round(min))) : 5;
  const boundMax = Number.isFinite(max) ? Math.max(55, Math.min(100, Math.round(max))) : 95;

  const normalizeSplit = (raw: number): number => {
    if (Number.isNaN(raw)) return Math.max(boundMin, Math.min(boundMax, 50));
    if (raw === Infinity) return boundMax;
    if (raw === -Infinity) return boundMin;
    return Math.max(boundMin, Math.min(boundMax, Math.round(raw)));
  };

  const [split, setSplit] = useState<number>(() => normalizeSplit(initialPosition));
  const safeSplit = normalizeSplit(split);
  const draggingRef = useRef<boolean>(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const applySplit = (next: number) => {
    const normalized = normalizeSplit(next);
    setSplit(normalized);
    onChange?.(normalized);
  };

  const updateFromClientX = (clientX: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    applySplit(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (evt: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      evt.currentTarget.setPointerCapture(evt.pointerId);
    } catch {
      /* no-op when synthetic */
    }
    updateFromClientX(evt.clientX);
  };

  const handlePointerMove = (evt: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(evt.clientX);
  };

  const handlePointerRelease = (evt: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      evt.currentTarget.releasePointerCapture(evt.pointerId);
    } catch {
      /* no-op */
    }
  };

  const handleKeyDown = (evt: KeyboardEvent<HTMLButtonElement>) => {
    const resolver = KEY_DELTAS[evt.key];
    if (!resolver) return;
    evt.preventDefault();
    applySplit(resolver(safeSplit, evt.shiftKey ? 10 : 2, boundMin, boundMax));
  };

  const thdReadout = `${(0.005 + (safeSplit / 100) * 0.092).toFixed(3)}%`;
  const viewportStyle = { '--k22-osc-split': `${safeSplit}%` } as CSSProperties;

  return (
    <div className={`k22-osc-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>

      <div className="k22-osc-strip">
        <span className="k22-osc-heading">胆韵示波对比</span>
        <div className="k22-osc-telemetry">
          <span className="k22-osc-blend">胆韵 {safeSplit}%</span>
          <span className="k22-osc-thd">THD {thdReadout}</span>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="k22-osc-viewport"
        style={viewportStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerRelease}
        onPointerCancel={handlePointerRelease}
      >
        <div className="k22-osc-screen">
          <span className="k22-osc-badge k22-osc-badge-warm">300B CLASS-A · 偶次谐波</span>
          <span className="k22-osc-badge k22-osc-badge-dry">PCM DRY · 干冷量化</span>

          <div className="k22-osc-pane k22-osc-base" aria-hidden="true">
            <svg className="k22-osc-svg" viewBox="0 0 460 192" preserveAspectRatio="xMidYMid slice" fill="none">
              <path
                d="M0 48 H460 M0 96 H460 M0 144 H460 M92 16 V176 M184 16 V176 M276 16 V176 M368 16 V176"
                stroke="#93c5fd"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <path
                d="M0 96 H20 V70 H40 V50 H60 V50 H80 V70 H100 V96 H120 V122 H140 V142 H160 V142 H180 V122 H200 V96 H220 V70 H240 V50 H260 V50 H280 V70 H300 V96 H320 V122 H340 V142 H360 V142 H380 V122 H400 V96 H420 V70 H440 V50 H460"
                stroke="#93c5fd"
                strokeWidth="2"
              />
              <text x="230" y="176" textAnchor="middle" fill="#93c5fd" fontFamily="monospace" fontSize="10">
                PCM 44.1kHz DRY · ZERO HARMONIC BLOOM
              </text>
            </svg>
          </div>

          <div className="k22-osc-pane k22-osc-clip" aria-hidden="true">
            <svg className="k22-osc-svg" viewBox="0 0 460 192" preserveAspectRatio="xMidYMid slice" fill="none">
              <defs>
                <radialGradient id={amberGlowId} cx="42%" cy="50%" r="48%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect x="0" y="0" width="460" height="192" fill={`url(#${amberGlowId})`} />
              <circle cx="170" cy="96" r="68" stroke="#d4a853" strokeOpacity="0.22" strokeWidth="1" />
              <circle cx="170" cy="96" r="44" stroke="#f59e0b" strokeOpacity="0.26" strokeWidth="1" />
              <circle cx="170" cy="96" r="22" stroke="#efd08d" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="0" y1="96" x2="460" y2="96" stroke="#d4a853" strokeOpacity="0.28" strokeDasharray="4 4" />
              <path
                d="M0 96 C38 34, 76 34, 115 96 C154 158, 192 158, 230 96 C268 34, 306 34, 345 96 C384 158, 422 158, 460 96"
                stroke="#f59e0b"
                strokeWidth="3"
              />
              <path
                d="M0 96 C38 52, 76 52, 115 96 C154 140, 192 140, 230 96 C268 52, 306 52, 345 96 C384 140, 422 140, 460 96"
                stroke="#efd08d"
                strokeOpacity="0.6"
                strokeWidth="1.4"
              />
              <text x="230" y="176" textAnchor="middle" fill="#efd08d" fontFamily="monospace" fontSize="10">
                CLASS-A 300B · 温暖偶次谐波声场
              </text>
            </svg>
          </div>

          <div className="k22-osc-beam" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="k22-osc-puck"
          role="slider"
          aria-label="拖动或使用方向键调节甲类胆韵与数码干声对比比例"
          aria-valuemin={boundMin}
          aria-valuemax={boundMax}
          aria-valuenow={safeSplit}
          onKeyDown={handleKeyDown}
        >
          <span className="k22-osc-puck-core" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>

      <div className="k22-osc-deck" role="group" aria-label="快速试听预设档位">
        {AUDITION_PRESETS.map((preset) => {
          const snappedTarget = normalizeSplit(preset.value);
          const pressed = Math.abs(safeSplit - snappedTarget) <= 1;
          return (
            <button
              key={preset.value}
              type="button"
              className="k22-osc-preset"
              aria-pressed={pressed}
              onClick={() => applySplit(preset.value)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="k22-osc-hint">拖拽旋钮 · ←/→ (±2%) · Shift+方向键 (±10%) · Home/End</div>
    </div>
  );
}

export default CompareSlider;
