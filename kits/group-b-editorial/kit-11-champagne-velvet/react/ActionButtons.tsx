import { useState } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  sealLabel?: string;
  sealedLabel?: string;
  ghostLabel?: string;
  defaultSealed?: boolean;
  onPrimaryClick?: () => void;
  onSealToggle?: (sealed: boolean, count: number) => void;
  onGhostClick?: (sampleCount: number) => void;
}

const STYLES = `
.k11-btn-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(circle at 18% 12%, rgba(231, 207, 164, 0.1), transparent 58%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 18px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.45), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-btn-root *, .k11-btn-root *::before, .k11-btn-root *::after {
  box-sizing: border-box;
}
.k11-btn-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.k11-btn-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 12px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-btn-counter {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
}
.k11-btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k11-btn-primary, .k11-btn-seal, .k11-btn-ghost {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  overflow: hidden;
}
.k11-btn-primary:focus-visible, .k11-btn-seal:focus-visible, .k11-btn-ghost:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 3px;
}
.k11-btn-primary {
  padding: 11px 20px;
  border-radius: 999px;
  border: 1px solid var(--k11-accent-bright, #f6e7c8);
  background-color: var(--k11-accent, #e7cfa4);
  color: #191216;
  box-shadow: 0 8px 22px rgba(231, 207, 164, 0.22);
  transition: transform 0.26s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    box-shadow 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.28s ease;
}
.k11-btn-primary:hover {
  background-color: var(--k11-accent-bright, #f6e7c8);
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(231, 207, 164, 0.32);
}
.k11-btn-primary:active {
  transform: scale(0.97);
}
.k11-btn-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 22%, rgba(255, 255, 255, 0.56) 48%, transparent 72%);
  transform: translate3d(-120%, 0, 0);
  pointer-events: none;
}
.k11-btn-primary:hover .k11-btn-sheen,
.k11-btn-sheen[data-sweep='1'] {
  animation: k11-btn-sweep 0.68s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)) forwards;
}
@keyframes k11-btn-sweep {
  from { transform: translate3d(-120%, 0, 0); }
  to { transform: translate3d(130%, 0, 0); }
}
.k11-btn-seal {
  padding: 10px 16px;
  border-radius: 14px;
  border: 1px solid rgba(231, 207, 164, 0.44);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-text, #f8f1e9);
  transition: border-color 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    transform 0.24s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-btn-seal:hover {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: var(--k11-surface-elevated, #33252d);
}
.k11-btn-seal:active {
  transform: scale(0.96);
}
.k11-btn-seal[aria-pressed='true'] {
  background-color: #3a2932;
  border-color: var(--k11-accent-bright, #f6e7c8);
  color: var(--k11-accent-bright, #f6e7c8);
}
.k11-btn-wax-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--k11-accent, #e7cfa4);
  transition: transform 0.36s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-btn-seal[aria-pressed='true'] .k11-btn-wax-icon {
  transform: scale(1.12) rotate(-10deg);
}
.k11-btn-wax-ring {
  transform-origin: center;
  opacity: 0;
}
.k11-btn-seal[aria-pressed='true'] .k11-btn-wax-ring {
  animation: k11-btn-ring 0.65s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)) forwards;
}
@keyframes k11-btn-ring {
  0% { opacity: 0.9; transform: scale(0.7); }
  100% { opacity: 0; transform: scale(1.45); }
}
.k11-btn-ghost {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--k11-accent, #e7cfa4);
  transition: color 0.28s ease, background-color 0.28s ease, transform 0.22s ease;
}
.k11-btn-ghost:hover {
  color: var(--k11-accent-bright, #f6e7c8);
  background-color: rgba(231, 207, 164, 0.08);
}
.k11-btn-ghost:active {
  transform: scale(0.97);
}
.k11-btn-thread {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 5px;
  height: 1px;
  background-color: var(--k11-accent, #e7cfa4);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.34s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-btn-ghost:hover .k11-btn-thread,
.k11-btn-ghost:focus-visible .k11-btn-thread {
  transform: scaleX(1);
}
.k11-btn-log {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  border: 1px dashed rgba(231, 207, 164, 0.28);
  font-size: 12px;
  color: var(--k11-muted, #c2adb4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k11-btn-log-text {
  color: var(--k11-text, #f8f1e9);
}
@media (max-width: 440px) {
  .k11-btn-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-btn-root *, .k11-btn-root *::before, .k11-btn-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k11-btn-sheen, .k11-btn-wax-ring {
    animation: none !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '定制丝绒礼盒',
  sealLabel = '封缄礼匣',
  sealedLabel = '已落香槟蜡封',
  ghostLabel = '索取试香卡',
  defaultSealed = false,
  onPrimaryClick,
  onSealToggle,
  onGhostClick,
}: ActionButtonsProps = {}) {
  const [sweepTick, setSweepTick] = useState(0);
  const [sealed, setSealed] = useState(Boolean(defaultSealed));
  const [sealedCount, setSealedCount] = useState(() => (defaultSealed ? 1 : 0));
  const [sampleCount, setSampleCount] = useState(0);
  const [log, setLog] = useState('待命 · 轻触按钮体验香槟缎面与蜡封反馈');

  const handlePrimary = () => {
    setSweepTick((prev) => prev + 1);
    setLog('已开启香槟丝绒礼盒高定配装流程');
    onPrimaryClick?.();
  };

  const handleSeal = () => {
    const next = !sealed;
    const nextCount = next ? sealedCount + 1 : sealedCount;
    setSealed(next);
    setSealedCount(nextCount);
    setLog(
      next
        ? '椭圆形香槟火漆已压印于丝带交汇处'
        : '已启封礼匣丝带，可重新调整贺卡落款',
    );
    onSealToggle?.(next, nextCount);
  };

  const handleGhost = () => {
    const nextSamples = sampleCount + 1;
    setSampleCount(nextSamples);
    setLog(`已登记第 ${nextSamples} 份格拉斯棉纸试香卡寄送`);
    onGhostClick?.(nextSamples);
  };

  return (
    <div className="k11-btn-root">
      <style>{STYLES}</style>
      <div className="k11-btn-header">
        <span className="k11-btn-kicker">RITUAL CONTROLS · 礼匣仪式</span>
        <span className="k11-btn-counter">已封缄 {sealedCount} 枚火漆</span>
      </div>

      <div className="k11-btn-row">
        <button type="button" className="k11-btn-primary" onClick={handlePrimary}>
          <span
            key={sweepTick}
            className="k11-btn-sheen"
            data-sweep={sweepTick > 0 ? '1' : '0'}
            aria-hidden="true"
          />
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k11-btn-seal"
          aria-pressed={sealed}
          onClick={handleSeal}
        >
          <svg className="k11-btn-wax-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="k11-btn-wax-ring" cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.2" />
            <path d="M12 4.2L14.4 5.4L17 5.2L18.2 7.6L19.8 9.8L18.8 12.2L19.6 14.8L17.4 16.4L16.2 18.8L13.6 18.6L11.4 19.8L9.2 18.4L6.6 18.4L5.6 15.8L4.2 13.8L5.2 11.4L4.4 8.8L6.8 7.4L8 5L10.4 5.4L12 4.2Z" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <span>{sealed ? sealedLabel : sealLabel}</span>
        </button>

        <button type="button" className="k11-btn-ghost" onClick={handleGhost}>
          <span>{ghostLabel}</span>
          <span className="k11-btn-thread" aria-hidden="true" />
        </button>
      </div>

      <div className="k11-btn-log">
        <span className="k11-btn-log-text" aria-live="polite">
          {log}
        </span>
        <span>GRASSE ATELIER</span>
      </div>
    </div>
  );
}

export default ActionButtons;
