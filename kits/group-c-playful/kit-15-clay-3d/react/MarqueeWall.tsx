import { useState } from 'react';

export interface ClayReviewItem {
  initial: string;
  author: string;
  rating: string;
  quote: string;
  avatarBg: string;
  avatarInk: string;
}

export interface MarqueeWallProps {
  title?: string;
  topRow?: ClayReviewItem[];
  bottomRow?: ClayReviewItem[];
  className?: string;
}

const DEFAULT_TOP: ClayReviewItem[] = [
  { initial: '林', author: '林栀 · 软装师', rating: '5.0★', quote: '奶杏素釉摆在原木床头柜上超级温柔，开着白茶香整晚都很安心。', avatarBg: '#fde4a2', avatarInk: '#33201c' },
  { initial: '周', author: '周予安 · 咖啡主理', rating: '5.0★', quote: '摸起来像刚揉好的软泥一样顺滑，24dB 在书房几乎听不见声音。', avatarBg: '#ff7b6b', avatarInk: '#2f1c19' },
  { initial: '陈', author: '陈可梨 · 礼赠买家', rating: '4.9★', quote: '闺蜜乔迁送了礼盒装，手工陶土收纳托盘质感太出片了！', avatarBg: '#b7e4c7', avatarInk: '#1e4631' },
];

const DEFAULT_BOTTOM: ClayReviewItem[] = [
  { initial: '沈', author: '沈知微 · 插画师', rating: '5.0★', quote: '青苔冷釉配雪松精油太治愈，画图通宵桌上永远有淡淡林间气息。', avatarBg: '#b7e4c7', avatarInk: '#1e4631' },
  { initial: '许', author: '许嘉宁 · 香薰控', rating: '5.0★', quote: '不用加水也不怕潮湿桌面，换香调只要拧上另一瓶精油即可。', avatarBg: '#fde4a2', avatarInk: '#33201c' },
  { initial: '唐', author: '唐小满 · 器皿收藏', rating: '5.0★', quote: '珊瑚暖陶实物质感比照片还柔和，每一道弧线都很有手工温度。', avatarBg: '#ff7b6b', avatarInk: '#2f1c19' },
];

const STYLES = `
.k15-mq-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k15-mq-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-mq-stage *, .k15-mq-stage *::before, .k15-mq-stage *::after { box-sizing: border-box; }
.k15-mq-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k15-mq-title { margin: 0; font-size: 14px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-mq-toggle {
  appearance: none;
  border: 0;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow:
    0 5px 10px rgba(30, 70, 49, 0.14),
    inset 0 3px 5px rgba(255, 255, 255, 0.8),
    inset 0 -3px 6px rgba(92, 158, 118, 0.32);
}
.k15-mq-toggle[aria-pressed="true"] { background: var(--k15-accent, #ff7b6b); color: var(--k15-accent-ink, #2f1c19); }
.k15-mq-toggle:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-mq-viewport { display: flex; flex-direction: column; gap: 10px; width: 100%; min-width: 0; border-radius: 18px; }
.k15-mq-viewport:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-mq-scroller {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k15-mq-belt { display: flex; width: max-content; gap: 0; animation: k15-mq-left 22s linear infinite; }
.k15-mq-belt-rev { animation: k15-mq-right 26s linear infinite; }
.k15-mq-viewport:hover .k15-mq-belt,
.k15-mq-viewport:focus-within .k15-mq-belt,
.k15-mq-stage[data-k15-paused="true"] .k15-mq-belt {
  animation-play-state: paused;
}
@keyframes k15-mq-left {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
@keyframes k15-mq-right {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0); }
}
.k15-mq-group { display: flex; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k15-mq-card {
  width: 214px;
  padding: 11px 13px;
  border-radius: 22px;
  background: var(--k15-surface, #fff9f1);
  border: 1px solid rgba(234, 215, 195, 0.9);
  box-shadow: 0 7px 14px rgba(105, 62, 44, 0.1), inset 0 4px 6px rgba(255, 255, 255, 0.92), inset 0 -4px 7px rgba(212, 174, 142, 0.3);
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}
.k15-mq-meta { display: flex; align-items: center; gap: 8px; }
.k15-mq-avatar {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.78), inset 0 -2px 4px rgba(51, 32, 28, 0.18);
}
.k15-mq-author { font-size: 12px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-mq-stars { margin-left: auto; font-size: 11px; font-weight: 800; color: var(--k15-accent-deep, #b8382a); }
.k15-mq-quote { margin: 0; font-size: 11.5px; line-height: 1.45; color: var(--k15-muted, #6e554e); }
@media (max-width: 420px) {
  .k15-mq-stage { padding: 12px; border-radius: 24px; }
  .k15-mq-card { width: 192px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-mq-stage, .k15-mq-stage *, .k15-mq-stage *::before, .k15-mq-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k15-mq-scroller { overflow-x: auto; -webkit-mask-image: none; mask-image: none; padding-bottom: 4px; }
  .k15-mq-belt, .k15-mq-belt-rev { animation: none !important; width: auto; }
  .k15-mq-group { padding-right: 0; }
  .k15-mq-clone { display: none; }
}
`;

function renderCards(items: ClayReviewItem[], prefix: string) {
  return items.map((item, idx) => (
    <article key={`${prefix}-${idx}`} className="k15-mq-card">
      <div className="k15-mq-meta">
        <span
          className="k15-mq-avatar"
          style={{ background: item.avatarBg, color: item.avatarInk }}
        >
          {item.initial}
        </span>
        <span className="k15-mq-author">{item.author}</span>
        <span className="k15-mq-stars">{item.rating}</span>
      </div>
      <p className="k15-mq-quote">{item.quote}</p>
    </article>
  ));
}

export function MarqueeWall({
  title = '云陶买手暖评云墙',
  topRow = DEFAULT_TOP,
  bottomRow = DEFAULT_BOTTOM,
  className = '',
}: MarqueeWallProps) {
  const safeTop = topRow.length > 0 ? topRow : DEFAULT_TOP;
  const safeBottom = bottomRow.length > 0 ? bottomRow : DEFAULT_BOTTOM;
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={`k15-mq-stage ${className}`.trim()}
      data-k15-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k15-mq-head">
        <h3 className="k15-mq-title">{title}</h3>
        <button
          type="button"
          className="k15-mq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '继续滚动' : '暂停滚动'}
        </button>
      </div>

      <div
        className="k15-mq-viewport"
        tabIndex={0}
        role="region"
        aria-label="买手暖评滚动墙，聚焦可暂停滚动"
      >
        <div className="k15-mq-scroller">
          <div className="k15-mq-belt">
            <div className="k15-mq-group">{renderCards(safeTop, 'top-a')}</div>
            <div className="k15-mq-group k15-mq-clone" aria-hidden="true">
              {renderCards(safeTop, 'top-b')}
            </div>
          </div>
        </div>

        <div className="k15-mq-scroller">
          <div className="k15-mq-belt k15-mq-belt-rev">
            <div className="k15-mq-group">{renderCards(safeBottom, 'bot-a')}</div>
            <div className="k15-mq-group k15-mq-clone" aria-hidden="true">
              {renderCards(safeBottom, 'bot-b')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
