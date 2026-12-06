import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryClick?: () => void;
  className?: string;
}

const STYLES = `
.k13-act-root,
.k13-act-root *,
.k13-act-root *::before,
.k13-act-root *::after {
  box-sizing: border-box;
}
.k13-act-stage {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k13-act-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-act-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.k13-act-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 44px;
  padding: 10px 12px;
  border: 3px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  overflow: hidden;
  transform: translate(0, 0);
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    background-color 140ms ease;
}
.k13-act-btn:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 var(--k13-border, #111111); }
.k13-act-btn:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--k13-border, #111111); }
.k13-act-primary {
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  box-shadow: 5px 5px 0 var(--k13-border, #111111);
}
.k13-act-primary::after {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  width: 24px;
  height: 24px;
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(17, 17, 17, 0.22),
    rgba(17, 17, 17, 0.22) 2px,
    transparent 2px,
    transparent 5px
  );
  pointer-events: none;
}
.k13-act-primary[data-k13-locked="true"] { background: var(--k13-accent-mint, #00e599); }
.k13-act-secondary { background: var(--k13-accent-alt, #ff2e93); color: var(--k13-text, #111111); }
.k13-act-secondary[aria-pressed="true"] { background: var(--k13-accent-mint, #00e599); }
.k13-act-star {
  display: inline-flex;
  transition: transform 180ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
.k13-act-secondary[aria-pressed="true"] .k13-act-star { transform: scale(1.22) rotate(-14deg); }
.k13-act-count {
  padding: 1px 5px;
  background: var(--k13-surface, #ffffff);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 3px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
}
.k13-act-cobalt { background: var(--k13-accent-blue, #2563eb); color: var(--k13-surface, #ffffff); }
.k13-act-ghost { background: var(--k13-surface, #ffffff); color: var(--k13-text, #111111); }
.k13-act-ghost::before {
  content: "";
  position: absolute;
  inset: 4px;
  border: 1.5px dashed var(--k13-border, #111111);
  border-radius: 3px;
  pointer-events: none;
}
.k13-act-ghost:hover { box-shadow: 5px 5px 0 var(--k13-accent-alt, #ff2e93); }
.k13-act-arrow {
  display: inline-block;
  transition: transform 140ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
.k13-act-ghost:hover .k13-act-arrow { transform: translateX(4px); }
.k13-act-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.k13-act-trio { display: inline-flex; align-items: center; gap: 8px; }
.k13-act-icon-key {
  width: 40px;
  height: 40px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 120ms ease;
}
.k13-act-icon-key:hover {
  background: var(--k13-accent, #ffde00);
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
}
.k13-act-icon-key:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--k13-border, #111111); }
.k13-act-sticker-pill {
  padding: 4px 9px;
  background: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
  transform: rotate(-2deg);
}
.k13-act-log {
  width: 100%;
  padding: 7px 10px;
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k13-act-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (max-width: 400px) {
  .k13-act-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k13-act-root *,
  .k13-act-root *::before,
  .k13-act-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '立即抢购 DROP #09',
  secondaryLabel = '收藏本季联名',
  onPrimaryClick,
  className = '',
}: ActionButtonsProps) {
  const [grabCount, setGrabCount] = useState<number>(0);
  const [locked, setLocked] = useState<boolean>(false);
  const [favorited, setFavorited] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [log, setLog] = useState<string>('待机中 · 按下任意撞色机械键体验硬投影回弹');

  const primaryTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (primaryTimerRef.current !== null) window.clearTimeout(primaryTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handlePrimary = () => {
    if (primaryTimerRef.current !== null) window.clearTimeout(primaryTimerRef.current);
    const next = grabCount + 1;
    setGrabCount(next);
    setLog(`已触发：${primaryLabel} · 锁定名额 x${next}`);
    setLocked(true);
    onPrimaryClick?.();
    primaryTimerRef.current = window.setTimeout(() => {
      setLocked(false);
    }, 1600);
  };

  const handleFavorite = () => {
    const next = !favorited;
    setFavorited(next);
    setLog(next ? '已收藏 NOISE POP #09 联名系列' : '已取消收藏本季联名');
  };

  const handleCopy = () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopied(true);
    setLog('暗号 NOISE09 已写入快闪剪贴板（满¥299立减¥30）');
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  return (
    <div className={`k13-root k13-act-root k13-stage k13-act-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k13-act-grid">
        <button
          type="button"
          className="k13-act-btn k13-act-primary"
          data-k13-locked={locked ? 'true' : 'false'}
          onClick={handlePrimary}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M9.5 1L2.5 9.5H7.8L6.5 15L13.5 6.5H8.2L9.5 1Z"
              fill="#111111"
              stroke="#111111"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <span>{locked ? `✓ 已锁定名额 (x${grabCount})` : primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k13-act-btn k13-act-secondary"
          aria-pressed={favorited}
          onClick={handleFavorite}
        >
          <span className="k13-act-star" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 1.5L10.05 5.65L14.6 6.3L11.3 9.5L12.1 14.05L8 11.9L3.9 14.05L4.7 9.5L1.4 6.3L5.95 5.65L8 1.5Z"
                fill="#111111"
                stroke="#111111"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{favorited ? '已收藏联名' : secondaryLabel}</span>
          <span className="k13-act-count">{favorited ? 129 : 128}</span>
        </button>

        <button type="button" className="k13-act-btn k13-act-cobalt" onClick={handleCopy}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="5" y="5" width="9" height="9" rx="1" stroke="#ffffff" strokeWidth="2" />
            <path d="M11 5V2.5H2.5V11H5" stroke="#ffffff" strokeWidth="2" />
          </svg>
          <span>{copied ? '✓ 已复制: NOISE09' : '复制快闪暗号'}</span>
        </button>

        <button
          type="button"
          className="k13-act-btn k13-act-ghost"
          onClick={() => setLog('工艺规格：4色日本大豆油墨 · 350g棉纸 · 独立钢印')}
        >
          <span>查看丝网工艺表</span>
          <span className="k13-act-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>

      <div className="k13-act-bottom">
        <div className="k13-act-trio" role="group" aria-label="快捷机械功能键">
          <button
            type="button"
            className="k13-act-icon-key"
            aria-label="快速加购"
            onClick={() => setLog('已加入快闪购物袋 +1')}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 3V13M3 8H13" stroke="#111111" strokeWidth="2.5" strokeLinecap="square" />
            </svg>
          </button>
          <button
            type="button"
            className="k13-act-icon-key"
            aria-label="开启开抢提醒"
            onClick={() => setLog('已开启 DROP #09 补货提醒')}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M9.5 1.5L3 9.2H7.8L6.5 14.5L13 6.8H8.2L9.5 1.5Z"
                fill="#ffde00"
                stroke="#111111"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="k13-act-icon-key"
            aria-label="分享联名快闪"
            onClick={() => setLog('已生成联名海报口令卡')}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 12L12 4M12 4H6M12 4V10" stroke="#111111" strokeWidth="2.3" strokeLinecap="square" />
            </svg>
          </button>
        </div>

        <span className="k13-act-sticker-pill">{copied ? '✓ 已复制 NOISE09' : '暗号: NOISE09'}</span>
      </div>

      <div className="k13-act-log" role="status" aria-live="polite">
        [KEY] {log}
      </div>
    </div>
  );
}

export default ActionButtons;
