import { useState, type CSSProperties, type PointerEvent } from 'react';

export type IsoToleranceGrade = 'IT5' | 'IT6' | 'IT7' | 'IT8';

export interface ActionButtonsProps {
  initialTolerance?: IsoToleranceGrade;
  className?: string;
  onExport?: (count: number, tolerance: IsoToleranceGrade) => void;
  onCalibrate?: () => void;
}

const TOLERANCE_MAP: Record<IsoToleranceGrade, string> = {
  IT5: '±4 μm',
  IT6: '±9 μm',
  IT7: '±15 μm',
  IT8: '±27 μm',
};

const GRADES: readonly IsoToleranceGrade[] = ['IT5', 'IT6', 'IT7', 'IT8'];

const STYLES = `
.k21-btn-root,
.k21-btn-root *,
.k21-btn-root *::before,
.k21-btn-root *::after {
  box-sizing: border-box;
}
.k21-btn-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(rgba(103, 232, 249, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.05) 1px, transparent 1px);
  background-size: 48px 48px, 48px 48px, 12px 12px, 12px 12px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.42);
  overflow: hidden;
  overflow: clip;
}
.k21-btn-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.22));
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k21-text-muted, #9bc3e4);
}
.k21-btn-head-tag { color: var(--k21-accent, #67e8f9); font-weight: 700; letter-spacing: 0.06em; }
.k21-btn-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
.k21-btn-primary {
  position: relative;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k21-text, #eef8ff);
  padding: 12px 13px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 140ms ease;
}
.k21-btn-primary-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border: 1px solid var(--k21-accent, #67e8f9);
  background: linear-gradient(180deg, rgba(103, 232, 249, 0.22), rgba(14, 45, 84, 0.92));
  clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  transition: background-color 180ms ease, box-shadow 180ms ease;
}
.k21-btn-primary > svg,
.k21-btn-primary > span:not(.k21-btn-primary-bg) {
  position: relative;
  z-index: 1;
}
.k21-btn-primary::before,
.k21-btn-primary::after {
  content: '';
  position: absolute;
  z-index: 2;
  width: 10px;
  height: 1px;
  background: var(--k21-warn, #facc15);
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k21-btn-primary::before { top: 4px; right: 6px; transform: translateX(6px); }
.k21-btn-primary::after { bottom: 4px; left: 6px; transform: translateX(-6px); }
.k21-btn-primary:hover .k21-btn-primary-bg {
  background: linear-gradient(180deg, rgba(103, 232, 249, 0.34), rgba(14, 45, 84, 0.96));
  box-shadow: inset 0 0 18px rgba(103, 232, 249, 0.26);
}
.k21-btn-primary:hover::before,
.k21-btn-primary:hover::after { opacity: 1; transform: translateX(0); }
.k21-btn-primary:active { transform: translateY(1px); }
.k21-btn-cross {
  --k21-btn-cx: 50%;
  --k21-btn-cy: 50%;
  position: relative;
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  background: var(--k21-surface-deep, #071930);
  color: var(--k21-accent, #67e8f9);
  padding: 11px 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.03em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  overflow: hidden;
  overflow: clip;
  transition: border-color 160ms ease, color 160ms ease, transform 140ms ease;
}
.k21-btn-cross::before,
.k21-btn-cross::after {
  content: '';
  position: absolute;
  background: rgba(103, 232, 249, 0.42);
  pointer-events: none;
  opacity: 0;
  transition: opacity 160ms ease;
}
.k21-btn-cross::before { top: 0; bottom: 0; left: var(--k21-btn-cx, 50%); width: 1px; }
.k21-btn-cross::after { left: 0; right: 0; top: var(--k21-btn-cy, 50%); height: 1px; }
.k21-btn-cross:hover { border-color: var(--k21-accent, #67e8f9); color: var(--k21-text, #eef8ff); }
.k21-btn-cross:hover::before,
.k21-btn-cross:hover::after { opacity: 1; }
.k21-btn-cross:active { transform: translateY(1px); }
.k21-btn-deck {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: var(--k21-surface, #0e2d54);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.25));
}
.k21-btn-step-group { display: inline-flex; align-items: center; gap: 4px; }
.k21-btn-step-label { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-text-muted, #9bc3e4); margin-right: 4px; }
.k21-btn-step {
  appearance: none;
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.3));
  background: var(--k21-surface-deep, #071930);
  color: var(--k21-text-muted, #9bc3e4);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 7px;
  cursor: pointer;
}
.k21-btn-step[aria-pressed="true"] {
  background: var(--k21-accent, #67e8f9);
  color: #06182e;
  border-color: var(--k21-accent, #67e8f9);
}
.k21-btn-toggles { display: inline-flex; align-items: center; gap: 6px; }
.k21-btn-layer {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.34));
  background: transparent;
  color: var(--k21-text-muted, #9bc3e4);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  padding: 4px 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.k21-btn-layer[aria-pressed="true"] {
  background: rgba(103, 232, 249, 0.16);
  border-color: var(--k21-accent, #67e8f9);
  color: var(--k21-text, #eef8ff);
}
.k21-btn-led { width: 6px; height: 6px; border: 1px solid currentColor; background: transparent; }
.k21-btn-layer[aria-pressed="true"] .k21-btn-led { background: var(--k21-warn, #facc15); border-color: var(--k21-warn, #facc15); }
.k21-btn-console {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  background: var(--k21-surface-deep, #071930);
  border-left: 2px solid var(--k21-accent, #67e8f9);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k21-text-muted, #9bc3e4);
}
.k21-btn-log { color: var(--k21-text, #eef8ff); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k21-btn-tol-val { color: var(--k21-warn, #facc15); flex-shrink: 0; font-weight: 700; }
.k21-btn-root button:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
@media (max-width: 390px) {
  .k21-btn-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .k21-btn-root *,
  .k21-btn-root *::before,
  .k21-btn-root *::after {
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
  initialTolerance = 'IT6',
  className = '',
  onExport,
  onCalibrate,
}: ActionButtonsProps = {}) {
  const [tolerance, setTolerance] = useState<IsoToleranceGrade>(initialTolerance);
  const [gridOn, setGridOn] = useState<boolean>(true);
  const [hatchOn, setHatchOn] = useState<boolean>(true);
  const [exportCount, setExportCount] = useState<number>(0);
  const [log, setLog] = useState<string>('待机 · 已锁定 DIN 标准加工路径');
  const [cross, setCross] = useState<{ x: string; y: string }>({ x: '50%', y: '50%' });

  const handleExport = () => {
    const nextCount = exportCount + 1;
    setExportCount(nextCount);
    setLog(`已生成 DXF/STEP #${String(nextCount).padStart(2, '0')} (${tolerance})`);
    onExport?.(nextCount, tolerance);
  };

  const handleCrossMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setCross({ x: `${x.toFixed(1)}%`, y: `${y.toFixed(1)}%` });
  };

  const handleCalibrate = () => {
    setLog('零点归位完成 · X=0.000 Y=0.000 mm');
    onCalibrate?.();
  };

  const handleTolerance = (grade: IsoToleranceGrade) => {
    setTolerance(grade);
    setLog(`公差等级已切换为 ${grade} (${TOLERANCE_MAP[grade]})`);
  };

  const toggleGrid = () => {
    const next = !gridOn;
    setGridOn(next);
    setLog(`毫米方格层${next ? ' 已开启' : ' 已隐藏'}`);
  };

  const toggleHatch = () => {
    const next = !hatchOn;
    setHatchOn(next);
    setLog(`剖面斜纹层${next ? ' 已开启' : ' 已隐藏'}`);
  };

  const crossStyle = {
    '--k21-btn-cx': cross.x,
    '--k21-btn-cy': cross.y,
  } as CSSProperties;

  return (
    <div className={`k21-btn-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-btn-head">
        <span className="k21-btn-head-tag">CNC-DECK · ISO 2768-mK</span>
        <span>图层: 网格 {gridOn ? 'ON' : 'OFF'} / 剖线 {hatchOn ? 'ON' : 'OFF'}</span>
      </div>

      <div className="k21-btn-grid">
        <button type="button" className="k21-btn-primary" onClick={handleExport}>
          <span className="k21-btn-primary-bg" aria-hidden="true" />
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2 11.5H12M7 2V9M4.5 6.5L7 9L9.5 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
          <span>导出加工蓝图</span>
        </button>

        <button
          type="button"
          className="k21-btn-cross"
          style={crossStyle}
          onPointerMove={handleCrossMove}
          onClick={handleCalibrate}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.2" />
            <path d="M7 1V3.5M7 10.5V13M1 7H3.5M10.5 7H13" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span>正交定位校验</span>
        </button>
      </div>

      <div className="k21-btn-deck">
        <div className="k21-btn-step-group" role="group" aria-label="ISO 公差等级">
          <span className="k21-btn-step-label">ISO</span>
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              className="k21-btn-step"
              aria-pressed={tolerance === g}
              onClick={() => handleTolerance(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="k21-btn-toggles" role="group" aria-label="CAD 图层开关">
          <button type="button" className="k21-btn-layer" aria-pressed={gridOn} onClick={toggleGrid}>
            <span className="k21-btn-led" aria-hidden="true" />
            网格
          </button>
          <button type="button" className="k21-btn-layer" aria-pressed={hatchOn} onClick={toggleHatch}>
            <span className="k21-btn-led" aria-hidden="true" />
            剖线
          </button>
        </div>
      </div>

      <div className="k21-btn-console" aria-live="polite">
        <span className="k21-btn-log">{log}</span>
        <span className="k21-btn-tol-val">{tolerance} · {TOLERANCE_MAP[tolerance]}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
