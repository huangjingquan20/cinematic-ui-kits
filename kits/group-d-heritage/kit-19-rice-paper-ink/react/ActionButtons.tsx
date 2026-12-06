import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  onAction?: (actionId: string) => void;
  className?: string;
}

const STYLES = `
.k19-btn-root,
.k19-btn-root *,
.k19-btn-root *::before,
.k19-btn-root *::after {
  box-sizing: border-box;
}
.k19-btn-root {
  position: relative;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 18px 16px 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px),
    repeating-linear-gradient(24deg, rgba(75, 99, 88, 0.014) 0 1px, transparent 1px 17px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-btn-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-btn-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k19-btn-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-btn-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k19-text, #1c1917);
}
.k19-btn-badge {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-muted, #625950);
  letter-spacing: 0.08em;
}
.k19-btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k19-btn-primary {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 16px 10px 12px;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: var(--k19-radius-md, 4px);
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(251, 248, 242, 0.28), 0 6px 16px -8px rgba(184, 50, 39, 0.55);
  overflow: hidden;
  transition: transform 180ms var(--k19-ease-seal, cubic-bezier(0.34, 1.32, 0.64, 1)),
    background-color 200ms ease,
    box-shadow 200ms ease;
}
.k19-btn-primary:hover {
  background: var(--k19-accent-deep, #94251c);
  transform: translateY(-1px);
  box-shadow: inset 0 1px 0 rgba(251, 248, 242, 0.34), 0 10px 22px -10px rgba(148, 37, 28, 0.65);
}
.k19-btn-primary:active {
  transform: translateY(1.5px) scale(0.985);
}
.k19-btn-chop {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-accent, #b83227);
  font-size: 12px;
  font-weight: 700;
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(184, 50, 39, 0.3);
  transform: rotate(-3deg);
  transition: transform 240ms var(--k19-ease-seal, cubic-bezier(0.34, 1.32, 0.64, 1));
}
.k19-btn-primary:hover .k19-btn-chop {
  transform: rotate(0deg) scale(1.04);
}
.k19-btn-halo {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(circle at center, rgba(251, 248, 242, 0.42), transparent 68%);
  opacity: 0;
  transform: scale(0.4);
  pointer-events: none;
}
.k19-btn-primary[data-stamped="true"] .k19-btn-halo {
  animation: k19-seal-ripple 520ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
@keyframes k19-seal-ripple {
  0% { opacity: 0.72; transform: scale(0.35); }
  100% { opacity: 0; transform: scale(1.85); }
}
.k19-btn-ink {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-text, #1c1917);
  border: 1px solid var(--k19-text, #1c1917);
  border-radius: var(--k19-radius-md, 4px);
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  cursor: pointer;
  overflow: hidden;
  transition: transform 180ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
.k19-btn-ink::before {
  content: "";
  position: absolute;
  left: var(--k19-mx, 50%);
  top: var(--k19-my, 50%);
  width: 190px;
  height: 190px;
  margin-left: -95px;
  margin-top: -95px;
  background: radial-gradient(circle, rgba(28, 25, 23, 0.16) 0%, rgba(75, 99, 88, 0.07) 44%, transparent 70%);
  transform: scale(0.3);
  opacity: 0;
  pointer-events: none;
  transition: transform 360ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)), opacity 260ms ease;
}
.k19-btn-ink:hover::before {
  transform: scale(1.1);
  opacity: 1;
}
.k19-btn-ink:active {
  transform: translateY(1px) scale(0.985);
}
.k19-btn-ink-label {
  position: relative;
  z-index: 1;
}
.k19-btn-celadon {
  position: relative;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  background: transparent;
  color: var(--k19-celadon, #4b6358);
  border: 1px solid rgba(75, 99, 88, 0.42);
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background-color 220ms ease, border-color 220ms ease;
}
.k19-btn-celadon::before,
.k19-btn-celadon::after {
  content: "";
  position: absolute;
  width: 7px;
  height: 7px;
  border-color: var(--k19-celadon, #4b6358);
  border-style: solid;
  transition: transform 240ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
  pointer-events: none;
}
.k19-btn-celadon::before {
  top: -1px;
  left: -1px;
  border-width: 1.5px 0 0 1.5px;
  transform: translate(-2px, -2px);
}
.k19-btn-celadon::after {
  right: -1px;
  bottom: -1px;
  border-width: 0 1.5px 1.5px 0;
  transform: translate(2px, 2px);
}
.k19-btn-celadon:hover {
  background: var(--k19-celadon-soft, rgba(75, 99, 88, 0.11));
  border-color: var(--k19-celadon, #4b6358);
}
.k19-btn-celadon:hover::before,
.k19-btn-celadon:hover::after {
  transform: translate(0, 0);
}
.k19-btn-icon {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 11px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-ink-mid, #3b3530);
  border: 1.5px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 180ms ease;
}
.k19-btn-icon:hover {
  border-color: var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
}
.k19-btn-icon[aria-pressed="true"] {
  background: var(--k19-accent, #b83227);
  border-color: var(--k19-accent-deep, #94251c);
  color: var(--k19-surface, #fbf8f2);
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.35);
}
.k19-btn-icon:active {
  transform: scale(0.96);
}
.k19-btn-svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}
.k19-btn-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-left: 2.5px solid var(--k19-accent, #b83227);
  border-radius: var(--k19-radius-sm, 2px);
  font-size: 12px;
  color: var(--k19-ink-mid, #3b3530);
}
.k19-btn-status-code {
  font-family: var(--k19-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k19-muted, #625950);
  flex-shrink: 0;
}
.k19-btn-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-btn-root *,
  .k19-btn-root *::before,
  .k19-btn-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '立即典藏',
  secondaryLabel = '预约茶席',
  ghostLabel = '品鉴笺谱',
  onAction,
  className = '',
}: ActionButtonsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-btn-${uid}`;
  const [stamped, setStamped] = useState(false);
  const [stampTick, setStampTick] = useState(0);
  const [favActive, setFavActive] = useState(false);
  const [sealActive, setSealActive] = useState(false);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState('轻触试印，感受落墨阻尼');
  const [inkPos, setInkPos] = useState<{ x: string; y: string }>({ x: '50%', y: '50%' });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const record = (actionId: string, message: string) => {
    setCount((prev) => prev + 1);
    setStatus(message);
    onAction?.(actionId);
  };

  const handlePrimary = () => {
    setStamped(true);
    setStampTick((prev) => prev + 1);
    record('primary', '朱砂主印已落款，典藏匣位锁定');
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStamped(false);
      timerRef.current = null;
    }, 1500);
  };

  const handleInkMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setInkPos({
      x: `${(e.clientX - rect.left).toFixed(1)}px`,
      y: `${(e.clientY - rect.top).toFixed(1)}px`,
    });
  };

  const inkStyle = {
    '--k19-mx': inkPos.x,
    '--k19-my': inkPos.y,
  } as CSSProperties;

  return (
    <div className={`k19-btn-root ${className}`.trim()} data-k19-buttons="">
      <style>{STYLES}</style>
      <svg className="k19-btn-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-btn-inner">
        <div className="k19-btn-header">
          <h3 className="k19-btn-title">朱砂落印 · 交互试纸</h3>
          <span className="k19-btn-badge">松烟斋印谱</span>
        </div>

        <div className="k19-btn-row">
          <button
            type="button"
            className="k19-btn-primary"
            data-stamped={stamped ? 'true' : 'false'}
            onClick={handlePrimary}
          >
            <span key={stampTick} className="k19-btn-halo" aria-hidden="true" />
            <span className="k19-btn-chop" aria-hidden="true">
              藏
            </span>
            <span>{stamped ? '已钤印 ✓' : primaryLabel}</span>
          </button>

          <button
            type="button"
            className="k19-btn-ink"
            style={inkStyle}
            onPointerMove={handleInkMove}
            onClick={() => record('ink', '已预约松烟斋茶席 · 酉时雅集')}
          >
            <span className="k19-btn-ink-label">{secondaryLabel}</span>
          </button>

          <button
            type="button"
            className="k19-btn-celadon"
            onClick={() => record('celadon', '已展开龙泉青瓷与宣纸品鉴笺谱')}
          >
            <span>{ghostLabel}</span>
          </button>
        </div>

        <div className="k19-btn-row">
          <button
            type="button"
            className="k19-btn-icon"
            aria-pressed={favActive}
            onClick={() => {
              const next = !favActive;
              setFavActive(next);
              record('fav', next ? '梅花藏印已点亮，收入个人案头' : '已移出案头珍藏');
            }}
          >
            <svg className="k19-btn-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="10" cy="5.5" r="2.4" />
              <circle cx="14.3" cy="8.6" r="2.4" />
              <circle cx="12.6" cy="13.6" r="2.4" />
              <circle cx="7.4" cy="13.6" r="2.4" />
              <circle cx="5.7" cy="8.6" r="2.4" />
              <circle cx="10" cy="10" r="1.4" fill="currentColor" />
            </svg>
            <span>{favActive ? '已入珍藏' : '收藏雅器'}</span>
          </button>

          <button
            type="button"
            className="k19-btn-icon"
            aria-pressed={sealActive}
            onClick={() => {
              const next = !sealActive;
              setSealActive(next);
              record('stamp', next ? '朱文闲章已加盖于卷尾' : '已拭去卷尾闲章');
            }}
          >
            <svg className="k19-btn-svg" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3.5" y="3.5" width="13" height="13" rx="1.5" />
              <path d="M7 7h6M10 7v6M7.5 13h5" strokeLinecap="round" />
            </svg>
            <span>{sealActive ? '已钤朱文' : '钤记落款'}</span>
          </button>
        </div>

        <div className="k19-btn-status" role="status" aria-live="polite">
          <span>印记回响：{status}</span>
          <span className="k19-btn-status-code">印次 {String(count).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  );
}

export default ActionButtons;
