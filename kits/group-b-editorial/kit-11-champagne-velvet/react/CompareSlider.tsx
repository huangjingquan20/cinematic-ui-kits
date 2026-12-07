import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  kicker?: string;
  leftLabel?: string;
  rightLabel?: string;
  defaultPosition?: number;
  presets?: number[];
  onPositionChange?: (position: number) => void;
}

const DEFAULT_PRESETS = [20, 50, 80];

const STYLES = `
.k11-cmp-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 20px 44px rgba(9, 4, 8, 0.5), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-cmp-root *, .k11-cmp-root *::before, .k11-cmp-root *::after {
  box-sizing: border-box;
}
.k11-cmp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.k11-cmp-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-cmp-readout {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
  font-variant-numeric: tabular-nums;
}
.k11-cmp-stage {
  position: relative;
  width: 100%;
  height: 176px;
  border-radius: 12px;
  border: 1px solid rgba(231, 207, 164, 0.34);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  background-color: var(--k11-surface, #261c22);
  cursor: ew-resize;
}
.k11-cmp-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.k11-cmp-layer svg {
  width: 100%;
  height: 100%;
  display: block;
}
.k11-cmp-before {
  clip-path: inset(0 calc(100% - var(--k11-cmp-pos, 50%)) 0 0);
}
.k11-cmp-tag {
  position: absolute;
  top: 10px;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 10px;
  letter-spacing: 0.08em;
  background-color: rgba(25, 18, 22, 0.84);
  border: 1px solid rgba(231, 207, 164, 0.42);
  color: var(--k11-accent-bright, #f6e7c8);
  pointer-events: none;
}
.k11-cmp-tag-left { left: 10px; }
.k11-cmp-tag-right { right: 10px; }
.k11-cmp-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k11-cmp-pos, 50%);
  width: 2px;
  background-color: var(--k11-accent, #e7cfa4);
  box-shadow: 0 0 12px rgba(231, 207, 164, 0.48);
  transform: translateX(-1px);
  pointer-events: none;
}
.k11-cmp-handle {
  appearance: none;
  position: absolute;
  top: 50%;
  left: var(--k11-cmp-pos, 50%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid var(--k11-accent-bright, #f6e7c8);
  background: radial-gradient(circle at 35% 30%, #f6e7c8 0%, #e7cfa4 56%, #b49363 100%);
  color: #191216;
  box-shadow: 0 6px 18px rgba(9, 4, 8, 0.65);
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: ew-resize;
  padding: 0;
  transition: transform 0.2s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)), box-shadow 0.2s ease;
}
.k11-cmp-handle:hover { transform: translate(-50%, -50%) scale(1.07); }
.k11-cmp-handle:active { transform: translate(-50%, -50%) scale(0.96); }
.k11-cmp-handle:focus-visible, .k11-cmp-preset:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-cmp-presets {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  flex-wrap: wrap;
}
.k11-cmp-preset-group {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.k11-cmp-preset {
  appearance: none;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--k11-border, #45333d);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-muted, #c2adb4);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.24s ease, background-color 0.24s ease, color 0.24s ease, transform 0.2s ease;
}
.k11-cmp-preset:hover {
  border-color: rgba(231, 207, 164, 0.56);
  color: var(--k11-text, #f8f1e9);
}
.k11-cmp-preset:active { transform: scale(0.96); }
.k11-cmp-preset[aria-pressed='true'] {
  background-color: var(--k11-accent, #e7cfa4);
  border-color: var(--k11-accent-bright, #f6e7c8);
  color: #191216;
  font-weight: 600;
}
.k11-cmp-hint {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
}
@media (max-width: 440px) {
  .k11-cmp-root { padding: 12px; }
  .k11-cmp-stage { height: 158px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-cmp-root *, .k11-cmp-root *::before, .k11-cmp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampPos(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 50;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function CompareSlider({
  kicker = 'COFFRET CRAFT · 裱匣前后对比',
  leftLabel = '榉木初坯',
  rightLabel = '香槟丝绒成品',
  defaultPosition = 50,
  presets,
  onPositionChange,
}: CompareSliderProps = {}) {
  const safePresets =
    presets && presets.length > 0
      ? Array.from(new Set(presets.filter((p) => Number.isFinite(p)).map((p) => clampPos(p))))
      : DEFAULT_PRESETS;
  const finalPresets = safePresets.length > 0 ? safePresets : DEFAULT_PRESETS;

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [pos, setPos] = useState(() => clampPos(defaultPosition));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const applyPos = useCallback(
    (nextRaw: number) => {
      const clamped = clampPos(nextRaw);
      setPos(clamped);
      onPositionChange?.(clamped);
    },
    [onPositionChange],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (stageRef.current && pointerIdRef.current !== null) {
      try {
        stageRef.current.releasePointerCapture(pointerIdRef.current);
      } catch {
        /* synthetic pointer fallback */
      }
    }
    pointerIdRef.current = null;
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      endDrag();
    };
  }, [endDrag]);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    applyPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.button !== 0) return;
    endDrag();
    draggingRef.current = true;
    pointerIdRef.current = ev.pointerId;
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* synthetic pointer fallback */
    }
    const onWinEnd = (winEv: globalThis.PointerEvent) => {
      if (pointerIdRef.current !== null && winEv.pointerId !== pointerIdRef.current) return;
      endDrag();
    };
    window.addEventListener('pointerup', onWinEnd);
    window.addEventListener('pointercancel', onWinEnd);
    cleanupRef.current = () => {
      window.removeEventListener('pointerup', onWinEnd);
      window.removeEventListener('pointercancel', onWinEnd);
    };
    updateFromClientX(ev.clientX);
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (pointerIdRef.current !== null && ev.pointerId !== pointerIdRef.current) return;
    if (ev.pointerType === 'mouse' && ev.buttons === 0) {
      endDrag();
      return;
    }
    updateFromClientX(ev.clientX);
  };

  const handlePointerEnd = (ev: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null && ev.pointerId !== pointerIdRef.current) return;
    endDrag();
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    const step = ev.shiftKey ? 10 : 2;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      applyPos(pos - step);
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      applyPos(pos + step);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      applyPos(0);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      applyPos(100);
    }
  };

  const rootStyle = { '--k11-cmp-pos': `${pos}%` } as CSSProperties;
  const velvetId = `k11-velvet-${uid}`;
  const ribbonId = `k11-ribbon-${uid}`;
  const woodId = `k11-wood-${uid}`;

  return (
    <section className="k11-cmp-root" style={rootStyle} aria-label="礼盒工艺前后对比">
      <style>{STYLES}</style>
      <div className="k11-cmp-head">
        <span className="k11-cmp-kicker">{kicker}</span>
        <span className="k11-cmp-readout" aria-live="polite">
          {leftLabel} {pos}% · {rightLabel} {100 - pos}%
        </span>
      </div>

      <div
        className="k11-cmp-stage"
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div className="k11-cmp-layer k11-cmp-after" aria-hidden="true">
          <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <radialGradient id={velvetId} cx="50%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#3a2832" />
                <stop offset="100%" stopColor="#181015" />
              </radialGradient>
              <linearGradient id={ribbonId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6e7c8" />
                <stop offset="55%" stopColor="#e7cfa4" />
                <stop offset="100%" stopColor="#ad8c5b" />
              </linearGradient>
            </defs>
            <rect width="420" height="180" fill={`url(#${velvetId})`} />
            <rect x="66" y="24" width="288" height="132" rx="18" fill="#261c22" stroke="#e7cfa4" strokeOpacity="0.58" strokeWidth="1.4" />
            <rect x="76" y="34" width="268" height="112" rx="12" fill="none" stroke="#e7cfa4" strokeOpacity="0.34" strokeDasharray="4 4" />
            <rect x="196" y="24" width="28" height="132" fill={`url(#${ribbonId})`} fillOpacity="0.92" />
            <rect x="66" y="79" width="288" height="22" fill={`url(#${ribbonId})`} fillOpacity="0.88" />
            <ellipse cx="210" cy="90" rx="22" ry="18" fill="#191216" stroke="#f6e7c8" strokeWidth="1.5" />
            <circle cx="210" cy="90" r="10" fill={`url(#${ribbonId})`} />
            <text x="210" y="94" textAnchor="middle" fill="#191216" fontSize="9" fontFamily="Georgia, serif" fontWeight="700">S</text>
          </svg>
        </div>

        <div className="k11-cmp-layer k11-cmp-before" aria-hidden="true">
          <svg viewBox="0 0 420 180" preserveAspectRatio="xMidYMid slice" fill="none">
            <defs>
              <linearGradient id={woodId} x1="0" y1="0" x2="420" y2="180" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4e3d35" />
                <stop offset="100%" stopColor="#2c221f" />
              </linearGradient>
            </defs>
            <rect width="420" height="180" fill={`url(#${woodId})`} />
            <rect x="66" y="24" width="288" height="132" rx="18" fill="#3a2d27" stroke="#c9b49a" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="6 4" />
            <rect x="76" y="34" width="268" height="112" rx="12" fill="none" stroke="#c9b49a" strokeOpacity="0.32" strokeDasharray="2 4" />
            <line x1="210" y1="16" x2="210" y2="164" stroke="#e7cfa4" strokeOpacity="0.4" strokeDasharray="3 3" />
            <line x1="52" y1="90" x2="368" y2="90" stroke="#e7cfa4" strokeOpacity="0.4" strokeDasharray="3 3" />
            <rect x="180" y="56" width="60" height="68" rx="14" fill="none" stroke="#f6e7c8" strokeOpacity="0.6" strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx="210" cy="90" r="18" fill="none" stroke="#c9b49a" strokeOpacity="0.7" strokeWidth="1" />
          </svg>
        </div>

        <span className="k11-cmp-tag k11-cmp-tag-left">{leftLabel}</span>
        <span className="k11-cmp-tag k11-cmp-tag-right">{rightLabel}</span>

        <div className="k11-cmp-divider" aria-hidden="true" />
        <button
          type="button"
          className="k11-cmp-handle"
          role="slider"
          tabIndex={0}
          aria-label={`拖动对比${leftLabel}与${rightLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pos}
          aria-valuetext={`${leftLabel} ${pos}%，${rightLabel} ${100 - pos}%`}
          onKeyDown={handleKeyDown}
        >
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M7 6L3.5 10L7 14M13 6L16.5 10L13 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="k11-cmp-presets">
        <div className="k11-cmp-preset-group" role="group" aria-label="快捷对比比例">
          {finalPresets.map((pct) => (
            <button
              key={pct}
              type="button"
              className="k11-cmp-preset"
              aria-pressed={pos === pct}
              onClick={() => applyPos(pct)}
            >
              {pct}%
            </button>
          ))}
        </div>
        <span className="k11-cmp-hint">拖拽火漆圆钮或方向键微调</span>
      </div>
    </section>
  );
}

export default CompareSlider;
