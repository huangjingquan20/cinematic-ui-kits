import { useState } from 'react';

export interface ActionButtonsProps {
  shutterLabel?: string;
  easelLabel?: string;
  defaultGradeIndex?: number;
  defaultPicked?: boolean;
  onExpose?: (count: number) => void;
  onGradeChange?: (gradeLabel: string, index: number) => void;
  onPickToggle?: (picked: boolean, totalPicks: number) => void;
}

const GRADES = [
  { label: 'GRADE 2', gamma: 'GAMMA 0.92 · SOFT', shade: '#686862' },
  { label: 'GRADE 3', gamma: 'GAMMA 1.15 · STD', shade: '#383834' },
  { label: 'GRADE 4', gamma: 'GAMMA 1.48 · HARD', shade: '#1f1f1d' },
  { label: 'GRADE 5', gamma: 'GAMMA 1.85 · D-MAX', shade: '#111111' },
] as const;

const STYLES = `
.k12-act-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 16px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-act-root *, .k12-act-root *::before, .k12-act-root *::after {
  box-sizing: border-box;
}
.k12-act-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k12-muted, #52524e);
  flex-wrap: wrap;
}
.k12-act-tag {
  color: var(--k12-accent, #111111);
  font-weight: 700;
  letter-spacing: 0.1em;
}
.k12-act-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k12-act-shutter, .k12-act-grade, .k12-act-easel {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 0;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.k12-act-shutter:focus-visible, .k12-act-grade:focus-visible, .k12-act-easel:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 3px;
}
.k12-act-shutter {
  padding: 11px 18px;
  border: 2px solid var(--k12-accent, #111111);
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
  overflow: hidden;
  transition: transform 0.16s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-act-shutter:active { transform: translateY(1px); }
.k12-act-curtain {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 51%;
  background-color: rgba(251, 251, 249, 0.18);
  pointer-events: none;
  transition: transform 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-act-curtain-l { left: 0; transform: translate3d(-102%, 0, 0); }
.k12-act-curtain-r { right: 0; transform: translate3d(102%, 0, 0); }
.k12-act-shutter:hover .k12-act-curtain-l { transform: translate3d(-65%, 0, 0); }
.k12-act-shutter:hover .k12-act-curtain-r { transform: translate3d(65%, 0, 0); }
.k12-act-flash {
  position: absolute;
  inset: 0;
  background-color: #fbfbf9;
  opacity: 0;
  pointer-events: none;
}
.k12-act-flash[data-fire='1'] {
  animation: k12-act-snap 0.28s ease-out forwards;
}
@keyframes k12-act-snap {
  0% { opacity: 0.55; }
  100% { opacity: 0; }
}
.k12-act-grade {
  padding: 10px 14px;
  border: 2px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}
.k12-act-grade:hover { background-color: var(--k12-surface-recessed, #e7e7e2); }
.k12-act-grade:active { transform: translateY(1px); }
.k12-act-grade-pip {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 1px solid var(--k12-accent, #111111);
}
.k12-act-easel {
  padding: 10px 14px;
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--k12-accent, #111111);
  transition: background-color 0.18s ease, transform 0.14s ease;
}
.k12-act-easel:hover { background-color: rgba(17, 17, 17, 0.05); }
.k12-act-easel:active { transform: translateY(1px); }
.k12-act-corner {
  position: absolute;
  width: 7px;
  height: 7px;
  border-color: var(--k12-accent, #111111);
  border-style: solid;
  transition: transform 0.2s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
  pointer-events: none;
}
.k12-act-c1 { top: 2px; left: 2px; border-width: 1.5px 0 0 1.5px; }
.k12-act-c2 { top: 2px; right: 2px; border-width: 1.5px 1.5px 0 0; }
.k12-act-c3 { bottom: 2px; left: 2px; border-width: 0 0 1.5px 1.5px; }
.k12-act-c4 { bottom: 2px; right: 2px; border-width: 0 1.5px 1.5px 0; }
.k12-act-easel:hover .k12-act-c1 { transform: translate(2px, 2px); }
.k12-act-easel:hover .k12-act-c2 { transform: translate(-2px, 2px); }
.k12-act-easel:hover .k12-act-c3 { transform: translate(2px, -2px); }
.k12-act-easel:hover .k12-act-c4 { transform: translate(-2px, -2px); }
.k12-act-strip {
  margin-top: 12px;
  padding: 8px 10px;
  background-color: var(--k12-surface, #fbfbf9);
  border: 1px solid var(--k12-border, #d0d0ca);
  border-left: 3px solid var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k12-text, #151514);
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k12-act-contrast { color: var(--k12-muted, #52524e); }
@media (max-width: 440px) {
  .k12-act-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-act-root *, .k12-act-root *::before, .k12-act-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k12-act-flash { animation: none !important; }
}
`;

