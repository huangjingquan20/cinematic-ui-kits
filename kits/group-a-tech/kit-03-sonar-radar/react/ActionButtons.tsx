import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  stationLabel?: string;
  initialGainDb?: number;
  onPing?: (count: number) => void;
  onLockChange?: (locked: boolean) => void;
  onGainChange?: (gainDb: number) => void;
  className?: string;
}

const STYLES = `
.k03-btn-root,
.k03-btn-root *,
.k03-btn-root *::before,
.k03-btn-root *::after { box-sizing: border-box; }
.k03-btn-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.12);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-btn-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(19, 66, 76, 0.8);
}
.k03-btn-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
}
.k03-btn-badge {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-accent, #10f5a0);
  background: rgba(16, 245, 160, 0.1);
  border: 1px solid rgba(16, 245, 160, 0.32);
  padding: 2px 7px;
  border-radius: 2px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.k03-btn-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.k03-btn-ping {
  position: relative;
  appearance: none;
  border: 1px solid var(--k03-accent, #10f5a0);
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 10px;
  border-radius: 3px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  overflow: hidden;
  overflow: clip;
  transition: transform 0.14s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)), box-shadow 0.2s ease;
}
.k03-btn-ping:hover { box-shadow: 0 0 18px rgba(16, 245, 160, 0.42); }
.k03-btn-ping:active { transform: scale(0.98); }
.k03-btn-ripple {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(4, 17, 20, 0.65);
  pointer-events: none;
  opacity: 0;
  transform: scale(0.4);
}
.k03-btn-ping[data-pulsing="1"] .k03-btn-ripple {
  animation: k03-btn-ping-wave 0.55s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)) forwards;
}
@keyframes k03-btn-ping-wave {
  0% { opacity: 0.9; transform: scale(0.4); }
  100% { opacity: 0; transform: scale(11); }
}
.k03-btn-lock {
  position: relative;
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.88);
  color: var(--k03-text, #e2fdf4);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 10px;
  border-radius: 3px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}
.k03-btn-lock::before,
.k03-btn-lock::after {
  content: "";
  position: absolute;
  width: 7px;
  height: 7px;
  border-color: var(--k03-accent-alt, #38e8ff);
  border-style: solid;
  transition: transform 0.22s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)), border-color 0.2s ease;
  pointer-events: none;
}
.k03-btn-lock::before { top: 4px; left: 4px; border-width: 1.5px 0 0 1.5px; }
.k03-btn-lock::after { right: 4px; bottom: 4px; border-width: 0 1.5px 1.5px 0; }
.k03-btn-lock[aria-pressed="true"] {
  border-color: var(--k03-accent, #10f5a0);
  background: rgba(16, 245, 160, 0.14);
  color: var(--k03-accent, #10f5a0);
}
.k03-btn-lock[aria-pressed="true"]::before { border-color: var(--k03-accent, #10f5a0); transform: translate(3px, 3px); }
.k03-btn-lock[aria-pressed="true"]::after { border-color: var(--k03-accent, #10f5a0); transform: translate(-3px, -3px); }
.k03-btn-lock-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--k03-muted, #7eb8b2);
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}
.k03-btn-lock[aria-pressed="true"] .k03-btn-lock-dot {
  background: var(--k03-accent, #10f5a0);
  box-shadow: 0 0 8px rgba(16, 245, 160, 0.85);
}
.k03-btn-sweep {
  position: relative;
  appearance: none;
  border: 1px solid rgba(56, 232, 255, 0.45);
  background: rgba(8, 32, 38, 0.72);
  color: var(--k03-accent-alt, #38e8ff);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 10px;
  border-radius: 3px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  overflow: hidden;
  overflow: clip;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.k03-btn-sweep::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: -35%;
  width: 32%;
  background: linear-gradient(90deg, transparent, rgba(56, 232, 255, 0.35), transparent);
  pointer-events: none;
  opacity: 0;
}
.k03-btn-sweep:hover::before,
.k03-btn-sweep[data-sweeping="1"]::before {
  opacity: 1;
  animation: k03-btn-scan 0.65s linear forwards;
}
@keyframes k03-btn-scan {
  0% { transform: translateX(0); }
  100% { transform: translateX(460%); }
}
.k03-btn-sweep:hover {
  border-color: var(--k03-accent-alt, #38e8ff);
  background: rgba(56, 232, 255, 0.12);
}
.k03-btn-stepper {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
  padding: 6px 8px;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: 3px;
  background: rgba(4, 17, 20, 0.9);
}
.k03-btn-step-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k03-btn-step-op {
  appearance: none;
  width: 24px;
  height: 22px;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(8, 32, 38, 0.95);
  color: var(--k03-text, #e2fdf4);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 700;
  border-radius: 2px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.k03-btn-step-op:hover { border-color: var(--k03-accent, #10f5a0); color: var(--k03-accent, #10f5a0); }
.k03-btn-step-val {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k03-accent, #10f5a0);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k03-btn-snr-track {
  height: 4px;
  background: rgba(19, 66, 76, 0.72);
  border-radius: 2px;
  overflow: hidden;
  overflow: clip;
}
.k03-btn-snr-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, var(--k03-accent-alt, #38e8ff), var(--k03-accent, #10f5a0));
  transform-origin: left center;
  transition: transform 0.22s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k03-btn-foot {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(19, 66, 76, 0.72);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
.k03-btn-log {
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-btn-ping:focus-visible,
.k03-btn-lock:focus-visible,
.k03-btn-sweep:focus-visible,
.k03-btn-step-op:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k03-btn-root, .k03-btn-root *, .k03-btn-root *::before, .k03-btn-root *::after {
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
  stationLabel = 'STA-03 · 声学指令台',
  initialGainDb = 12,
  onPing,
  onLockChange,
  onGainChange,
  className = '',
}: ActionButtonsProps) {
  const [pings, setPings] = useState<number>(0);
  const [scans, setScans] = useState<number>(0);
  const [locked, setLocked] = useState<boolean>(false);
  const safeInitGain = Number.isFinite(initialGainDb)
    ? Math.max(-12, Math.min(24, Math.round(initialGainDb)))
    : 12;
  const [gain, setGain] = useState<number>(safeInitGain);
  const [pulsing, setPulsing] = useState<boolean>(false);
  const [sweeping, setSweeping] = useState<boolean>(false);
  const [log, setLog] = useState<string>('系统待命 · 准备发射声呐脉冲');

  const pingTimerRef = useRef<number | null>(null);
  const sweepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pingTimerRef.current !== null) window.clearTimeout(pingTimerRef.current);
      if (sweepTimerRef.current !== null) window.clearTimeout(sweepTimerRef.current);
    };
  }, []);

  const handlePing = () => {
    const next = pings + 1;
    const label = String(next).padStart(2, '0');
    setPings(next);
    setLog(`脉冲 #${label} 已发射 · 回波延迟 0.38 ms`);
    setPulsing(true);
    if (pingTimerRef.current !== null) window.clearTimeout(pingTimerRef.current);
    pingTimerRef.current = window.setTimeout(() => setPulsing(false), 560);
    onPing?.(next);
  };

  const handleLock = () => {
    const next = !locked;
    setLocked(next);
    setLog(next ? '方位角 042° 已锁定 · 目标追踪中' : '方位锁定已解除 · 自由扫描');
    onLockChange?.(next);
  };

  const handleSweep = () => {
    const next = scans + 1;
    setScans(next);
    setLog(`第 ${next} 轮扇区扫频完成 · 发现 3 处回波`);
    setSweeping(true);
    if (sweepTimerRef.current !== null) window.clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = window.setTimeout(() => setSweeping(false), 680);
  };

  const stepGain = (delta: number) => {
    const next = Math.max(-12, Math.min(24, gain + delta));
    setGain(next);
    setLog(`接收机增益校准至 ${next > 0 ? '+' : ''}${next} dB`);
    onGainChange?.(next);
  };

  const ratio = Math.max(0.08, Math.min(1, (gain + 12) / 36));

  return (
    <>
      <style>{STYLES}</style>
      <div className={`k03-btn-root ${className}`.trim()}>
        <div className="k03-btn-head">
          <span className="k03-btn-title">{stationLabel}</span>
          <span className="k03-btn-badge">PING #{String(pings).padStart(2, '0')}</span>
        </div>
        <div className="k03-btn-grid">
          <button
            type="button"
            className="k03-btn-ping"
            data-pulsing={pulsing ? '1' : '0'}
            onClick={handlePing}
          >
            <span key={pings} className="k03-btn-ripple" aria-hidden="true" />
            <span>主动发射</span>
          </button>
          <button
            type="button"
            className="k03-btn-lock"
            aria-pressed={locked}
            onClick={handleLock}
          >
            <span className="k03-btn-lock-dot" aria-hidden="true" />
            <span>{locked ? '已锁 042°' : '锁定方位'}</span>
          </button>
          <button
            type="button"
            className="k03-btn-sweep"
            data-sweeping={sweeping ? '1' : '0'}
            onClick={handleSweep}
          >
            <span>扇区扫频</span>
          </button>
          <div className="k03-btn-stepper" role="group" aria-label="接收增益调节">
            <div className="k03-btn-step-row">
              <button
                type="button"
                className="k03-btn-step-op"
                aria-label="减少3分贝"
                onClick={() => stepGain(-3)}
              >
                -
              </button>
              <span className="k03-btn-step-val">{`${gain > 0 ? '+' : ''}${gain} dB`}</span>
              <button
                type="button"
                className="k03-btn-step-op"
                aria-label="增加3分贝"
                onClick={() => stepGain(3)}
              >
                +
              </button>
            </div>
            <div className="k03-btn-snr-track" aria-hidden="true">
              <div
                className="k03-btn-snr-fill"
                style={{ transform: `scaleX(${ratio.toFixed(3)})` }}
              />
            </div>
          </div>
        </div>
        <div className="k03-btn-foot" aria-live="polite">
          <span className="k03-btn-log">{log}</span>
          <span>SNR {26 + gain} dB</span>
        </div>
      </div>
    </>
  );
}

export default ActionButtons;
