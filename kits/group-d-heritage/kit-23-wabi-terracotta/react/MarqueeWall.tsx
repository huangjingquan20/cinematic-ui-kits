import { useState } from 'react';

export interface CollectorNoteItem {
  readonly batch: string;
  readonly quote: string;
  readonly author: string;
}

export interface MarqueeWallProps {
  readonly title?: string;
  readonly items?: readonly CollectorNoteItem[];
  readonly defaultPaused?: boolean;
  readonly className?: string;
}

const DEFAULT_NOTES: readonly CollectorNoteItem[] = [
  { batch: '窑批 #09 · 信乐土', quote: '“掌心能摸到粗砂与松灰自然熔融的微粒感，插一枝枯梅极耐看。”', author: '林栖 · 京都町屋花道室' },
  { batch: '窑批 #08 · 红砂原陶', quote: '“三件套的器表颜色随日照微暖，无釉赤陶的哑光质感比亮瓷更静。”', author: '周砚 · 杭州南山造物馆' },
  { batch: '窑批 #07 · 金缮孤品', quote: '“大漆接续的微金断纹与焦赤胎体呼应，每次注水都像与泥土对话。”', author: '陈岚 · 景德镇陶溪空间' },
  { batch: '窑批 #09 · 松灰窑变', quote: '“桐木箱内附草绳护衬与烧印窑签，拆箱便闻得到淡淡松烟气息。”', author: '顾野 · 成都麓湖策展人' },
];

const STYLES = `
.k23-marq-root,
.k23-marq-root *,
.k23-marq-root *::before,
.k23-marq-root *::after {
  box-sizing: border-box;
}
.k23-marq-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 15px 14px 16px;
  border-radius: 20px 14px 22px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-marq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.k23-marq-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-marq-toggle {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-accent-deep, #964628);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  padding: 5px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k23-marq-toggle[aria-pressed="true"] {
  background-color: var(--k23-accent-deep, #964628);
  border-color: var(--k23-accent-deep, #964628);
  color: #ffffff;
}
.k23-marq-toggle:focus-visible,
.k23-marq-card:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-marq-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  overflow: clip;
  padding: 4px 0;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k23-marq-viewport:focus-within {
  -webkit-mask-image: none;
  mask-image: none;
}
.k23-marq-track {
  display: flex;
  width: max-content;
  animation: k23-marq-glide 24s linear infinite;
}
.k23-marq-group {
  display: flex;
  gap: 10px;
  padding-right: 10px;
}
.k23-marq-viewport:hover .k23-marq-track,
.k23-marq-viewport:focus-within .k23-marq-track,
.k23-marq-root[data-paused="true"] .k23-marq-track {
  animation-play-state: paused;
}
.k23-marq-viewport:focus-within .k23-marq-track {
  transform: translate3d(0, 0, 0) !important;
}
.k23-marq-card {
  width: 210px;
  flex-shrink: 0;
  padding: 11px 12px;
  border-radius: 14px 10px 16px 11px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow: 0 5px 12px -8px rgba(44, 34, 29, 0.28);
}
.k23-marq-batch {
  display: inline-block;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
  background-color: var(--k23-surface-deep, #e6dcd0);
  padding: 2px 7px;
  border-radius: 999px;
  margin-bottom: 6px;
}
.k23-marq-quote {
  margin: 0 0 7px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--k23-text, #2c221d);
}
.k23-marq-author {
  font-size: 11px;
  font-weight: 600;
  color: var(--k23-muted, #5e4e44);
}
@keyframes k23-marq-glide {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
@media (max-width: 420px) {
  .k23-marq-root {
    padding: 12px 10px;
  }
  .k23-marq-card {
    width: 186px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-marq-root,
  .k23-marq-root *,
  .k23-marq-root *::before,
  .k23-marq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k23-marq-viewport {
    overflow-x: auto;
    -webkit-mask-image: none;
    mask-image: none;
  }
  .k23-marq-track {
    animation: none !important;
    transform: none !important;
  }
  .k23-marq-clone {
    display: none;
  }
}
`;

export function MarqueeWall({
  title = '器物藏家与陶室手记',
  items = DEFAULT_NOTES,
  defaultPaused = false,
  className = '',
}: MarqueeWallProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_NOTES;
  const [paused, setPaused] = useState<boolean>(defaultPaused);

  return (
    <div
      className={`k23-kiln-root k23-marq-root${className ? ` ${className}` : ''}`}
      data-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k23-marq-head">
        <span className="k23-marq-title">{title}</span>
        <button
          type="button"
          className="k23-marq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '恢复窑卷' : '暂停窑卷'}
        </button>
      </div>

      <div className="k23-marq-viewport">
        <div className="k23-marq-track">
          <div className="k23-marq-group">
            {safeItems.map((item) => (
              <article key={`${item.batch}-${item.author}`} className="k23-marq-card" tabIndex={0}>
                <span className="k23-marq-batch">{item.batch}</span>
                <p className="k23-marq-quote">{item.quote}</p>
                <div className="k23-marq-author">{item.author}</div>
              </article>
            ))}
          </div>
          <div className="k23-marq-group k23-marq-clone" aria-hidden="true">
            {safeItems.map((item) => (
              <article key={`clone-${item.batch}-${item.author}`} className="k23-marq-card">
                <span className="k23-marq-batch">{item.batch}</span>
                <p className="k23-marq-quote">{item.quote}</p>
                <div className="k23-marq-author">{item.author}</div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
