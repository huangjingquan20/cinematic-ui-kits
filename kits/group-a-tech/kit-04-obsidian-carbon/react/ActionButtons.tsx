import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  title?: string;
  defaultTrackSwitch?: boolean;
  defaultTorqueLocked?: boolean;
  onIgnite?: (count: number) => void;
  onSwitchChange?: (track: boolean) => void;
  className?: string;
}

const STYLES = `
.k04-swg-root,
.k04-swg-root *,
.k04-swg-root *::before,
.k04-swg-root *::after { box-sizing: border-box; }
.k04-swg-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px 12px 11px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.028) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.4) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-swg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 7px;
  border-bottom: 1px solid var(--k04-border, #2c2f38);
}
.k04-swg-title {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--k04-text, #f4f4f6);
}
.k04-swg-serial {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k04-accent, #f97316);
  font-variant-numeric: tabular-nums;
}
.k04-swg-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.k04-swg-ignite {
  position: relative;
  appearance: none;
  border: 0;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  padding: 10px;
  cursor: pointer;
  clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  overflow: hidden;
  overflow: clip;
  transition: transform 0.12s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)), filter 0.16s ease;
}
.k04-swg-ignite::after {
  content: "";
  position: absolute;
  top: -20%;
  bottom: -20%;
  left: -40%;
  width: 28%;
  background: linear-gradient(105deg, transparent, rgba(255, 255, 255, 0.48), transparent);
  transform: skewX(-20deg);
  opacity: 0;
  pointer-events: none;
}
.k04-swg-ignite:hover::after,
.k04-swg-ignite[data-flash="1"]::after {
  opacity: 1;
  animation: k04-swg-sheen 0.55s ease-out forwards;
}
@keyframes k04-swg-sheen {
  0% { transform: translateX(0) skewX(-20deg); }
  100% { transform: translateX(540%) skewX(-20deg); }
}
.k04-swg-ignite:active { transform: translateY(1.5px); }
.k04-swg-detent {
  position: relative;
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: linear-gradient(180deg, #1d1f26 0%, #121318 100%);
  color: var(--k04-text, #f4f4f6);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 10px 10px 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: border-color 0.16s ease, transform 0.12s ease;
}
.k04-swg-detent:hover { border-color: var(--k04-accent-alt, #fb923c); }
.k04-swg-detent:active { transform: translateY(1.5px); }
.k04-swg-detent-bar {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 3px;
  height: 2px;
  background: #363945;
  transition: background-color 0.16s ease, box-shadow 0.16s ease;
}
.k04-swg-detent[data-lit="1"] .k04-swg-detent-bar {
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.9);
}
.k04-swg-switch {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0c0d10;
  color: var(--k04-text, #f4f4f6);
  padding: 6px 9px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
}
.k04-swg-track {
  width: 38px;
  height: 18px;
  padding: 2px;
  background: #1b1d24;
  border: 1px solid #353945;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.k04-swg-knob {
  width: 16px;
  height: 12px;
  background: var(--k04-muted, #a1a5b0);
  transform: translateX(0);
  transition: transform 0.18s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)), background-color 0.16s ease;
}
.k04-swg-switch[aria-checked="true"] { border-color: var(--k04-accent, #f97316); }
.k04-swg-switch[aria-checked="true"] .k04-swg-knob {
  transform: translateX(16px);
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.8);
}
.k04-swg-torque {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #101116;
  color: var(--k04-muted, #a1a5b0);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  padding: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}
.k04-swg-torque[aria-pressed="true"] {
  border-color: var(--k04-accent, #f97316);
  background: rgba(249, 115, 22, 0.14);
  color: var(--k04-text, #f4f4f6);
}
.k04-swg-led { width: 7px; height: 7px; background: #474b59; flex-shrink: 0; }
.k04-swg-torque[aria-pressed="true"] .k04-swg-led {
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.9);
}
.k04-swg-foot {
  margin-top: 10px;
  padding-top: 7px;
  border-top: 1px solid var(--k04-border, #2c2f38);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k04-muted, #a1a5b0);
  font-variant-numeric: tabular-nums;
}
.k04-swg-echo { color: var(--k04-text, #f4f4f6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-swg-ignite:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-swg-detent:focus-visible,
.k04-swg-switch:focus-visible,
.k04-swg-torque:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k04-swg-root, .k04-swg-root *, .k04-swg-root *::before, .k04-swg-root *::after {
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
  title = 'CNC 驾驶舱拨钮台 · SWITCHGEAR',
  defaultTrackSwitch = false,
  defaultTorqueLocked = true,
  onIgnite,
  onSwitchChange,
  className = '',
}: ActionButtonsProps) {
  const [ignCount, setIgnCount] = useState<number>(0);
  const [stage, setStage] = useState<number>(1);
  const [lit, setLit] = useState<boolean>(false);
  const [track, setTrack] = useState<boolean>(defaultTrackSwitch);
  const [locked, setLocked] = useState<boolean>(defaultTorqueLocked);
  const [flashing, setFlashing] = useState<boolean>(false);
  const [echo, setEcho] = useState<string>('CNC 总线就绪 · 扭矩锁止已激活');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleIgnite = () => {
    const next = ignCount + 1;
    const label = String(next).padStart(2, '0');
    setIgnCount(next);
    setEcho(`遥测总线点火 #${label} · 碳陶监测已上线`);
    setFlashing(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFlashing(false), 560);
    onIgnite?.(next);
  };

  const handleDetent = () => {
    const next = (stage % 3) + 1;
    setStage(next);
    setLit(true);
    setEcho(`避震阻尼切换至第 S-0${next} 阶压缩标定`);
  };

  const handleSwitch = () => {
    const next = !track;
    setTrack(next);
    setEcho(next ? '赛道 TRACK 映射激活 · 排气阀全开' : '公路 STREET 映射恢复 · 降噪巡航');
    onSwitchChange?.(next);
  };

  const handleTorque = () => {
    const next = !locked;
    setLocked(next);
    setEcho(next ? '钛合金锁紧扭矩 42 N·m 已锁止' : '扭矩棘轮已解锁 · 允许手动微调');
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className={`k04-swg-root ${className}`.trim()}>
        <div className="k04-swg-head">
          <span className="k04-swg-title">{title}</span>
          <span className="k04-swg-serial">IGN #{String(ignCount).padStart(2, '0')}</span>
        </div>
        <div className="k04-swg-grid">
          <button
            type="button"
            className="k04-swg-ignite"
            data-flash={flashing ? '1' : '0'}
            onClick={handleIgnite}
          >
            <span>点火启动遥测</span>
          </button>
          <button
            type="button"
            className="k04-swg-detent"
            data-lit={lit ? '1' : '0'}
            onClick={handleDetent}
          >
            <span>阻尼校准 S-0{stage}</span>
            <span className="k04-swg-detent-bar" aria-hidden="true" />
          </button>
          <button
            type="button"
            role="switch"
            className="k04-swg-switch"
            aria-checked={track}
            onClick={handleSwitch}
          >
            <span>{track ? 'TRACK' : 'STREET'}</span>
            <span className="k04-swg-track" aria-hidden="true">
              <span className="k04-swg-knob" />
            </span>
          </button>
          <button
            type="button"
            className="k04-swg-torque"
            aria-pressed={locked}
            onClick={handleTorque}
          >
            <span>{locked ? '42 N·m · LOCKED' : '42 N·m · FREE'}</span>
            <span className="k04-swg-led" aria-hidden="true" />
          </button>
        </div>
        <div className="k04-swg-foot" aria-live="polite">
          <span className="k04-swg-echo">{echo}</span>
          <span>42 N·m</span>
        </div>
      </div>
    </>
  );
}

export default ActionButtons;
