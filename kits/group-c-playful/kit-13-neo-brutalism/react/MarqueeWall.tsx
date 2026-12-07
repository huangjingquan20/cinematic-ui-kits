import { useState } from 'react';

export interface MarqueeReviewItem {
  id: string;
  handle: string;
  tag: string;
  accent: string;
  quote: string;
}

export interface MarqueeWallProps {
  reviews?: MarqueeReviewItem[];
  tickerItems?: string[];
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_REVIEWS: MarqueeReviewItem[] = [
  {
    id: 'r1',
    handle: '@koko_zine',
    tag: '电光黄',
    accent: '#ffde00',
    quote: '荧光油墨在台灯下炸裂到不敢信！350g 棉纸摸上去超扎实。',
  },
  {
    id: 'r2',
    handle: '@vinyl_momo',
    tag: '潮玩盒',
    accent: '#00e599',
    quote: '抢到 042 号钢印！搪胶关节阻尼很稳，摆在桌搭里太吸睛了。',
  },
  {
    id: 'r3',
    handle: '@riso_punk',
    tag: '热粉版',
    accent: '#ff2e93',
    quote: '孔版套印微错位太有独立杂志灵魂，顺丰硬箱八角尖尖无损！',
  },
  {
    id: 'r4',
    handle: '@studio_99',
    tag: '典藏箱',
    accent: '#ffde00',
    quote: '全箱 A2 签名海报装裱完就是画廊级单品，已蹲守 DROP #10。',
  },
];

const DEFAULT_TICKER: string[] = [
  '★ DROP #09 现货抢购',
  '⚡ 满 ¥299 顺丰包邮',
  '★ 独立钢印编号 001–199',
  '⚡ RISOGRAPH 4C PRINT',
  '★ 7天无理由退换',
];

const STYLES = `
.k13-mq-root,
.k13-mq-root *,
.k13-mq-root *::before,
.k13-mq-root *::after {
  box-sizing: border-box;
}
.k13-mq-stage {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 14px;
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
  gap: 11px;
  overflow: hidden;
  overflow: clip;
}
[data-canvas-theme="dark"] .k13-mq-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-mq-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k13-mq-title {
  padding: 3px 8px;
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  border-radius: 4px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.05em;
}
.k13-mq-toggle {
  padding: 5px 10px;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 90ms ease, box-shadow 90ms ease, background-color 140ms ease;
}
.k13-mq-toggle:hover {
  background: var(--k13-accent, #ffde00);
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
}
.k13-mq-toggle[aria-pressed="true"] { background: var(--k13-accent-alt, #ff2e93); }
.k13-mq-viewport {
  position: relative;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%);
  padding: 2px 0 6px;
}
.k13-mq-track {
  display: flex;
  width: max-content;
  animation: k13-mq-left 20s linear infinite;
  will-change: transform;
}
.k13-mq-group { display: flex; gap: 10px; padding-right: 10px; }
.k13-mq-card {
  width: 215px;
  flex-shrink: 0;
  padding: 10px 11px;
  background: var(--k13-surface, #ffffff);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k13-mq-card-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k13-mq-user {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
}
.k13-mq-tag {
  padding: 1px 5px;
  border: 1.5px solid var(--k13-border, #111111);
  border-radius: 3px;
  font-size: 10px;
  font-weight: 900;
}
.k13-mq-stars { font-size: 11px; letter-spacing: 1px; line-height: 1; }
.k13-mq-quote { margin: 0; font-size: 12px; font-weight: 700; line-height: 1.4; }
.k13-mq-tape-wrap {
  overflow: hidden;
  background: var(--k13-border, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-accent, #ffde00);
  padding: 6px 0;
}
.k13-mq-tape-track {
  display: flex;
  width: max-content;
  animation: k13-mq-right 16s linear infinite;
  will-change: transform;
}
.k13-mq-tape-group { display: flex; align-items: center; gap: 14px; padding-right: 14px; }
.k13-mq-tape-item {
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 900;
  white-space: nowrap;
  color: var(--k13-accent, #ffde00);
}
.k13-mq-tape-alt { color: var(--k13-accent-alt, #ff2e93); }
.k13-mq-stage:hover .k13-mq-track,
.k13-mq-stage:hover .k13-mq-tape-track,
.k13-mq-stage:focus-within .k13-mq-track,
.k13-mq-stage:focus-within .k13-mq-tape-track,
.k13-mq-stage[data-k13-paused="true"] .k13-mq-track,
.k13-mq-stage[data-k13-paused="true"] .k13-mq-tape-track {
  animation-play-state: paused;
}
@keyframes k13-mq-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes k13-mq-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.k13-mq-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-mq-track,
  .k13-mq-tape-track { animation: none !important; width: auto; }
  .k13-mq-viewport { overflow-x: auto; -webkit-mask-image: none; mask-image: none; }
  .k13-mq-tape-wrap { overflow-x: auto; }
  .k13-mq-clone { display: none; }
}
`;

function AvatarGlyph({ index, accent }: { index: number; accent: string }) {
  const variant = index % 4;
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1.5" y="1.5" width="17" height="17" rx="3" fill={variant === 3 ? '#fffbeb' : accent} stroke="#111111" strokeWidth="2" />
      {variant === 0 ? (
        <>
          <circle cx="7" cy="8" r="1.5" fill="#111111" />
          <circle cx="13" cy="8" r="1.5" fill="#111111" />
          <path d="M6.5 13H13.5" stroke="#111111" strokeWidth="2" />
        </>
      ) : variant === 1 ? (
        <polygon points="10,4 15,15 5,15" fill="#111111" />
      ) : variant === 2 ? (
        <rect x="6" y="6" width="8" height="8" fill="#111111" />
      ) : (
        <path d="M5 10L10 5L15 10L10 15Z" fill="#2563eb" stroke="#111111" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function MarqueeWall({
  reviews = DEFAULT_REVIEWS,
  tickerItems = DEFAULT_TICKER,
  defaultPaused = false,
  className = '',
}: MarqueeWallProps) {
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const safeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
  const safeTicker = tickerItems.length > 0 ? tickerItems : DEFAULT_TICKER;

  const renderGroup = (isClone: boolean) => (
    <div className={isClone ? 'k13-mq-group k13-mq-clone' : 'k13-mq-group'} aria-hidden={isClone || undefined}>
      {safeReviews.map((rev, idx) => (
        <article key={`${isClone ? 'c-' : ''}${rev.id}`} className="k13-mq-card">
          <div className="k13-mq-card-head">
            <span className="k13-mq-user">
              <AvatarGlyph index={idx} accent={rev.accent} />
              {rev.handle}
            </span>
            <span className="k13-mq-tag" style={{ background: rev.accent }}>
              {rev.tag}
            </span>
          </div>
          <div className="k13-mq-stars" aria-label={isClone ? undefined : '五星好评'}>
            ★★★★★
          </div>
          <p className="k13-mq-quote">{rev.quote}</p>
        </article>
      ))}
    </div>
  );

  return (
    <div
      className={`k13-root k13-mq-root k13-stage k13-mq-stage ${className}`.trim()}
      data-k13-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k13-mq-top">
        <span className="k13-mq-title">买家硬核晒单 // LIVE WALL</span>
        <button
          type="button"
          className="k13-mq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '继续滚屏' : '暂停滚屏'}
        </button>
      </div>

      <div className="k13-mq-viewport">
        <div className="k13-mq-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>

      <div className="k13-mq-tape-wrap">
        <div className="k13-mq-tape-track">
          {[false, true].map((isClone) => (
            <div
              key={isClone ? 'tape-clone' : 'tape-main'}
              className={isClone ? 'k13-mq-tape-group k13-mq-clone' : 'k13-mq-tape-group'}
              aria-hidden={isClone || undefined}
            >
              {safeTicker.map((text, idx) => (
                <span
                  key={`${isClone ? 'tc-' : ''}${idx}`}
                  className={idx % 2 === 1 ? 'k13-mq-tape-item k13-mq-tape-alt' : 'k13-mq-tape-item'}
                >
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
