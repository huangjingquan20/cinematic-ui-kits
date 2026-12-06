import React, { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  className?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  onGhostClick?: () => void;
}

type K07CssVars = React.CSSProperties & Record<`--k07-${string}`, string | number>;

const STYLES = `
.k07-btn-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-btn-stage, .k07-btn-stage *, .k07-btn-stage *::before, .k07-btn-stage *::after { box-sizing: border-box; }
.k07-btn-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-btn-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-btn-live-delta { color: var(--k07-text); }
.k07-btn-group { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; }
.k07-btn-primary { position: relative; overflow: hidden; appearance: none; border: 1px solid var(--k07-accent); background: var(--k07-accent); color: #ffffff; padding: 10px 16px; font-family: var(--k07-font-sans); font-size: 13px; font-weight: 600; letter-spacing: 0.02em; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; transition: border-color 220ms var(--k07-ease), transform 120ms var(--k07-ease); }
.k07-btn-primary::before { content: ""; position: absolute; inset: 0; background: var(--k07-border-strong); transform: scaleX(0); transform-origin: left center; transition: transform 220ms var(--k07-ease); z-index: 0; }
.k07-btn-primary:hover::before, .k07-btn-primary:focus-visible::before { transform: scaleX(1); }
.k07-btn-primary:hover { border-color: var(--k07-border-strong); }
.k07-btn-primary:active { transform: translateY(1px); }
.k07-btn-primary.k07-is-confirmed { border-color: var(--k07-border-strong); background: var(--k07-border-strong); }
.k07-btn-primary > span { position: relative; z-index: 1; }
.k07-btn-tag { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; opacity: 0.86; padding-left: 8px; border-left: 1px solid rgba(255, 255, 255, 0.35); }
.k07-btn-secondary { position: relative; appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 10px 16px; font-family: var(--k07-font-sans); font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 9px; transform: translate3d(var(--k07-mx, 0px), var(--k07-my, 0px), 0); transition: transform 180ms var(--k07-ease), background-color 180ms var(--k07-ease); }
.k07-btn-secondary:hover { background: var(--k07-surface-alt); }
.k07-btn-secondary:active { transform: translate3d(var(--k07-mx, 0px), calc(var(--k07-my, 0px) + 1px), 0); }
.k07-btn-secondary-code { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-accent); font-weight: 700; }
.k07-btn-tick { position: absolute; width: 6px; height: 6px; pointer-events: none; transition: transform 200ms var(--k07-ease), opacity 200ms var(--k07-ease); opacity: 0.55; }
.k07-btn-tick-tl { top: -1px; left: -1px; border-top: 2px solid var(--k07-accent); border-left: 2px solid var(--k07-accent); }
.k07-btn-tick-tr { top: -1px; right: -1px; border-top: 2px solid var(--k07-accent); border-right: 2px solid var(--k07-accent); }
.k07-btn-tick-bl { bottom: -1px; left: -1px; border-bottom: 2px solid var(--k07-accent); border-left: 2px solid var(--k07-accent); }
.k07-btn-tick-br { bottom: -1px; right: -1px; border-bottom: 2px solid var(--k07-accent); border-right: 2px solid var(--k07-accent); }
.k07-btn-secondary:hover .k07-btn-tick-tl, .k07-btn-secondary:focus-visible .k07-btn-tick-tl { transform: translate(-3px, -3px); opacity: 1; }
.k07-btn-secondary:hover .k07-btn-tick-tr, .k07-btn-secondary:focus-visible .k07-btn-tick-tr { transform: translate(3px, -3px); opacity: 1; }
.k07-btn-secondary:hover .k07-btn-tick-bl, .k07-btn-secondary:focus-visible .k07-btn-tick-bl { transform: translate(-3px, 3px); opacity: 1; }
.k07-btn-secondary:hover .k07-btn-tick-br, .k07-btn-secondary:focus-visible .k07-btn-tick-br { transform: translate(3px, 3px); opacity: 1; }
.k07-btn-ghost { position: relative; appearance: none; border: 0; background: transparent; color: var(--k07-text); padding: 9px 4px; font-family: var(--k07-font-sans); font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; }
.k07-btn-ghost::after { content: ""; position: absolute; left: 0; right: 0; bottom: 2px; height: 1.5px; background: var(--k07-accent); transform: scaleX(0); transform-origin: left center; transition: transform 200ms var(--k07-ease); }
.k07-btn-ghost:hover::after, .k07-btn-ghost:focus-visible::after { transform: scaleX(1); }
.k07-btn-ghost-fig { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); }
.k07-btn-ghost-arrow { width: 14px; height: 14px; transition: transform 200ms var(--k07-ease), color 200ms var(--k07-ease); }
.k07-btn-ghost:hover .k07-btn-ghost-arrow { transform: translateX(5px); color: var(--k07-accent); }
.k07-btn-strip { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 11px; background: var(--k07-surface); border: 1px solid var(--k07-border); margin-bottom: 10px; }
.k07-btn-strip-controls { display: inline-flex; align-items: center; gap: 8px; }
.k07-btn-cal { appearance: none; border: 1px solid var(--k07-border); background: var(--k07-bg); color: var(--k07-text); padding: 5px 10px; font-family: var(--k07-font-mono); font-size: 11px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; transition: border-color 160ms var(--k07-ease), background-color 160ms var(--k07-ease); }
.k07-btn-cal[aria-pressed="true"] { border-color: var(--k07-border-strong); background: var(--k07-surface); }
.k07-btn-led { width: 6px; height: 6px; background: var(--k07-muted); display: inline-block; transition: background-color 160ms var(--k07-ease); }
.k07-btn-cal[aria-pressed="true"] .k07-btn-led { background: var(--k07-accent); }
.k07-btn-reset { appearance: none; border: 1px solid var(--k07-border); background: var(--k07-surface); color: var(--k07-muted); padding: 5px 9px; font-family: var(--k07-font-mono); font-size: 11px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-btn-reset:hover { color: var(--k07-text); border-color: var(--k07-border-strong); }
.k07-btn-reset-icon { width: 12px; height: 12px; transition: transform 220ms var(--k07-ease); }
.k07-btn-spec-note { font-family: var(--k07-font-mono, ui-monospace, Menlo, Consolas, monospace); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted, #5a6270); }
.k07-btn-readout { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; background: var(--k07-surface); border: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; color: var(--k07-muted); }
.k07-btn-readout-act { color: var(--k07-text); font-weight: 600; }
.k07-btn-readout-cnt { color: var(--k07-accent); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .k07-btn-stage, .k07-btn-stage *, .k07-btn-stage *::before, .k07-btn-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  .k07-btn-secondary { transform: none !important; }
}
`;

