import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface KilnFiringStage {
  readonly label: string;
  readonly code: string;
  readonly note: string;
}

export interface ActionButtonsProps {
  readonly primaryLabel?: string;
  readonly chimeLabel?: string;
  readonly stages?: readonly KilnFiringStage[];
  readonly className?: string;
  readonly onReserve?: (count: number) => void;
}

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const DEFAULT_STAGES: readonly KilnFiringStage[] = [
  { label: '素烧 · 920°C', code: 'STAGE 1/3', note: '已切换至 920°C 素烧定型段，保留胎土透气毛孔' },
  { label: '釉烧 · 1180°C', code: 'STAGE 2/3', note: '已切换至 1180°C 松灰釉熔段，胎表泛暖砂光泽' },
  { label: '柴烧 · 1260°C', code: 'STAGE 3/3', note: '已切换至 1260°C 高温柴烧段，自然落灰成玻化斑' },
];

const STYLES = `
.k23-claybtn-root,
.k23-claybtn-root *,
.k23-claybtn-root *::before,
.k23-claybtn-root *::after {
  box-sizing: border-box;
}
.k23-claybtn-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 18px 16px 16px;
  border-radius: 20px 13px 22px 15px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.08) 1px, transparent 1px),
    linear-gradient(160deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-claybtn-kicker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--k23-muted, #5e4e44);
}
.k23-claybtn-stamp {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  color: var(--k23-accent-deep, #964628);
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  padding: 2px 8px;
  border-radius: 999px;
}
.k23-claybtn-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k23-claybtn-btn {
  position: relative;
  appearance: none;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 14px 10px 16px 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: transform 170ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1)), box-shadow 180ms ease, background-color 180ms ease, border-color 180ms ease;
}
.k23-claybtn-btn:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-claybtn-btn:active {
  transform: translateY(1.5px) scale(0.985);
}
.k23-claybtn-primary {
  border: 1px solid var(--k23-btn-bot, #8a3d20);
  background: linear-gradient(180deg, var(--k23-btn-top, #a44d2d) 0%, var(--k23-btn-bot, #8a3d20) 100%);
  color: #ffffff;
  box-shadow:
    0 8px 16px -8px rgba(138, 61, 32, 0.65),
    inset 0 1px 0 rgba(255, 240, 228, 0.3);
  overflow: hidden;
}
.k23-claybtn-ember-glow {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle 62px at var(--k23-mx, 50%) var(--k23-my, 50%), rgba(255, 232, 205, 0.32), transparent 70%);
  transition: opacity 200ms ease;
}
.k23-claybtn-primary:hover .k23-claybtn-ember-glow {
  opacity: 1;
}
.k23-claybtn-primary:hover {
  transform: translateY(-1px);
  box-shadow:
    0 11px 20px -9px rgba(138, 61, 32, 0.72),
    inset 0 1px 0 rgba(255, 240, 228, 0.38);
}
.k23-claybtn-moss {
  border: 1px solid var(--k23-accent-alt, #526348);
  background-color: var(--k23-accent-alt, #526348);
  color: #ffffff;
  box-shadow:
    0 7px 14px -8px rgba(44, 58, 39, 0.55),
    inset 0 1px 0 rgba(240, 246, 234, 0.24);
}
.k23-claybtn-moss:hover {
  transform: translateY(-1px);
  background-color: #46563d;
}
.k23-claybtn-linen {
  border: 1.5px dashed var(--k23-accent, #b85d3b);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-accent-deep, #964628);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.k23-claybtn-linen:hover {
  background-color: var(--k23-surface-deep, #e6dcd0);
  border-style: solid;
}
.k23-claybtn-count {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background-color: var(--k23-surface-deep, #e6dcd0);
  color: var(--k23-text, #2c221d);
}
.k23-claybtn-log {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 12px 9px 14px 10px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
}
.k23-claybtn-msg {
  color: var(--k23-text, #2c221d);
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k23-claybtn-stage {
  flex-shrink: 0;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k23-accent-alt, #526348);
}
@media (max-width: 420px) {
  .k23-claybtn-root {
    padding: 14px 11px 13px;
  }
  .k23-claybtn-btn {
    font-size: 12px;
    padding: 9px 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-claybtn-root,
  .k23-claybtn-root *,
  .k23-claybtn-root *::before,
  .k23-claybtn-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '定窑留器',
  chimeLabel = '叩坯验声',
  stages = DEFAULT_STAGES,
  className = '',
  onReserve,
}: ActionButtonsProps = {}) {
  const safeStages = stages.length > 0 ? stages : DEFAULT_STAGES;
  const [stageIdx, setStageIdx] = useState<number>(0);
  const [chimeCount, setChimeCount] = useState<number>(1);
  const [reserveCount, setReserveCount] = useState<number>(0);
  const [message, setMessage] = useState<string>('轻触按钮体验赤陶按压与窑段切换');
  const [glowPos, setGlowPos] = useState<{ x: string; y: string }>({ x: '50%', y: '50%' });

  const activeStage = safeStages[stageIdx % safeStages.length] ?? DEFAULT_STAGES[0];
  const padChime = chimeCount < 10 ? `0${chimeCount}` : String(chimeCount);
  const primaryStyle: CssVars = { '--k23-mx': glowPos.x, '--k23-my': glowPos.y };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
    const y = `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
    setGlowPos({ x, y });
  };

  return (
    <div className={`k23-kiln-root k23-claybtn-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k23-claybtn-kicker">
        <span>手捏陶坯 · 触感指令台</span>
        <span className="k23-claybtn-stamp">GROG 18%</span>
      </div>

      <div className="k23-claybtn-grid">
        <button
          type="button"
          className="k23-claybtn-btn k23-claybtn-primary"
          style={primaryStyle}
          onPointerMove={handlePointerMove}
          onClick={() => {
            const next = reserveCount + 1;
            setReserveCount(next);
            setMessage(`已登记秋窑留器名额（第 ${next} 席 · 押泥印号 SY-0${next}）`);
            if (onReserve) onReserve(next);
          }}
        >
          <span className="k23-claybtn-ember-glow" aria-hidden="true" />
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 2.5c2.2 2.4 4.5 4.8 4.5 8.1a4.5 4.5 0 1 1-9 0c0-3.3 2.3-5.7 4.5-8.1Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k23-claybtn-btn k23-claybtn-moss"
          aria-pressed={stageIdx % safeStages.length > 0}
          onClick={() => {
            const next = (stageIdx + 1) % safeStages.length;
            setStageIdx(next);
            const nextStage = safeStages[next];
            if (nextStage) setMessage(nextStage.note);
          }}
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M10 6.5V10l2.6 1.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span>{activeStage ? activeStage.label : '素烧 · 920°C'}</span>
        </button>

        <button
          type="button"
          className="k23-claybtn-btn k23-claybtn-linen"
          onClick={() => {
            const next = chimeCount + 1;
            const nextPad = next < 10 ? `0${next}` : String(next);
            setChimeCount(next);
            setMessage(`叩坯清音回响 #${nextPad} · 胎体致密无暗裂`);
          }}
        >
          <span>{chimeLabel}</span>
          <span className="k23-claybtn-count">#{padChime}</span>
        </button>
      </div>

      <div className="k23-claybtn-log" role="status" aria-live="polite">
        <span className="k23-claybtn-msg">{message}</span>
        <span className="k23-claybtn-stage">{activeStage ? activeStage.code : 'STAGE 1/3'}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
