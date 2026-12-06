import { useState } from 'react';

export interface CandyStickerReview {
  user: string;
  flavor: string;
  tone: 'berry' | 'mint' | 'lemon';
  text: string;
}

export interface CandyTickerChip {
  text: string;
  tone: 'lemon' | 'grape' | 'mint' | 'berry';
}

export interface MarqueeWallProps {
  title?: string;
  reviews?: CandyStickerReview[];
  tickers?: CandyTickerChip[];
  className?: string;
}

const DEFAULT_REVIEWS: CandyStickerReview[] = [
  { user: '小桃气泡', flavor: '草莓气泡', tone: 'berry', text: '拉环一响草莓香气直冲鼻腔，冰镇之后气泡超绵密！' },
  { user: '阿柠同学', flavor: '青柠薄荷', tone: 'mint', text: '吃烤肉配冰镇青柠薄荷绝了，0 蔗糖喝两罐也没负担。' },
  { user: '甜星人', flavor: '百香芒芒', tone: 'lemon', text: '趁买 2 送 1 直接囤了 24 罐，冰箱门瞬间变彩虹糖墙。' },
];

const DEFAULT_TICKERS: CandyTickerChip[] = [
  { text: '买 2 送 1 限时加赠', tone: 'lemon' },
  { text: '3.8 倍强气泡充气', tone: 'grape' },
  { text: '0 蔗糖 · 真果汁 ≥12%', tone: 'mint' },
  { text: '冰袋冷链 18h 极速达', tone: 'berry' },
];

const STYLES = `
.k16-mq-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
[data-canvas-theme="dark"] .k16-mq-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-mq-stage *, .k16-mq-stage *::before, .k16-mq-stage *::after { box-sizing: border-box; }
.k16-mq-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k16-mq-title { margin: 0; font-size: 14px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-mq-toggle {
  appearance: none;
  border: 1.5px solid #1db987;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--k16-mint, #6ef2c4);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 3px 0 var(--k16-mint-lip, #1db987);
}
.k16-mq-toggle[aria-pressed="true"] { background: var(--k16-lemon, #ffe047); border-color: #d4b000; box-shadow: 0 3px 0 var(--k16-lemon-lip, #d4b000); }
.k16-mq-toggle:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-mq-viewport { display: flex; flex-direction: column; gap: 9px; width: 100%; min-width: 0; border-radius: 16px; }
.k16-mq-viewport:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-mq-scroller {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k16-mq-belt { display: flex; width: max-content; gap: 0; animation: k16-mq-left 20s linear infinite; }
.k16-mq-belt-rev { animation: k16-mq-right 18s linear infinite; }
.k16-mq-viewport:hover .k16-mq-belt,
.k16-mq-viewport:focus-within .k16-mq-belt,
.k16-mq-stage[data-k16-paused="true"] .k16-mq-belt {
  animation-play-state: paused;
}
@keyframes k16-mq-left { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
@keyframes k16-mq-right { 0% { transform: translateX(-50%); } 100% { transform: translateX(0); } }
.k16-mq-group { display: flex; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k16-mq-sticker {
  width: 210px;
  padding: 10px 12px;
  border-radius: 18px;
  background: var(--k16-surface, #fffbfd);
  border: 2px solid var(--k16-border, #f5b8d9);
  box-shadow: 0 4px 0 #f4b7d8;
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex-shrink: 0;
}
.k16-mq-shead { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k16-mq-user { font-size: 12px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-mq-fltag { padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 900; }
.k16-mq-fl-berry { background: var(--k16-accent, #ff3d9a); color: #2a0f24; }
.k16-mq-fl-mint { background: var(--k16-mint, #6ef2c4); color: #2a0f24; }
.k16-mq-fl-lemon { background: var(--k16-lemon, #ffe047); color: #2a0f24; }
.k16-mq-text { margin: 0; font-size: 11.5px; line-height: 1.45; color: var(--k16-muted, #6d4764); }
.k16-mq-chip { padding: 7px 14px; border-radius: 999px; font-size: 12px; font-weight: 900; white-space: nowrap; flex-shrink: 0; }
.k16-mq-c-grape { background: var(--k16-grape, #7c2ae8); color: #ffffff; box-shadow: 0 3px 0 #5516ad; }
.k16-mq-c-lemon { background: var(--k16-lemon, #ffe047); color: #2a0f24; box-shadow: 0 3px 0 #d4b000; }
.k16-mq-c-mint { background: var(--k16-mint, #6ef2c4); color: #2a0f24; box-shadow: 0 3px 0 #1db987; }
.k16-mq-c-berry { background: var(--k16-accent, #ff3d9a); color: #2a0f24; box-shadow: 0 3px 0 #c4126b; }
@media (max-width: 420px) {
  .k16-mq-stage { padding: 12px; border-radius: 20px; }
  .k16-mq-sticker { width: 188px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-mq-stage, .k16-mq-stage *, .k16-mq-stage *::before, .k16-mq-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k16-mq-scroller { overflow-x: auto; -webkit-mask-image: none; mask-image: none; padding-bottom: 4px; }
  .k16-mq-belt, .k16-mq-belt-rev { animation: none !important; width: auto; }
  .k16-mq-group { padding-right: 0; }
  .k16-mq-clone { display: none; }
}
`;

export function MarqueeWall({
  title = '糖波快闪晒单弹幕墙',
  reviews = DEFAULT_REVIEWS,
  tickers = DEFAULT_TICKERS,
  className = '',
}: MarqueeWallProps) {
  const safeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
  const safeTickers = tickers.length > 0 ? tickers : DEFAULT_TICKERS;
  const [paused, setPaused] = useState(false);

  const renderReviews = (prefix: string) =>
    safeReviews.map((item, idx) => (
      <article key={`${prefix}-${idx}`} className="k16-mq-sticker">
        <div className="k16-mq-shead">
          <span className="k16-mq-user">{item.user}</span>
          <span className={`k16-mq-fltag k16-mq-fl-${item.tone}`}>{item.flavor}</span>
        </div>
        <p className="k16-mq-text">{item.text}</p>
      </article>
    ));

  const renderTickers = (prefix: string) =>
    safeTickers.map((chip, idx) => (
      <span key={`${prefix}-${idx}`} className={`k16-mq-chip k16-mq-c-${chip.tone}`}>
        {chip.text}
      </span>
    ));

  return (
    <div
      className={`k16-mq-stage ${className}`.trim()}
      data-k16-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k16-mq-head">
        <h3 className="k16-mq-title">{title}</h3>
        <button
          type="button"
          className="k16-mq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '恢复弹幕' : '暂停弹幕'}
        </button>
      </div>

      <div
        className="k16-mq-viewport"
        tabIndex={0}
        role="region"
        aria-label="糖波快闪弹幕墙，聚焦可暂停滚动"
      >
        <div className="k16-mq-scroller">
          <div className="k16-mq-belt">
            <div className="k16-mq-group">{renderReviews('rev-a')}</div>
            <div className="k16-mq-group k16-mq-clone" aria-hidden="true">
              {renderReviews('rev-b')}
            </div>
          </div>
        </div>

        <div className="k16-mq-scroller">
          <div className="k16-mq-belt k16-mq-belt-rev">
            <div className="k16-mq-group">{renderTickers('tick-a')}</div>
            <div className="k16-mq-group k16-mq-clone" aria-hidden="true">
              {renderTickers('tick-b')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