export function ActionButtons({
  className = '',
  primaryLabel = '预约展厅导览',
  secondaryLabel = '下载规格蓝图',
  ghostLabel = '查阅全卷索引',
  onPrimaryClick,
  onSecondaryClick,
  onGhostClick,
}: ActionButtonsProps): React.ReactElement {
  const [confirmed, setConfirmed] = useState(false);
  const [calLocked, setCalLocked] = useState(false);
  const [count, setCount] = useState(0);
  const [resetDeg, setResetDeg] = useState(0);
  const [lastAction, setLastAction] = useState('待触发 · STANDBY');
  const [mag, setMag] = useState<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const confirmTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const record = (msg: string) => {
    setCount((c) => c + 1);
    setLastAction(msg);
  };

  const handlePrimary = () => {
    record(`${primaryLabel} · ZH-07`);
    setConfirmed(true);
    if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = window.setTimeout(() => {
      setConfirmed(false);
      confirmTimerRef.current = null;
    }, 1800);
    onPrimaryClick?.();
  };

  const handleSecondaryMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMag({
      x: Math.max(-5, Math.min(5, rx * 5)),
      y: Math.max(-3, Math.min(3, ry * 3)),
      active: true,
    });
  };

  const handleSecondaryLeave = () => {
    setMag({ x: 0, y: 0, active: false });
  };

  const formatSigned = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}`;
  const magStyle: K07CssVars = {
    '--k07-mx': `${mag.x.toFixed(2)}px`,
    '--k07-my': `${mag.y.toFixed(2)}px`,
  };

  return (
    <div className={['k07-root', 'k07-btn-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <div className="k07-btn-header">
        <span>ACTUATOR SPEC · FIG. 02</span>
        <span className="k07-btn-live-delta">
          EVT: {mag.active ? 'TRACK' : 'READY'} · Δ({formatSigned(mag.x)}, {formatSigned(mag.y)})
        </span>
      </div>

      <div className="k07-btn-group">
        <button
          type="button"
          className={confirmed ? 'k07-btn-primary k07-is-confirmed' : 'k07-btn-primary'}
          onClick={handlePrimary}
        >
          <span>{confirmed ? '已登记 · ZH-07 ✓' : primaryLabel}</span>
          <span className="k07-btn-tag">01</span>
        </button>

        <button
          type="button"
          className="k07-btn-secondary"
          style={magStyle}
          onPointerMove={handleSecondaryMove}
          onPointerLeave={handleSecondaryLeave}
          onClick={() => {
            record(`${secondaryLabel} · 1:20`);
            onSecondaryClick?.();
          }}
        >
          <span className="k07-btn-tick k07-btn-tick-tl" aria-hidden="true" />
          <span className="k07-btn-tick k07-btn-tick-tr" aria-hidden="true" />
          <span className="k07-btn-tick k07-btn-tick-bl" aria-hidden="true" />
          <span className="k07-btn-tick k07-btn-tick-br" aria-hidden="true" />
          <span>{secondaryLabel}</span>
          <span className="k07-btn-secondary-code">1:20</span>
        </button>

        <button
          type="button"
          className="k07-btn-ghost"
          onClick={() => {
            record(`${ghostLabel} · FIG.07`);
            onGhostClick?.();
          }}
        >
          <span className="k07-btn-ghost-fig">FIG.07</span>
          <span>{ghostLabel}</span>
          <svg className="k07-btn-ghost-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          </svg>
        </button>
      </div>

      <div className="k07-btn-strip">
        <div className="k07-btn-strip-controls">
          <button
            type="button"
            className="k07-btn-cal"
            aria-pressed={calLocked}
            onClick={() => {
              const next = !calLocked;
              setCalLocked(next);
              record(next ? '公差锁定已启用' : '公差锁定已解除');
            }}
          >
            <span className="k07-btn-led" aria-hidden="true" />
            <span>{calLocked ? '公差锁定: ON' : '公差锁定: OFF'}</span>
          </button>

          <button
            type="button"
            className="k07-btn-reset"
            aria-label="复位校准计数"
            onClick={() => {
              setCount(0);
              setCalLocked(false);
              setResetDeg((d) => d + 90);
              setLastAction('已复位 · STANDBY');
              setMag({ x: 0, y: 0, active: false });
            }}
          >
            <svg
              className="k07-btn-reset-icon"
              style={{ transform: `rotate(${resetDeg}deg)` }}
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path d="M7 1.5V12.5M1.5 7H12.5" stroke="currentColor" strokeWidth="1.4" />
              <rect x="4.5" y="4.5" width="5" height="5" stroke="currentColor" strokeWidth="1.1" />
            </svg>
            <span>复位</span>
          </button>
        </div>
        <span className="k07-btn-spec-note">DETENT 1.0PX · DIN 1451</span>
      </div>

      <div className="k07-btn-readout" aria-live="polite">
        <span className="k07-btn-readout-act">LAST: {lastAction}</span>
        <span className="k07-btn-readout-cnt">CNT: {String(count).padStart(2, '0')}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
