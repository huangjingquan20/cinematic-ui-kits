import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  initialFrame?: number;
  onShutterClick?: (frame: number) => void;
  onSecondaryClick?: () => void;
  className?: string;
}

const EV_STEPS = ['EV -0.3', 'EV +0.0', 'EV +0.3', 'EV +0.7'];

const STYLES = `
.k20-btn-root,
.k20-btn-root *,
.k20-btn-root *::before,
.k20-btn-root *::after {
  box-sizing: border-box;
}
.k20-btn-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-shutter-plate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
  color: var(--k20-text-muted, #b5a28f);
}
.k20-shutter-counter {
  padding: 2px 7px;
  background: #1a1512;
  border: 1px solid rgba(232, 156, 74, 0.35);
  border-radius: 3px;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.42);
}
.k20-shutter-deck {
  padding: 16px 14px 14px;
  background:
    radial-gradient(120% 90% at 18% 0%, rgba(245, 158, 11, 0.08), transparent 60%),
    var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k20-shutter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k20-btn-shutter {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px 9px 10px;
  background: linear-gradient(180deg, #2d2620 0%, #191512 100%);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid var(--k20-accent, #e89c4a);
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  overflow: hidden;
  box-shadow: inset 0 1px 0 rgba(243, 233, 220, 0.14), 0 8px 18px -10px rgba(245, 158, 11, 0.45);
  transition: transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    box-shadow 180ms ease;
}
.k20-btn-shutter::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 20%, rgba(245, 158, 11, 0.24) 48%, rgba(201, 64, 48, 0.14) 56%, transparent 80%);
  transform: translateX(-110%);
  transition: transform 420ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
  pointer-events: none;
}
.k20-btn-shutter:hover::before { transform: translateX(110%); }
.k20-btn-shutter:active {
  transform: translateY(1.5px) scale(0.985);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.7);
}
.k20-btn-shutter[data-flash="true"] { animation: k20-shutter-flash 180ms ease-out; }
@keyframes k20-shutter-flash {
  0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.72), inset 0 0 16px rgba(245, 158, 11, 0.45); }
  100% { box-shadow: 0 0 0 10px rgba(245, 158, 11, 0), inset 0 1px 0 rgba(243, 233, 220, 0.14); }
}
.k20-collar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 2px solid var(--k20-safelight, #c94030);
  box-shadow: 0 0 10px rgba(201, 64, 48, 0.45);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.k20-iris-svg {
  width: 16px;
  height: 16px;
  color: var(--k20-accent, #e89c4a);
  transition: transform 220ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k20-btn-shutter:hover .k20-iris-svg { transform: rotate(30deg); }
.k20-btn-shutter:active .k20-iris-svg { transform: rotate(55deg) scale(0.92); }
.k20-btn-brass {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid var(--k20-brass, #c89b54);
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  transition: transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    border-color 180ms ease;
}
.k20-btn-brass::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(90px circle at var(--k20-mx, 50%) var(--k20-my, 50%), rgba(245, 158, 11, 0.25), transparent 68%),
    radial-gradient(150px circle at var(--k20-mx, 50%) var(--k20-my, 50%), rgba(201, 64, 48, 0.14), transparent 72%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms ease;
}
.k20-btn-brass:hover::before { opacity: 1; }
.k20-btn-brass[aria-pressed="true"] {
  border-color: var(--k20-halation, #f59e0b);
  color: var(--k20-accent, #e89c4a);
}
.k20-btn-brass:active {
  transform: translateY(1.5px) scale(0.985);
}
.k20-btn-label { position: relative; z-index: 1; }
.k20-btn-ev,
.k20-btn-ghost,
.k20-btn-icon {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text-muted, #b5a28f);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.16));
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 160ms ease, color 160ms ease, transform 140ms ease;
}
.k20-btn-ev {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  color: var(--k20-accent, #e89c4a);
  border-color: rgba(232, 156, 74, 0.34);
  font-variant-numeric: tabular-nums;
}
.k20-btn-ev:hover,
.k20-btn-ghost:hover,
.k20-btn-icon:hover {
  border-color: var(--k20-accent, #e89c4a);
  color: var(--k20-text, #f3e9dc);
}
.k20-btn-ghost[aria-pressed="true"],
.k20-btn-icon[aria-pressed="true"] {
  border-color: var(--k20-halation, #f59e0b);
  background: rgba(245, 158, 11, 0.14);
  color: var(--k20-text, #f3e9dc);
}
.k20-lever-svg {
  width: 14px;
  height: 14px;
  transition: transform 220ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k20-btn-icon[aria-pressed="true"] .k20-lever-svg {
  transform: rotate(32deg);
  color: var(--k20-accent, #e89c4a);
}
.k20-shutter-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 11px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  border-left: 2px solid var(--k20-safelight, #c94030);
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 12px;
  color: var(--k20-text, #f3e9dc);
}
.k20-shutter-tele {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k20-accent, #e89c4a);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.k20-btn-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-btn-root *,
  .k20-btn-root *::before,
  .k20-btn-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '释放快门 · 立即冲印',
  secondaryLabel = '预约 ECN-2 暗房',
  initialFrame = 24,
  onShutterClick,
  onSecondaryClick,
  className = '',
}: ActionButtonsProps) {
  const [frame, setFrame] = useState(initialFrame);
  const [flash, setFlash] = useState(false);
  const [booked, setBooked] = useState(false);
  const [evIdx, setEvIdx] = useState(1);
  const [meter, setMeter] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [status, setStatus] = useState('机械快门待命 · 轻按释放曝光');
  const [brassPos, setBrassPos] = useState({ x: '50%', y: '50%' });
  const flashTimerRef = useRef<number | null>(null);
  const flashRafRef1 = useRef<number | null>(null);
  const flashRafRef2 = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (flashRafRef1.current !== null) cancelAnimationFrame(flashRafRef1.current);
      if (flashRafRef2.current !== null) cancelAnimationFrame(flashRafRef2.current);
    };
  }, []);

  const scheduleFlashReset = () => {
    flashTimerRef.current = window.setTimeout(() => {
      setFlash(false);
      flashTimerRef.current = null;
    }, 220);
  };

  const handleShutter = () => {
    const nextFrame = frame >= 36 ? 1 : frame + 1;
    setFrame(nextFrame);
    setStatus(`快门已释放 · EXP ${nextFrame}A 曝光记录`);
    onShutterClick?.(nextFrame);

    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (flashRafRef1.current !== null) {
      cancelAnimationFrame(flashRafRef1.current);
      flashRafRef1.current = null;
    }
    if (flashRafRef2.current !== null) {
      cancelAnimationFrame(flashRafRef2.current);
      flashRafRef2.current = null;
    }

    if (flash) {
      setFlash(false);
      flashRafRef1.current = requestAnimationFrame(() => {
        flashRafRef1.current = null;
        flashRafRef2.current = requestAnimationFrame(() => {
          flashRafRef2.current = null;
          setFlash(true);
          scheduleFlashReset();
        });
      });
    } else {
      setFlash(true);
      scheduleFlashReset();
    }
  };

  const handleBrassMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setBrassPos({
      x: `${(e.clientX - rect.left).toFixed(1)}px`,
      y: `${(e.clientY - rect.top).toFixed(1)}px`,
    });
  };

  const brassStyle = {
    '--k20-mx': brassPos.x,
    '--k20-my': brassPos.y,
  } as CSSProperties;

  const activeEv = EV_STEPS[evIdx] ?? 'EV +0.0';

  return (
    <div className={`k20-btn-root ${className}`.trim()} data-k20-buttons="">
      <style>{STYLES}</style>
      <div className="k20-shutter-plate">
        <span>SHUTTER · 1/125s · ISO 400</span>
        <span className="k20-shutter-counter">EXP {frame}A</span>
      </div>

      <div className="k20-shutter-deck">
        <div className="k20-shutter-row">
          <button
            type="button"
            className="k20-btn-shutter"
            data-flash={flash ? 'true' : 'false'}
            onClick={handleShutter}
          >
            <span className="k20-collar" aria-hidden="true">
              <svg className="k20-iris-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="9" />
                <path
                  d="M14.5 3.5 9.2 12.2M20.2 8.2 10.5 11.4M19.5 16.5 12.8 9.8M9.5 20.5 14.8 11.8M3.8 15.8 13.5 12.6M4.5 7.5 11.2 14.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="k20-btn-label">{primaryLabel}</span>
          </button>

          <button
            type="button"
            className="k20-btn-brass"
            style={brassStyle}
            aria-pressed={booked}
            onPointerMove={handleBrassMove}
            onClick={() => {
              const next = !booked;
              setBooked(next);
              setStatus(next ? '已锁定 41.1°C 电影除碳冲印排期' : '已取消暗房冲印预约');
              onSecondaryClick?.();
            }}
          >
            <span className="k20-btn-label">{booked ? '已预约 ECN-2 ✓' : secondaryLabel}</span>
          </button>
        </div>

        <div className="k20-shutter-row">
          <button
            type="button"
            className="k20-btn-ev"
            aria-label="切换曝光补偿档位"
            onClick={() => {
              const nextIdx = (evIdx + 1) % EV_STEPS.length;
              const nextEv = EV_STEPS[nextIdx] ?? 'EV +0.0';
              setEvIdx(nextIdx);
              setStatus(`曝光补偿拨盘调整至 ${nextEv}`);
            }}
          >
            <span>{activeEv}</span>
          </button>

          <button
            type="button"
            className="k20-btn-ghost"
            aria-pressed={meter}
            onClick={() => {
              const next = !meter;
              setMeter(next);
              setStatus(next ? '旁轴点测光锁定：高光保留 14 档宽容度' : '已关闭测光预览框线');
            }}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="10" cy="10" r="6.5" />
              <path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3" strokeLinecap="round" />
            </svg>
            <span>测光预览</span>
          </button>

          <button
            type="button"
            className="k20-btn-icon"
            aria-pressed={advanced}
            onClick={() => {
              const next = !advanced;
              setAdvanced(next);
              setStatus(next ? '卷片扳手上弦完成，可触发下一帧' : '片盒复位待命');
            }}
          >
            <svg className="k20-lever-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="7" cy="10" r="3.5" />
              <path d="M10 8.5 17 5.5" strokeLinecap="round" />
            </svg>
            <span>{advanced ? '已过片就绪' : '过片 36 EXP'}</span>
          </button>
        </div>

        <div className="k20-shutter-status" role="status" aria-live="polite">
          <span>{status}</span>
          <span className="k20-shutter-tele">5219 · {activeEv}</span>
        </div>
      </div>
    </div>
  );
}

export default ActionButtons;