function clampGrade(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.min(Math.max(0, Math.trunc(raw)), GRADES.length - 1);
}

export function ActionButtons({
  shutterLabel = '开始显影印相',
  easelLabel = '标记选片',
  defaultGradeIndex = 1,
  defaultPicked = false,
  onExpose,
  onGradeChange,
  onPickToggle,
}: ActionButtonsProps = {}) {
  const [gradeIdx, setGradeIdx] = useState(() => clampGrade(defaultGradeIndex));
  const [picked, setPicked] = useState(Boolean(defaultPicked));
  const [pickCount, setPickCount] = useState(() => (defaultPicked ? 1 : 0));
  const [exposures, setExposures] = useState(0);
  const [status, setStatus] = useState('待命 · 放大机焦平面已校准');

  const currentGrade = GRADES[gradeIdx] ?? GRADES[1];

  const handleExpose = () => {
    const next = exposures + 1;
    setExposures(next);
    setStatus(`第 ${next} 次试条曝光完成 · 显影 120s`);
    onExpose?.(next);
  };

  const handleGradeStep = () => {
    const nextIdx = (gradeIdx + 1) % GRADES.length;
    const nextGrade = GRADES[nextIdx] ?? GRADES[0];
    setGradeIdx(nextIdx);
    setStatus(`切换多反差滤镜至 ${nextGrade.label}`);
    onGradeChange?.(nextGrade.label, nextIdx);
  };

  const handlePick = () => {
    const next = !picked;
    const nextTotal = next ? pickCount + 1 : pickCount;
    setPicked(next);
    setPickCount(nextTotal);
    setStatus(next ? '已用腊笔框选当前接触样片' : '已撤销当前选片标记');
    onPickToggle?.(next, nextTotal);
  };

  return (
    <div className="k12-act-root">
      <style>{STYLES}</style>
      <div className="k12-act-top">
        <span className="k12-act-tag">PROOF-STRIP ACTUATORS</span>
        <span>选片标记 {pickCount} 帧</span>
      </div>

      <div className="k12-act-group">
        <button type="button" className="k12-act-shutter" onClick={handleExpose}>
          <span className="k12-act-curtain k12-act-curtain-l" aria-hidden="true" />
          <span className="k12-act-curtain k12-act-curtain-r" aria-hidden="true" />
          <span
            key={exposures}
            className="k12-act-flash"
            data-fire={exposures > 0 ? '1' : '0'}
            aria-hidden="true"
          />
          <span>{shutterLabel}</span>
        </button>

        <button type="button" className="k12-act-grade" onClick={handleGradeStep}>
          <span
            className="k12-act-grade-pip"
            style={{ backgroundColor: currentGrade.shade }}
            aria-hidden="true"
          />
          <span>滤镜 · {currentGrade.label}</span>
        </button>

        <button
          type="button"
          className="k12-act-easel"
          aria-pressed={picked}
          onClick={handlePick}
        >
          <span className="k12-act-corner k12-act-c1" aria-hidden="true" />
          <span className="k12-act-corner k12-act-c2" aria-hidden="true" />
          <span className="k12-act-corner k12-act-c3" aria-hidden="true" />
          <span className="k12-act-corner k12-act-c4" aria-hidden="true" />
          <span>{picked ? '已标记选片' : easelLabel}</span>
        </button>
      </div>

      <div className="k12-act-strip">
        <span aria-live="polite">{status}</span>
        <span className="k12-act-contrast">{currentGrade.gamma}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
