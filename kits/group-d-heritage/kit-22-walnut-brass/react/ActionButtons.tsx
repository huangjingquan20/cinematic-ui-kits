import { useId, useState, type CSSProperties, type PointerEvent } from 'react';

export type OutputImpedance = '4 Ω' | '8 Ω' | '16 Ω';

export interface ActionButtonsProps {
  initialImpedance?: OutputImpedance;
  className?: string;
  onAudition?: (trackNum: number, impedance: OutputImpedance) => void;
}

interface OhmOption {
  label: OutputImpedance;
  deg: number;
}

const OHMS: readonly OhmOption[] = [
  { label: '4 Ω', deg: -45 },
  { label: '8 Ω', deg: 0 },
  { label: '16 Ω', deg: 45 },
];

const STYLES = `
.k22-btn-root,
.k22-btn-root *,
.k22-btn-root *::before,
.k22-btn-root *::after {
  box-sizing: border-box;
}
.k22-btn-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 6px
    ),
    linear-gradient(155deg, #2d2018 0%, #1a120d 72%, #130d09 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.38));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52), inset 0 1px 0 rgba(239, 208, 141, 0.16);
  overflow: hidden;
  overflow: clip;
}
.k22-btn-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.22)); }
.k22-btn-title { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13px; font-weight: 700; letter-spacing: 0.06em; color: var(--k22-accent-bright, #efd08d); }
.k22-btn-meta { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-text-muted, #c2ab8f); }
.k22-btn-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
.k22-btn-brass {
  position: relative;
  appearance: none;
  border: 1px solid #f0d494;
  border-radius: 7px;
  padding: 11px 12px;
  background: linear-gradient(180deg, #ecd08d 0%, #cc9b3f 54%, #a87b29 100%);
  color: #1b1109;
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 248, 224, 0.65);
  overflow: hidden;
  overflow: clip;
  transition: transform 130ms ease, filter 180ms ease;
}
.k22-btn-brass::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 25%, rgba(255, 250, 232, 0.45) 50%, transparent 75%);
  transform: translateX(-120%);
  transition: transform 420ms cubic-bezier(0.25, 0.9, 0.3, 1);
  pointer-events: none;
}
.k22-btn-brass:hover::after { transform: translateX(120%); }
.k22-btn-brass:active { transform: translateY(1px); }
.k22-btn-tube {
  --k22-btn-fx: 50%;
  --k22-btn-fy: 50%;
  position: relative;
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.46));
  border-radius: 7px;
  padding: 11px 12px;
  background-color: var(--k22-surface-deep, #150e0a);
  background-image: radial-gradient(circle 68px at var(--k22-btn-fx, 50%) var(--k22-btn-fy, 50%), rgba(245, 158, 11, 0.24), transparent 72%);
  color: var(--k22-text, #f5ecdf);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}
.k22-btn-tube:hover { border-color: var(--k22-amber, #f59e0b); color: var(--k22-accent-bright, #efd08d); }
.k22-btn-console {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.25));
  border-radius: 8px;
}
.k22-btn-dial-btn {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36));
  background: var(--k22-surface, #2a1d16);
  color: var(--k22-text, #f5ecdf);
  border-radius: 7px;
  padding: 6px 10px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.k22-btn-dial-btn:hover { border-color: var(--k22-accent-bright, #efd08d); }
.k22-btn-knob-svg { width: 28px; height: 28px; flex-shrink: 0; transition: transform 220ms cubic-bezier(0.25, 0.9, 0.3, 1); }
.k22-btn-dial-meta { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.2; }
.k22-btn-dial-k { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k22-text-muted, #c2ab8f); }
.k22-btn-dial-v { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 12px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); }
.k22-btn-rockers { display: inline-flex; align-items: center; gap: 7px; }
.k22-btn-rocker {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  background: #231812;
  color: var(--k22-text-muted, #c2ab8f);
  border-radius: 6px;
  padding: 6px 10px;
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.k22-btn-rocker[aria-pressed="true"] { background: rgba(245, 158, 11, 0.16); border-color: var(--k22-amber, #f59e0b); color: var(--k22-accent-bright, #efd08d); }
.k22-btn-led { width: 7px; height: 7px; border-radius: 50%; background: #4b392c; }
.k22-btn-rocker[aria-pressed="true"] .k22-btn-led { background: var(--k22-amber, #f59e0b); box-shadow: 0 0 7px rgba(245, 158, 11, 0.9); }
.k22-btn-status {
  margin-top: 10px;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(21, 14, 10, 0.78);
  border-left: 3px solid var(--k22-accent, #d4a853);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k22-text, #f5ecdf);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k22-btn-status-msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-btn-root button:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
@media (max-width: 390px) {
  .k22-btn-row { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .k22-btn-root *,
  .k22-btn-root *::before,
  .k22-btn-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

const DEFAULT_OHM: OhmOption = { label: '8 Ω', deg: 0 };

export function ActionButtons({
  initialImpedance = '8 Ω',
  className = '',
  onAudition,
}: ActionButtonsProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `k22-btn-knob-grad-${uid}`;
  const startIdx = Math.max(0, OHMS.findIndex((o) => o.label === initialImpedance));

  const [ohmIdx, setOhmIdx] = useState<number>(startIdx);
  const [directOn, setDirectOn] = useState<boolean>(true);
  const [classAOn, setClassAOn] = useState<boolean>(true);
  const [playCount, setPlayCount] = useState<number>(0);
  const [temp, setTemp] = useState<number>(52);
  const [msg, setMsg] = useState<string>('胆管偏压已稳定 · 随时开启黑胶试听');
  const [glow, setGlow] = useState<{ fx: string; fy: string }>({ fx: '50%', fy: '50%' });

  const curOhm = OHMS[ohmIdx] ?? DEFAULT_OHM;

  const handleAudition = () => {
    const next = playCount + 1;
    setPlayCount(next);
    setMsg(`正在回放母带试音轨 #${String(next).padStart(2, '0')} · ${curOhm.label}`);
    onAudition?.(next, curOhm.label);
  };

  const handleWarmMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setGlow({ fx: `${x.toFixed(1)}%`, fy: `${y.toFixed(1)}%` });
  };

  const handleWarmClick = () => {
    const nextTemp = temp >= 64 ? 52 : temp + 4;
    setTemp(nextTemp);
    setMsg(`300B 钨丝灯丝预热推进 · 管壳温度 ${nextTemp}°C`);
  };

  const handleOhmCycle = () => {
    const nextIdx = (ohmIdx + 1) % OHMS.length;
    const nextOhm = OHMS[nextIdx] ?? DEFAULT_OHM;
    setOhmIdx(nextIdx);
    setMsg(`输出变压器抽头已旋钮切换至 ${nextOhm.label}`);
  };

  const toggleDirect = () => {
    const next = !directOn;
    setDirectOn(next);
    setMsg(`信号直通继电器${next ? ' 已吸合' : ' 已切换旁路'}`);
  };

  const toggleClassA = () => {
    const next = !classAOn;
    setClassAOn(next);
    setMsg(`纯甲类偏压电路${next ? ' 已吸合' : ' 已切换旁路'}`);
  };

  const tubeStyle = { '--k22-btn-fx': glow.fx, '--k22-btn-fy': glow.fy } as CSSProperties;
  const pathMode = `${classAOn ? '甲类' : '甲乙类'}${directOn ? '直通' : '音调'}`;

  return (
    <div className={`k22-btn-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-btn-head">
        <span className="k22-btn-title">黄铜功放操控面板</span>
        <span className="k22-btn-meta">路径: {pathMode} · {curOhm.label}</span>
      </div>

      <div className="k22-btn-row">
        <button type="button" className="k22-btn-brass" onClick={handleAudition}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <polygon points="3,2 12,7 3,12" fill="currentColor" />
          </svg>
          <span>试听纯甲类声场</span>
        </button>

        <button type="button" className="k22-btn-tube" style={tubeStyle} onPointerMove={handleWarmMove} onClick={handleWarmClick}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <rect x="4" y="2" width="6" height="8.5" rx="3" stroke="currentColor" strokeWidth="1.3" />
            <path d="M5.5 12H8.5M7 5V8.5" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span>真空管预热</span>
        </button>
      </div>

      <div className="k22-btn-console">
        <button type="button" className="k22-btn-dial-btn" aria-label="切换输出阻抗档位" onClick={handleOhmCycle}>
          <svg
            className="k22-btn-knob-svg"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            style={{ transform: `rotate(${curOhm.deg}deg)` }}
          >
            <defs>
              <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#f3d899" />
                <stop offset="60%" stopColor="#c4943a" />
                <stop offset="100%" stopColor="#7c5618" />
              </radialGradient>
            </defs>
            <circle cx="14" cy="14" r="12" fill={`url(#${gradId})`} stroke="#f6e3b3" strokeWidth="1" />
            <circle cx="14" cy="14" r="9.5" stroke="#4f3510" strokeDasharray="2 2" strokeWidth="1" />
            <line x1="14" y1="4.5" x2="14" y2="10.5" stroke="#1b1109" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="k22-btn-dial-meta">
            <span className="k22-btn-dial-k">输出阻抗</span>
            <span className="k22-btn-dial-v">{curOhm.label}</span>
          </span>
        </button>

        <div className="k22-btn-rockers" role="group" aria-label="声学电路开关">
          <button type="button" className="k22-btn-rocker" aria-pressed={directOn} onClick={toggleDirect}>
            <span className="k22-btn-led" aria-hidden="true" />
            直通
          </button>
          <button type="button" className="k22-btn-rocker" aria-pressed={classAOn} onClick={toggleClassA}>
            <span className="k22-btn-led" aria-hidden="true" />
            甲类
          </button>
        </div>
      </div>

      <div className="k22-btn-status" aria-live="polite">
        <span className="k22-btn-status-msg">{msg}</span>
        <span>{temp}°C</span>
      </div>
    </div>
  );
}

export default ActionButtons;
