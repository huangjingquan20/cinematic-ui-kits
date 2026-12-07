import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface HoloWavelengthStep {
  nm: string;
  color: string;
  label: string;
}

export interface ActionButtonsProps {
  title?: string;
  badgeText?: string;
  wavelengths?: readonly HoloWavelengthStep[];
  defaultWavelengthIndex?: number;
  className?: string;
  onCalibrate?: (count: number, wavelength: HoloWavelengthStep, polarized: boolean) => void;
}

const DEFAULT_WAVES: readonly HoloWavelengthStep[] = [
  { nm: '450 nm', color: '#c084fc', label: '蓝紫衍射通道' },
  { nm: '532 nm', color: '#38f2e6', label: '绿光相干束' },
  { nm: '589 nm', color: '#f6cf57', label: '钠 D 线色散' },
  { nm: '638 nm', color: '#f26bb8', label: '红光全息载波' }
];

const FALLBACK_WAVE: HoloWavelengthStep = { nm: '532 nm', color: '#38f2e6', label: '绿光相干束' };

const STYLES = `
.k05-ray-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 18px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(155deg, rgba(192, 132, 252, 0.1) 0%, rgba(11, 9, 24, 0.45) 55%, rgba(56, 242, 230, 0.08) 100%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 18px 40px -16px rgba(5, 3, 18, 0.88), inset 0 1px 0 rgba(243, 238, 255, 0.18);
  overflow: hidden;
  overflow: clip;
}
.k05-ray-root, .k05-ray-root *, .k05-ray-root *::before, .k05-ray-root *::after { box-sizing: border-box; }
.k05-ray-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.k05-ray-title { font-size: 13px; font-weight: 600; letter-spacing: 0.02em; color: var(--k05-text, #f3eeff); }
.k05-ray-chip {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid rgba(192, 132, 252, 0.34);
  color: var(--k05-muted, #b4a9d6);
}
.k05-ray-deck { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.k05-ray-primary {
  position: relative;
  appearance: none;
  border: 0;
  padding: 1.5px;
  border-radius: 13px;
  background: linear-gradient(120deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6), var(--k05-prism-gold, #f6cf57), var(--k05-prism-rose, #f26bb8));
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 10px 24px -10px rgba(192, 132, 252, 0.65);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease;
}
.k05-ray-primary:hover { transform: translateY(-1px); box-shadow: 0 14px 30px -10px rgba(56, 242, 230, 0.55); }
.k05-ray-primary:active { transform: translateY(1px) scale(0.985); }
.k05-ray-primary-in {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 11.5px;
  background:
    radial-gradient(90px circle at var(--k05-gx, 50%) var(--k05-gy, 50%), rgba(243, 238, 255, 0.28), transparent 68%),
    linear-gradient(180deg, #251c4d 0%, #171132 100%);
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
}
.k05-ray-primary-in::after {
  content: "";
  position: absolute;
  inset: -30% -50%;
  background: linear-gradient(110deg, transparent 36%, rgba(243, 238, 255, 0.28) 50%, transparent 64%);
  transform: translateX(-80%);
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}
.k05-ray-primary:hover .k05-ray-primary-in::after { transform: translateX(70%); }
.k05-ray-ghost {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid rgba(192, 132, 252, 0.42);
  background: rgba(29, 23, 58, 0.84);
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.16);
  transition: border-color 180ms ease, background-color 180ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k05-ray-ghost:hover { border-color: var(--k05-accent-alt, #38f2e6); background: #241c4a; }
.k05-ray-ghost:active { transform: scale(0.97); }
.k05-ray-count {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(56, 242, 230, 0.16);
  color: var(--k05-accent-alt, #38f2e6);
}
.k05-ray-polar {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 13px;
  border-radius: 999px;
  border: 1px solid var(--k05-border, #2c2452);
  background: var(--k05-bg, #0b0918);
  color: var(--k05-muted, #b4a9d6);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 180ms ease, color 180ms ease, background-color 180ms ease;
}
.k05-ray-polar[aria-pressed="true"] {
  border-color: var(--k05-prism-rose, #f26bb8);
  background: rgba(242, 107, 184, 0.16);
  color: var(--k05-text, #f3eeff);
}
.k05-ray-diamond {
  width: 9px;
  height: 9px;
  display: inline-block;
  transform: rotate(45deg);
  border: 1.5px solid currentColor;
  background: transparent;
  transition: background-color 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k05-ray-polar[aria-pressed="true"] .k05-ray-diamond {
  background: var(--k05-prism-rose, #f26bb8);
  border-color: var(--k05-prism-rose, #f26bb8);
  transform: rotate(135deg);
}
.k05-ray-stepper {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
}
.k05-ray-step {
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 0;
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k05-ray-step:hover { background: #2b2255; }
.k05-ray-wave {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--k05-text, #f3eeff);
  min-width: 78px;
  justify-content: center;
}
.k05-ray-swatch {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--k05-wave-color, #38f2e6);
  box-shadow: 0 0 10px var(--k05-wave-color, #38f2e6);
}
.k05-ray-echo {
  margin-top: 14px;
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k05-muted, #b4a9d6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-ray-primary:focus-visible, .k05-ray-ghost:focus-visible, .k05-ray-polar:focus-visible, .k05-ray-step:focus-visible {
  outline: 2px solid var(--k05-accent-alt, #38f2e6);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k05-ray-root, .k05-ray-root *, .k05-ray-root *::before, .k05-ray-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function ActionButtons({
  title = 'LYRA-H5 激光色散控制台',
  badgeText = 'OPTICAL BENCH',
  wavelengths = DEFAULT_WAVES,
  defaultWavelengthIndex = 1,
  className = '',
  onCalibrate
}: ActionButtonsProps) {
  const safeWaves = wavelengths.length > 0 ? wavelengths : DEFAULT_WAVES;
  const clamped = Math.max(0, Math.min(defaultWavelengthIndex, safeWaves.length - 1));
  const initialWave = safeWaves[clamped] ?? FALLBACK_WAVE;

  const [waveIdx, setWaveIdx] = useState<number>(clamped);
  const [samples, setSamples] = useState<number>(3);
  const [calCount, setCalCount] = useState<number>(0);
  const [locked, setLocked] = useState<boolean>(false);
  const [glint, setGlint] = useState<{ x: string; y: string }>({ x: '50%', y: '50%' });
  const [echo, setEcho] = useState<string>(
    () => `READY · ${initialWave.nm.replace(/\s+/g, '')} ${initialWave.label}就绪 · 偏振自由模式`
  );

  const safeIdx = Math.max(0, Math.min(waveIdx, safeWaves.length - 1));
  const currentWave = safeWaves[safeIdx] ?? FALLBACK_WAVE;

  const handlePrimaryMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = `${Math.round(((e.clientX - rect.left) / rect.width) * 100)}%`;
    const y = `${Math.round(((e.clientY - rect.top) / rect.height) * 100)}%`;
    setGlint({ x, y });
  };

  const stepWave = (delta: number) => {
    const nextIdx = (safeIdx + delta + safeWaves.length) % safeWaves.length;
    const nextWave = safeWaves[nextIdx] ?? FALLBACK_WAVE;
    setWaveIdx(nextIdx);
    setEcho(`WAVELENGTH · 切换至 ${nextWave.nm} (${nextWave.label})`);
  };

  const rootStyle = {
    '--k05-gx': glint.x,
    '--k05-gy': glint.y,
    '--k05-wave-color': currentWave.color
  } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-ray-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="全息色散交互按钮组">
        <div className="k05-ray-head">
          <span className="k05-ray-title">{title}</span>
          <span className="k05-ray-chip">{badgeText}</span>
        </div>

        <div className="k05-ray-deck">
          <button
            type="button"
            className="k05-ray-primary"
            onPointerMove={handlePrimaryMove}
            onPointerLeave={() => setGlint({ x: '50%', y: '50%' })}
            onClick={() => {
              const nextCal = calCount + 1;
              setCalCount(nextCal);
              setEcho(`CALIBRATED #${nextCal} · ${currentWave.nm} 波前残差 0.03λ · ${locked ? '偏振锁定' : '自由偏振'}`);
              onCalibrate?.(nextCal, currentWave, locked);
            }}
          >
            <span className="k05-ray-primary-in">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <polygon points="8,1.5 14.5,13 1.5,13" stroke="#38f2e6" strokeWidth="1.3" />
                <circle cx="8" cy="9.2" r="1.8" fill="#f6cf57" />
              </svg>
              <span>{calCount > 0 ? `全息已校准 #${calCount}` : '启动全息校准'}</span>
            </span>
          </button>

          <button
            type="button"
            className="k05-ray-ghost"
            onClick={() => {
              const nextSamples = samples + 1;
              setSamples(nextSamples);
              setEcho(`SAMPLE #${nextSamples} · 已采集 ${currentWave.nm} 色散干涉图谱`);
            }}
          >
            <span>分光采样</span>
            <span className="k05-ray-count">{samples < 10 ? `0${samples}` : String(samples)}</span>
          </button>

          <button
            type="button"
            className="k05-ray-polar"
            aria-pressed={locked}
            onClick={() => {
              const nextLocked = !locked;
              setLocked(nextLocked);
              setEcho(nextLocked ? 'POLARIZATION · 四分之一波片偏振已锁止 (90°)' : 'POLARIZATION · 已解除偏振锁止');
            }}
          >
            <span className="k05-ray-diamond" aria-hidden="true" />
            <span>偏振锁止</span>
          </button>

          <div className="k05-ray-stepper" role="group" aria-label="激光波长调节">
            <button type="button" className="k05-ray-step" aria-label="降低波长" onClick={() => stepWave(-1)}>
              −
            </button>
            <span className="k05-ray-wave">
              <span className="k05-ray-swatch" aria-hidden="true" />
              <span>{currentWave.nm}</span>
            </span>
            <button type="button" className="k05-ray-step" aria-label="提高波长" onClick={() => stepWave(1)}>
              +
            </button>
          </div>
        </div>

        <div className="k05-ray-echo" aria-live="polite">
          {echo}
        </div>
      </section>
    </>
  );
}

export default ActionButtons;
