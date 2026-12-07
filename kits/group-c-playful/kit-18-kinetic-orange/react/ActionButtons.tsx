import { useState } from 'react';

export interface ActionButtonsProps {
  ctaLabel?: string;
  lapLabel?: string;
  bagLabel?: string;
  defaultPbBoost?: boolean;
  onAction?: (action: 'launch' | 'lap' | 'pb' | 'bag', detail: string) => void;
  className?: string;
}

const STYLES = `
.k18-sprint-root,
.k18-sprint-root *,
.k18-sprint-root *::before,
.k18-sprint-root *::after {
  box-sizing: border-box;
}
.k18-sprint-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-sprint-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-sprint-cta {
  position: relative;
  appearance: none;
  width: 100%;
  padding: 13px 16px;
  border-radius: 10px;
  border: 1px solid var(--k18-accent-deep, #c93e00);
  background: linear-gradient(105deg, var(--k18-accent, #ff5500) 0%, #ff6a1f 62%, var(--k18-accent, #ff5500) 100%);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: inherit;
  font-size: 14px;
  font-weight: 900;
  letter-spacing: 0.03em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  overflow: hidden;
  box-shadow: 0 4px 0 var(--k18-accent-deep, #c93e00), 0 10px 22px rgba(255, 85, 0, 0.26);
  transition: transform 220ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 180ms ease;
}
.k18-sprint-cta::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: -40%;
  width: 32%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent);
  transform: skewX(-18deg);
  pointer-events: none;
  transition: left 420ms ease;
}
.k18-sprint-cta:hover::after { left: 118%; }
.k18-sprint-cta:hover { transform: translateY(-2px); }
.k18-sprint-cta:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--k18-accent-deep, #c93e00); }
.k18-sprint-cta-tag {
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--k18-ink-on-accent, #0e1012);
  color: var(--k18-volt-lime, #bef264);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
  transform: skewX(-10deg);
}
.k18-sprint-cta-tag span { display: inline-block; transform: skewX(10deg); }
.k18-sprint-subrow {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.k18-sprint-btn {
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 9px 8px;
  border-radius: 9px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1), border-color 160ms ease, background-color 160ms ease, color 160ms ease;
}
.k18-sprint-btn:hover { border-color: var(--k18-accent, #ff5500); }
.k18-sprint-btn:active { transform: scale(0.95); }
.k18-sprint-pb[aria-pressed="true"] {
  background: var(--k18-volt-lime, #bef264);
  border-color: var(--k18-volt-lime, #bef264);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-sprint-log {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k18-muted, #9aa4b2);
  min-width: 0;
}
.k18-sprint-log-msg {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-sprint-log-msg strong { color: var(--k18-text, #f3f5f7); }
.k18-sprint-lap-chip {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
  color: var(--k18-accent-bright, #ff7a33);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k18-sprint-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (max-width: 400px) {
  .k18-sprint-subrow { grid-template-columns: minmax(0, 1fr); gap: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .k18-sprint-root,
  .k18-sprint-root *,
  .k18-sprint-cta::after {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function formatSplit(tenths: number): string {
  const mins = Math.floor(tenths / 600);
  const secs = Math.floor((tenths % 600) / 10);
  const frac = tenths % 10;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${frac}`;
}

export function ActionButtons({
  ctaLabel = '锁定破三战靴 · 开跑',
  lapLabel = '计圈打点 +1',
  bagLabel = '加入 EU42 装备袋',
  defaultPbBoost = false,
  onAction,
  className,
}: ActionButtonsProps) {
  const [laps, setLaps] = useState<number>(0);
  const [totalTenths, setTotalTenths] = useState<number>(0);
  const [pbBoost, setPbBoost] = useState<boolean>(defaultPbBoost);
  const [message, setMessage] = useState<string>('等待发枪指令');

  const emit = (action: 'launch' | 'lap' | 'pb' | 'bag', text: string) => {
    setMessage(text);
    if (onAction) onAction(action, text);
  };

  const handleLap = () => {
    const nextLaps = laps + 1;
    const nextTenths = totalTenths + (pbBoost ? 742 : 784);
    setLaps(nextLaps);
    setTotalTenths(nextTenths);
    emit('lap', `第 ${nextLaps} 圈 400m 打点记录成功`);
  };

  const handlePbToggle = () => {
    const next = !pbBoost;
    setPbBoost(next);
    emit('pb', next ? '已切换电光青柠 PB 冲刺配速' : '已恢复常规耐力巡航配速');
  };

  return (
    <div className={className ? `k18-sprint-root ${className}` : 'k18-sprint-root'}>
      <style>{STYLES}</style>
      <button
        type="button"
        className="k18-sprint-cta"
        onClick={() => emit('launch', '已锁定 K18 破三配速方案（目标 2:58:00）')}
      >
        <span>{ctaLabel}</span>
        <span className="k18-sprint-cta-tag">
          <span>GO &gt;&gt;</span>
        </span>
      </button>

      <div className="k18-sprint-subrow">
        <button type="button" className="k18-sprint-btn" onClick={handleLap}>
          {lapLabel}
        </button>
        <button
          type="button"
          className="k18-sprint-btn k18-sprint-pb"
          aria-pressed={pbBoost}
          onClick={handlePbToggle}
        >
          {pbBoost ? 'PB 加速：开' : 'PB 加速：关'}
        </button>
        <button
          type="button"
          className="k18-sprint-btn"
          onClick={() => emit('bag', 'NITRO-STRIDE EU42 已加入赛前装备袋')}
        >
          {bagLabel}
        </button>
      </div>

      <div className="k18-sprint-log" aria-live="polite">
        <span className="k18-sprint-log-msg">
          赛道回执：<strong>{message}</strong>
        </span>
        <span className="k18-sprint-lap-chip">
          LAP #{String(laps).padStart(2, '0')} · {formatSplit(totalTenths)}
        </span>
      </div>
    </div>
  );
}

export default ActionButtons;
