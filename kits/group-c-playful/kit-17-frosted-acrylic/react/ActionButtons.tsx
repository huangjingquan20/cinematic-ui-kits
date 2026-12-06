import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface ActionButtonsProps {
  title?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  etchLabel?: string;
  defaultBacklightOn?: boolean;
  onAction?: (actionId: 'primary' | 'secondary' | 'latch' | 'etch', detail: string) => void;
  className?: string;
}

const STYLES = `
.k17-key-root,
.k17-key-root *,
.k17-key-root *::before,
.k17-key-root *::after {
  box-sizing: border-box;
}
.k17-key-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 16px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(155deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.11);
}
[data-canvas-theme="dark"] .k17-key-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-key-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
}
.k17-key-label {
  font-weight: 700;
  color: var(--k17-text, #182234);
  letter-spacing: 0.02em;
}
.k17-key-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.k17-key-btn {
  position: relative;
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 11px 12px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  overflow: hidden;
  transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-key-primary {
  border: 1px solid var(--k17-accent-deep, #3730a3);
  color: #ffffff;
  background:
    radial-gradient(circle at var(--k17-glint, 18%) 20%, rgba(255, 255, 255, 0.34), transparent 52%),
    linear-gradient(180deg, #5b53ec 0%, var(--k17-accent, #4f46e5) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 3px 0 var(--k17-accent-deep, #3730a3), 0 8px 16px rgba(79, 70, 229, 0.28);
}
.k17-key-primary:hover { filter: brightness(1.04); }
.k17-key-primary:active,
.k17-key-primary[data-k17-flash="1"] {
  transform: translateY(3px);
  box-shadow: inset 0 1px 2px rgba(24, 34, 52, 0.26), 0 0 0 var(--k17-accent-deep, #3730a3);
}
.k17-key-satin {
  border: 1px solid var(--k17-edge, #c9d6e5);
  color: var(--k17-text, #182234);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, var(--k17-bg, #e9eff5) 100%);
  box-shadow: inset 1px 1px 0 #ffffff, inset -1px -1px 0 rgba(182, 198, 217, 0.55), 0 3px 0 var(--k17-edge, #c9d6e5), 0 4px 0 var(--k17-edge-shadow, #b6c6d9), 0 8px 14px rgba(24, 34, 52, 0.08);
}
.k17-key-satin:hover { border-color: var(--k17-accent, #4f46e5); }
.k17-key-satin:active { transform: translateY(3px); box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.14); }
.k17-key-latch {
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  color: var(--k17-text, #182234);
  background: linear-gradient(180deg, #d7e1ec 0%, var(--k17-well, #dde6f0) 100%);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.12), inset 0 -1px 0 rgba(255, 255, 255, 0.9);
}
.k17-key-latch-bar {
  width: 14px;
  height: 5px;
  border-radius: 3px;
  background: var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 1px 2px rgba(24, 34, 52, 0.22);
  transition: background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-key-latch[aria-pressed="true"] {
  color: var(--k17-accent-deep, #3730a3);
  border-color: rgba(79, 70, 229, 0.45);
  background: linear-gradient(180deg, #cfd9ec 0%, #dfe7f7 100%);
  box-shadow: inset 0 3px 6px rgba(55, 48, 163, 0.18), inset 0 -1px 0 rgba(255, 255, 255, 0.92);
}
.k17-key-latch[aria-pressed="true"] .k17-key-latch-bar {
  background: var(--k17-accent, #4f46e5);
  box-shadow: 0 0 8px rgba(79, 70, 229, 0.55);
}
.k17-key-etch {
  border: 1px dashed var(--k17-cyan-etch, #0c627a);
  color: var(--k17-cyan-etch, #0c627a);
  background: rgba(245, 248, 252, 0.72);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.85);
}
.k17-key-etch:hover { background: rgba(12, 98, 122, 0.08); border-style: solid; }
.k17-key-etch:active { transform: translateY(1px); }
.k17-key-readout {
  margin-top: 12px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.09);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
  min-width: 0;
}
.k17-key-readout-msg {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-key-readout-msg strong { color: var(--k17-text, #182234); }
.k17-key-count {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-mint-status, #046c4e);
  background: rgba(4, 108, 78, 0.09);
  border: 1px solid rgba(4, 108, 78, 0.24);
  padding: 2px 7px;
  border-radius: 5px;
}
.k17-key-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (max-width: 390px) {
  .k17-key-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .k17-key-root,
  .k17-key-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function ActionButtons({
  title = 'K17 浮雕按键阵列',
  primaryLabel = '预约激光打样',
  secondaryLabel = '加入试片清单',
  etchLabel = '导出 CAD 尺寸',
  defaultBacklightOn = false,
  onAction,
  className,
}: ActionButtonsProps) {
  const [glintPct, setGlintPct] = useState<number>(18);
  const [flashing, setFlashing] = useState<boolean>(false);
  const [backlightOn, setBacklightOn] = useState<boolean>(defaultBacklightOn);
  const [opsCount, setOpsCount] = useState<number>(0);
  const [message, setMessage] = useState<string>('等待浮雕按键触发');
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const record = (id: 'primary' | 'secondary' | 'latch' | 'etch', text: string) => {
    setOpsCount((c) => c + 1);
    setMessage(text);
    if (onAction) onAction(id, text);
  };

  const handlePrimaryMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0) {
      const next = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
      setGlintPct(Number(next.toFixed(1)));
    }
  };

  const handlePrimaryClick = () => {
    setFlashing(true);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setFlashing(false);
      flashTimerRef.current = null;
    }, 140);
    record('primary', '已排入激光打样工位 #04');
  };

  const handleLatchClick = () => {
    const next = !backlightOn;
    setBacklightOn(next);
    record('latch', next ? '4000K 侧边导光槽已锁定开启' : '侧边导光槽已断开');
  };

  const primaryStyle = { '--k17-glint': `${glintPct}%` } as CSSProperties;

  return (
    <div className={className ? `k17-key-root ${className}` : 'k17-key-root'}>
      <style>{STYLES}</style>
      <div className="k17-key-bar">
        <span className="k17-key-label">{title}</span>
        <span>行程 3.0mm · 无弹跳定位</span>
      </div>

      <div className="k17-key-grid">
        <button
          type="button"
          className="k17-key-btn k17-key-primary"
          data-k17-flash={flashing ? '1' : undefined}
          style={primaryStyle}
          onPointerMove={handlePrimaryMove}
          onClick={handlePrimaryClick}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k17-key-btn k17-key-satin"
          onClick={() => record('secondary', 'PMMA 8mm 试片已加入清单')}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="2.5" y="3.5" width="11" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
            <path d="M5.5 8h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span>{secondaryLabel}</span>
        </button>

        <button
          type="button"
          className="k17-key-btn k17-key-latch"
          aria-pressed={backlightOn}
          onClick={handleLatchClick}
        >
          <span className="k17-key-latch-bar" aria-hidden="true" />
          <span>{backlightOn ? '背光导槽：开' : '背光导槽：关'}</span>
        </button>

        <button
          type="button"
          className="k17-key-btn k17-key-etch"
          onClick={() => record('etch', 'DXF 倒角公差图（±0.05mm）就绪')}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 12.5h10M8 2.5v7m0 0-2.5-2.5M8 9.5l2.5-2.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{etchLabel}</span>
        </button>
      </div>

      <div className="k17-key-readout" aria-live="polite">
        <span className="k17-key-readout-msg">
          指令反馈：<strong>{message}</strong>
        </span>
        <span className="k17-key-count">OPS {String(opsCount).padStart(2, '0')}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
