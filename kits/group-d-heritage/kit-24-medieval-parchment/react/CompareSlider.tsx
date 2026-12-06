import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  readonly title?: string;
  readonly beforeLabel?: string;
  readonly afterLabel?: string;
  readonly defaultPosition?: number;
  readonly min?: number;
  readonly max?: number;
  readonly className?: string;
  readonly onChange?: (position: number) => void;
}

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const STYLES = `
.k24-restore-root,
.k24-restore-root *,
.k24-restore-root *::before,
.k24-restore-root *::after {
  box-sizing: border-box;
}
.k24-restore-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px 14px 14px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-restore-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k24-restore-title {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-restore-pct {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  padding: 2px 8px;
  border-radius: 3px;
  white-space: nowrap;
}
.k24-restore-gutter {
  padding: 4px 19px;
}
.k24-restore-stage {
  position: relative;
  width: 100%;
  height: 186px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: ew-resize;
}
.k24-restore-frame {
  position: absolute;
  inset: 0;
  border-radius: 4px;
  overflow: hidden;
  border: 1.5px solid var(--k24-border, #ccb98e);
  box-shadow: inset 0 2px 6px rgba(35, 26, 18, 0.15);
}
.k24-restore-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k24-restore-after {
  background:
    radial-gradient(circle at 72% 28%, rgba(196, 154, 56, 0.25), transparent 55%),
    linear-gradient(150deg, #faf2df 0%, #ead8b2 100%);
}
.k24-restore-before {
  background:
    repeating-linear-gradient(0deg, rgba(87, 70, 54, 0.05) 0 1px, transparent 1px 16px),
    linear-gradient(150deg, #dcd2bc 0%, #c6b89a 100%);
  clip-path: inset(0 calc((100 - var(--k24-pos, 50)) * 1%) 0 0);
}
.k24-restore-tag {
  position: absolute;
  top: 9px;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 3px;
  pointer-events: none;
}
.k24-restore-tag-l {
  left: 9px;
  background-color: rgba(35, 26, 18, 0.8);
  color: #ffffff;
}
.k24-restore-tag-r {
  right: 9px;
  background-color: var(--k24-lapis, #243b6b);
  color: #ffffff;
}
.k24-restore-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--k24-pos, 50) * 1%);
  width: 2px;
  transform: translateX(-50%);
  background-color: var(--k24-accent, #8f251b);
  pointer-events: none;
}
.k24-restore-wax {
  position: absolute;
  top: 50%;
  left: calc(var(--k24-pos, 50) * 1%);
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid var(--k24-gold-leaf, #c49a38);
  background-color: var(--k24-accent, #8f251b);
  color: #ffffff;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 12px rgba(35, 26, 18, 0.38);
  cursor: ew-resize;
  z-index: 4;
}
.k24-restore-wax:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-restore-foot {
  margin-top: 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k24-muted, #574636);
}
.k24-restore-jumps {
  display: flex;
  gap: 5px;
}
.k24-restore-jump {
  appearance: none;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-accent, #8f251b);
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 3px;
  cursor: pointer;
}
.k24-restore-jump:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k24-restore-root {
    padding: 12px 10px;
  }
  .k24-restore-stage {
    height: 162px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-restore-root,
  .k24-restore-root *,
  .k24-restore-root *::before,
  .k24-restore-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function sanitizeRange(minVal: number, maxVal: number): { low: number; high: number } {
  const a = Number.isFinite(minVal) ? Math.max(0, Math.min(100, minVal)) : 0;
  const b = Number.isFinite(maxVal) ? Math.max(0, Math.min(100, maxVal)) : 100;
  return a <= b ? { low: a, high: b } : { low: b, high: a };
}

function clampPos(v: number, low: number, high: number): number {
  const base = Number.isFinite(v) ? v : 50;
  return Math.max(low, Math.min(high, Math.round(base)));
}

export function CompareSlider({
  title = '褪色残卷 / 泥金修复对比',
  beforeLabel = '氧化褪色残卷',
  afterLabel = '馆藏泥金修复',
  defaultPosition = 50,
  min = 0,
  max = 100,
  className = '',
  onChange,
}: CompareSliderProps = {}) {
  const { low, high } = sanitizeRange(min, max);
  const [pos, setPos] = useState<number>(() => clampPos(defaultPosition, low, high));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const pointerIdRef = useRef<number | null>(null);

  const bounded = clampPos(pos, low, high);

  const commitPos = useCallback(
    (next: number) => {
      const clamped = clampPos(next, low, high);
      setPos(clamped);
      if (onChange) onChange(clamped);
    },
    [high, low, onChange],
  );

  const stopDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const stage = stageRef.current;
    if (stage && pointerIdRef.current !== null) {
      try {
        stage.releasePointerCapture(pointerIdRef.current);
      } catch {
        // Ignore synthetic release mismatch
      }
    }
    pointerIdRef.current = null;
    window.removeEventListener('pointerup', stopDrag);
    window.removeEventListener('pointercancel', stopDrag);
  }, []);

  useEffect(() => {
    return () => {
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [stopDrag]);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback relies on window pointerup
    }
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    updateFromClientX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      commitPos(bounded - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitPos(bounded + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(low);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(high);
    }
  };

  const rootStyle: CssVars = { '--k24-pos': bounded };

  return (
    <div
      className={`k24-codex-root k24-restore-root${className ? ` ${className}` : ''}`}
      style={rootStyle}
    >
      <style>{STYLES}</style>
      <div className="k24-restore-head">
        <span className="k24-restore-title">{title}</span>
        <span className="k24-restore-pct">修复显影 {bounded}%</span>
      </div>

      <div className="k24-restore-gutter">
        <div
          className="k24-restore-stage"
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
        >
          <div className="k24-restore-frame">
            <div className="k24-restore-layer k24-restore-after" aria-hidden="true">
              <svg width="260" height="148" viewBox="0 0 260 148" fill="none">
                <rect x="20" y="14" width="220" height="120" rx="3" fill="#f8f0dc" stroke="#c49a38" strokeWidth="2" />
                <rect x="27" y="21" width="206" height="106" fill="none" stroke="#8f251b" strokeWidth="1" strokeDasharray="4 3" />
                <rect x="38" y="34" width="52" height="56" rx="2" fill="#243b6b" stroke="#c49a38" strokeWidth="2.2" />
                <path d="M48 79L64 44l16 35M54 67h20" stroke="#c49a38" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M104 42h112M104 56h104M104 70h110M104 84h94M38 106h178" stroke="#231a12" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M104 42h38" stroke="#8f251b" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <span className="k24-restore-tag k24-restore-tag-r">{afterLabel}</span>
            </div>

            <div className="k24-restore-layer k24-restore-before" aria-hidden="true">
              <svg width="260" height="148" viewBox="0 0 260 148" fill="none">
                <rect x="20" y="14" width="220" height="120" rx="3" fill="#d3c7ad" stroke="#8c7d63" strokeWidth="1.5" />
                <rect x="38" y="34" width="52" height="56" rx="2" fill="#a89c84" stroke="#7d6f58" strokeWidth="1.4" strokeDasharray="5 3" />
                <path d="M48 79L64 44l16 35" stroke="#6f624e" strokeOpacity="0.6" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M104 42h96M104 56h82M104 70h90M104 84h64M38 106h138" stroke="#5e5242" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
                <circle cx="192" cy="96" r="18" fill="#8b7653" fillOpacity="0.24" />
              </svg>
              <span className="k24-restore-tag k24-restore-tag-l">{beforeLabel}</span>
            </div>

            <div className="k24-restore-line" aria-hidden="true" />
          </div>

          <div
            ref={handleRef}
            className="k24-restore-wax"
            role="slider"
            tabIndex={0}
            aria-label="褪色残卷与泥金修复对比位置"
            aria-valuemin={low}
            aria-valuemax={high}
            aria-valuenow={bounded}
            onKeyDown={handleKeyDown}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="k24-restore-foot">
        <span>拖动火漆印章或使用 ← / → 键微调</span>
        <div className="k24-restore-jumps">
          <button type="button" className="k24-restore-jump" onClick={() => commitPos(15)}>
            残卷
          </button>
          <button type="button" className="k24-restore-jump" onClick={() => commitPos(50)}>
            对开
          </button>
          <button type="button" className="k24-restore-jump" onClick={() => commitPos(85)}>
            泥金
          </button>
        </div>
      </div>
    </div>
  );
}

export default CompareSlider;
