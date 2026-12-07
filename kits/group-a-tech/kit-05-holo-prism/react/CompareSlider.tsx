import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  title?: string;
  beforeLabel?: string;
  afterLabel?: string;
  defaultPosition?: number;
  presets?: readonly number[];
  className?: string;
  onPositionChange?: (position: number) => void;
}

const DEFAULT_PRESETS: readonly number[] = [20, 50, 80];

const STYLES = `
.k05-ref-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(160deg, rgba(192, 132, 252, 0.1), var(--k05-bg, #0b0918) 70%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 20px 44px -18px rgba(4, 2, 14, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k05-ref-root, .k05-ref-root *, .k05-ref-root *::before, .k05-ref-root *::after { box-sizing: border-box; }
.k05-ref-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k05-ref-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-ref-presets { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
.k05-ref-preset {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-muted, #b4a9d6);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 999px;
  cursor: pointer;
}
.k05-ref-preset:hover, .k05-ref-preset[aria-pressed="true"] { border-color: var(--k05-accent-alt, #38f2e6); color: var(--k05-accent-alt, #38f2e6); }
.k05-ref-stage {
  position: relative;
  width: 100%;
  height: 176px;
  border-radius: 14px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k05-ref-layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.k05-ref-after { clip-path: inset(0 0 0 var(--k05-pos, 50%)); }
.k05-ref-svg { display: block; width: 100%; height: 100%; }
.k05-ref-tag {
  position: absolute;
  top: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  pointer-events: none;
  z-index: 3;
}
.k05-ref-tag-l { left: 10px; background: rgba(11, 9, 24, 0.82); border: 1px solid rgba(180, 169, 214, 0.35); color: var(--k05-muted, #b4a9d6); }
.k05-ref-tag-r { right: 10px; background: rgba(21, 17, 42, 0.88); border: 1px solid rgba(56, 242, 230, 0.5); color: var(--k05-accent-alt, #38f2e6); }
.k05-ref-blade {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--k05-pos, 50%);
  width: 2px;
  margin-left: -1px;
  background: linear-gradient(180deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6), var(--k05-prism-gold, #f6cf57), var(--k05-prism-rose, #f26bb8));
  box-shadow: 0 0 12px rgba(56, 242, 230, 0.65);
  z-index: 4;
  pointer-events: none;
}
.k05-ref-handle {
  position: absolute;
  top: 50%;
  left: var(--k05-pos, 50%);
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: ew-resize;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k05-ref-diamond {
  width: 24px;
  height: 24px;
  transform: rotate(45deg);
  border-radius: 5px;
  background: linear-gradient(135deg, #271e50, #120d26);
  border: 1.5px solid var(--k05-accent-alt, #38f2e6);
  box-shadow: 0 0 16px rgba(192, 132, 252, 0.65), inset 0 1px 0 rgba(243, 238, 255, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}
.k05-ref-arrows { transform: rotate(-45deg); font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 10px; font-weight: 800; color: var(--k05-text, #f3eeff); line-height: 1; }
.k05-ref-handle:focus-visible, .k05-ref-preset:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; }
.k05-ref-foot { margin-top: 9px; display: flex; align-items: center; justify-content: space-between; font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 11px; color: var(--k05-muted, #b4a9d6); }
.k05-ref-val { color: var(--k05-text, #f3eeff); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .k05-ref-root, .k05-ref-root *, .k05-ref-root *::before, .k05-ref-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function CompareSlider({
  title = '光具座色散分光对比',
  beforeLabel = 'RAW BEAM · 未校正',
  afterLabel = 'PRISM 4K · 全息分光',
  defaultPosition = 50,
  presets = DEFAULT_PRESETS,
  className = '',
  onPositionChange
}: CompareSliderProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `k05-ref-g-${uid}`;
  const [pos, setPos] = useState<number>(() => Math.max(0, Math.min(100, Math.round(defaultPosition))));
  const draggingRef = useRef<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLButtonElement | null>(null);

  const commitPos = (raw: number) => {
    const next = Math.max(0, Math.min(100, Math.round(raw)));
    setPos(next);
    onPositionChange?.(next);
  };

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    updateFromClientX(e.clientX);
    handleRef.current?.focus({ preventScroll: true });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const stopDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitPos(pos - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitPos(pos + step);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      commitPos(pos - 15);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      commitPos(pos + 15);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(100);
    }
  };

  const rootStyle = { '--k05-pos': `${pos}%` } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-ref-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="白光与棱镜色散对比滑块">
        <div className="k05-ref-head">
          <h3 className="k05-ref-title">{title}</h3>
          <div className="k05-ref-presets" role="group" aria-label="光阑预设位置">
            {presets.map((val) => (
              <button
                key={val}
                type="button"
                className="k05-ref-preset"
                aria-pressed={pos === val}
                onClick={() => commitPos(val)}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        <div
          ref={stageRef}
          className="k05-ref-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
        >
          <div className="k05-ref-layer">
            <svg className="k05-ref-svg" viewBox="0 0 460 176" preserveAspectRatio="none" aria-hidden="true">
              <rect width="460" height="176" fill="#0d0b1a" />
              <g stroke="#2c2452" strokeWidth="0.7" opacity="0.6">
                <line x1="0" y1="44" x2="460" y2="44" />
                <line x1="0" y1="88" x2="460" y2="88" />
                <line x1="0" y1="132" x2="460" y2="132" />
                <line x1="115" y1="0" x2="115" y2="176" />
                <line x1="230" y1="0" x2="230" y2="176" />
                <line x1="345" y1="0" x2="345" y2="176" />
              </g>
              <circle cx="230" cy="88" r="54" stroke="#857ba3" strokeOpacity="0.32" strokeWidth="14" fill="none" />
              <circle cx="230" cy="88" r="30" stroke="#b4a9d6" strokeOpacity="0.45" strokeWidth="4" fill="none" />
              <line x1="24" y1="88" x2="436" y2="88" stroke="#b4a9d6" strokeOpacity="0.55" strokeWidth="6" />
              <polygon points="230,36 276,122 184,122" fill="rgba(180,169,214,0.08)" stroke="#9e94be" strokeWidth="1.2" />
            </svg>
          </div>

          <div className="k05-ref-layer k05-ref-after">
            <svg className="k05-ref-svg" viewBox="0 0 460 176" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="35%" stopColor="#38f2e6" />
                  <stop offset="70%" stopColor="#f6cf57" />
                  <stop offset="100%" stopColor="#f26bb8" />
                </linearGradient>
              </defs>
              <rect width="460" height="176" fill="#120d28" />
              <circle cx="230" cy="88" r="64" stroke="#c084fc" strokeOpacity="0.42" strokeWidth="2" fill="none" />
              <circle cx="230" cy="88" r="48" stroke="#38f2e6" strokeOpacity="0.6" strokeWidth="2.2" fill="none" />
              <circle cx="230" cy="88" r="32" stroke="#f6cf57" strokeOpacity="0.7" strokeWidth="1.8" fill="none" />
              <line x1="24" y1="88" x2="188" y2="88" stroke="#f3eeff" strokeWidth="2.6" />
              <line x1="264" y1="68" x2="438" y2="28" stroke="#c084fc" strokeWidth="3" />
              <line x1="268" y1="80" x2="438" y2="66" stroke="#38f2e6" strokeWidth="3" />
              <line x1="268" y1="92" x2="438" y2="108" stroke="#f6cf57" strokeWidth="3" />
              <line x1="264" y1="104" x2="438" y2="148" stroke="#f26bb8" strokeWidth="3" />
              <polygon points="230,36 276,122 184,122" fill="rgba(192,132,252,0.18)" stroke={`url(#${gradId})`} strokeWidth="1.8" />
            </svg>
          </div>

          <span className="k05-ref-tag k05-ref-tag-l">{beforeLabel}</span>
          <span className="k05-ref-tag k05-ref-tag-r">{afterLabel}</span>
          <div className="k05-ref-blade" aria-hidden="true" />
          <button
            ref={handleRef}
            type="button"
            className="k05-ref-handle"
            role="slider"
            tabIndex={0}
            aria-label="棱镜色散对比滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pos}
            aria-valuetext={`${pos}%`}
            onKeyDown={onKeyDown}
          >
            <span className="k05-ref-diamond" aria-hidden="true">
              <span className="k05-ref-arrows">↔</span>
            </span>
          </button>
        </div>

        <div className="k05-ref-foot">
          <span>拖动光阑或按左右方向键微调</span>
          <span className="k05-ref-val">SLIT {pos}%</span>
        </div>
      </section>
    </>
  );
}

export default CompareSlider;
