import { useState } from 'react';

export interface ActionButtonsProps {
  readonly heading?: string;
  readonly serial?: string;
  readonly sealLabel?: string;
  readonly quillLabel?: string;
  readonly className?: string;
  readonly onSeal?: (count: number) => void;
}

const STYLES = `
.k24-wax-root,
.k24-wax-root *,
.k24-wax-root *::before,
.k24-wax-root *::after {
  box-sizing: border-box;
}
.k24-wax-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-wax-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 13px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
}
.k24-wax-heading {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k24-text, #231a12);
}
.k24-wax-serial {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-gold-ink, #75520e);
}
.k24-wax-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k24-wax-btn {
  position: relative;
  appearance: none;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13px;
  font-weight: 700;
  padding: 9px 14px;
  border-radius: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: transform 160ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1)), background-color 160ms ease, box-shadow 160ms ease;
}
.k24-wax-btn:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-wax-btn:active {
  transform: translateY(1px) scale(0.985);
}
.k24-wax-seal {
  border: 1px solid var(--k24-accent-deep, #6e1b13);
  background-color: var(--k24-accent, #8f251b);
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 224, 210, 0.25),
    0 7px 14px -8px rgba(110, 27, 19, 0.65);
}
.k24-wax-seal:hover {
  background-color: var(--k24-accent-deep, #6e1b13);
  transform: translateY(-1px);
}
.k24-wax-count {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 2px;
  background-color: var(--k24-gold-leaf, #c49a38);
  color: var(--k24-text, #231a12);
}
.k24-wax-lapis {
  border: 1px solid var(--k24-lapis, #243b6b);
  background-color: var(--k24-lapis, #243b6b);
  color: #ffffff;
  box-shadow:
    inset 0 0 0 2px rgba(196, 154, 56, 0.55),
    0 6px 12px -8px rgba(36, 59, 107, 0.55);
}
.k24-wax-lapis[aria-pressed="true"] {
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-lapis, #243b6b);
}
.k24-wax-quill {
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--k24-accent, #8f251b);
  padding-left: 8px;
  padding-right: 8px;
}
.k24-wax-quill::after {
  content: "";
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 5px;
  height: 1.5px;
  background-color: var(--k24-accent, #8f251b);
  transform: scaleX(0.32);
  transform-origin: left center;
  transition: transform 220ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-wax-quill:hover::after,
.k24-wax-quill:focus-visible::after {
  transform: scaleX(1);
}
.k24-wax-ledger {
  margin-top: 13px;
  padding: 9px 11px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-left: 3px solid var(--k24-accent, #8f251b);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}
.k24-wax-status {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--k24-text, #231a12);
  font-weight: 600;
}
.k24-wax-badge {
  flex-shrink: 0;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-lapis, #243b6b);
}
@media (max-width: 420px) {
  .k24-wax-root {
    padding: 12px 10px;
  }
  .k24-wax-btn {
    font-size: 12px;
    padding: 8px 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-wax-root,
  .k24-wax-root *,
  .k24-wax-root *::before,
  .k24-wax-root *::after {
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
  heading = '圣咏抄本馆 · 火漆钤封台',
  serial = 'ANNO DOMINI 1348',
  sealLabel = '钤印火漆',
  quillLabel = '添写朱砂边注 →',
  className = '',
  onSeal,
}: ActionButtonsProps = {}) {
  const [sealCount, setSealCount] = useState<number>(1);
  const [sealed, setSealed] = useState<boolean>(false);
  const [marginalia, setMarginalia] = useState<number>(0);
  const [status, setStatus] = useState<string>('请轻按火漆章或切换羊皮卷宗封存态');

  const padSeal = sealCount < 10 ? `0${sealCount}` : String(sealCount);

  return (
    <div className={`k24-codex-root k24-wax-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k24-wax-header">
        <span className="k24-wax-heading">{heading}</span>
        <span className="k24-wax-serial">{serial}</span>
      </div>

      <div className="k24-wax-row">
        <button
          type="button"
          className="k24-wax-btn k24-wax-seal"
          onClick={() => {
            const next = sealCount + 1;
            const nextPad = next < 10 ? `0${next}` : String(next);
            setSealCount(next);
            setStatus(`已压印威尼斯绯红蜂蜡封缄 #${nextPad} · 纹章清晰`);
            if (onSeal) onSeal(next);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 1.8l2 1.6 2.6-.3 1 2.4 2.3 1.2-.5 2.5 1.3 2.2-1.8 1.9.1 2.6-2.5.8-1.4 2.2-2.5-.7-2.2 1.1-1.7-1.9-2.6-.1-.6-2.5-2-1.6.9-2.4-1-2.4 2.1-1.5.4-2.5 2.5-.6L7.9 2l2.1-.2Z"
              fill="#c49a38"
              stroke="#6e1b13"
              strokeWidth="1"
            />
            <circle cx="10" cy="10" r="3.6" fill="#8f251b" />
          </svg>
          <span>{sealLabel}</span>
          <span className="k24-wax-count">#{padSeal}</span>
        </button>

        <button
          type="button"
          className="k24-wax-btn k24-wax-lapis"
          aria-pressed={sealed}
          onClick={() => {
            const next = !sealed;
            setSealed(next);
            setStatus(
              next
                ? '抄本已扣合铜锁归入恒湿库房（48% RH）'
                : '铜扣已启封，现可平展羊皮对开叶检视',
            );
          }}
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="4" y="9" width="12" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M6.8 9V6.5a3.2 3.2 0 1 1 6.4 0V9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span>{sealed ? '封存卷宗' : '查阅抄本'}</span>
        </button>

        <button
          type="button"
          className="k24-wax-btn k24-wax-quill"
          onClick={() => {
            const next = marginalia + 1;
            setMarginalia(next);
            setStatus(`鹅毛笔已于卷边补录第 ${next} 条朱砂考据注记`);
          }}
        >
          <span>{quillLabel}</span>
        </button>
      </div>

      <div className="k24-wax-ledger" role="status" aria-live="polite">
        <span className="k24-wax-status">{status}</span>
        <span className="k24-wax-badge">{sealed ? 'SEALED VAULT' : 'OPEN FOLIO'}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
