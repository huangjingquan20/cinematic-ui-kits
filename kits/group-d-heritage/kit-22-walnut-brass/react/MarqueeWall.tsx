import { useState } from 'react';

export interface VinylNoteEntry {
  id: string;
  author: string;
  role: string;
  quote: string;
  labelColor: 'brass' | 'amber';
}

export interface MarqueeWallProps {
  entries?: readonly VinylNoteEntry[];
  className?: string;
}

const DEFAULT_ENTRIES: readonly VinylNoteEntry[] = [
  { id: 'v1', author: '林叙白', role: '黑胶母带混音师', quote: '300B 推书架监听箱时，大提琴松香味与木质共鸣极度克制而松弛。', labelColor: 'brass' },
  { id: 'v2', author: '陈砚青', role: '古典唱片藏家', quote: '深夜开到 -14dB 微声聆听，依然能清晰分辨大厅堂残响与换气细节。', labelColor: 'amber' },
  { id: 'v3', author: '周致远', role: '声学空间建筑师', quote: '北美黑胡桃实木障板配实心黄铜旋钮，不开机也是一件家具艺术品。', labelColor: 'brass' },
  { id: 'v4', author: '陆知音', role: '爵士乐录音棚主理', quote: '模拟 VU 表针随爵士萨克斯呼吸起落，人声厚度让人一听难忘。', labelColor: 'amber' },
];

const STYLES = `
.k22-mq-root,
.k22-mq-root *,
.k22-mq-root *::before,
.k22-mq-root *::after {
  box-sizing: border-box;
}
@keyframes k22-mq-glide {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
.k22-mq-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2d2018 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52);
  overflow: hidden;
  overflow: clip;
}
.k22-mq-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); }
.k22-mq-title { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13.5px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-mq-pause {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: 6px;
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  padding: 4px 9px;
  cursor: pointer;
  flex-shrink: 0;
}
.k22-mq-pause[aria-pressed="true"] { background: linear-gradient(180deg, #ecd08d, #b8852b); border-color: #f5dea4; color: #1c1209; font-weight: 700; }
.k22-mq-pause:focus-visible,
.k22-mq-card:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-mq-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  overflow: clip;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 22px, #000 calc(100% - 22px), transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 22px, #000 calc(100% - 22px), transparent 100%);
}
.k22-mq-track { display: flex; width: max-content; will-change: transform; animation: k22-mq-glide 26s linear infinite; }
.k22-mq-viewport:hover .k22-mq-track,
.k22-mq-viewport:focus-within .k22-mq-track,
.k22-mq-root.k22-mq-paused .k22-mq-track { animation-play-state: paused; }
.k22-mq-group { display: flex; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k22-mq-card { width: 196px; flex-shrink: 0; padding: 10px 11px; border-radius: 8px; background: linear-gradient(180deg, #2d2018, #19110c); border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36)); display: flex; flex-direction: column; gap: 6px; }
.k22-mq-card-top { display: flex; align-items: center; gap: 8px; }
.k22-mq-vinyl { width: 24px; height: 24px; flex-shrink: 0; }
.k22-mq-author { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 12px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); line-height: 1.2; }
.k22-mq-role { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k22-text-muted, #c2ab8f); }
.k22-mq-quote { margin: 0; font-size: 11.5px; line-height: 1.44; color: var(--k22-text, #f5ecdf); }
.k22-mq-foot { margin-top: 9px; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-text-muted, #c2ab8f); display: flex; justify-content: space-between; gap: 8px; }
@media (prefers-reduced-motion: reduce) {
  .k22-mq-root *,
  .k22-mq-root *::before,
  .k22-mq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-mq-viewport { overflow-x: auto; overflow-y: hidden; -webkit-mask-image: none; mask-image: none; }
  .k22-mq-track { animation: none !important; transform: none !important; }
  .k22-mq-clone { display: none !important; }
}
`;

function VinylDisc({ tone }: { tone: 'brass' | 'amber' }) {
  return (
    <svg className="k22-mq-vinyl" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#120c08" stroke="#d4a853" strokeWidth="1" />
      <circle cx="12" cy="12" r="7.5" stroke="#5b432c" strokeWidth="0.8" />
      <circle cx="12" cy="12" r="4" fill={tone === 'amber' ? '#f59e0b' : '#d4a853'} />
      <circle cx="12" cy="12" r="1.2" fill="#1b120b" />
    </svg>
  );
}

export function MarqueeWall({
  entries = DEFAULT_ENTRIES,
  className = '',
}: MarqueeWallProps = {}) {
  const [paused, setPaused] = useState<boolean>(false);

  return (
    <div className={`k22-mq-root${paused ? ' k22-mq-paused' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-mq-head">
        <span className="k22-mq-title">黑胶聆听手记 · 母带师铭牌墙</span>
        <button type="button" className="k22-mq-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? '继续滚动' : '暂停滚动'}
        </button>
      </div>

      <div className="k22-mq-viewport" aria-label="声学工坊聆听评价流">
        <div className="k22-mq-track">
          <div className="k22-mq-group">
            {entries.map((item) => (
              <article key={item.id} className="k22-mq-card" tabIndex={0}>
                <div className="k22-mq-card-top">
                  <VinylDisc tone={item.labelColor} />
                  <div>
                    <div className="k22-mq-author">{item.author}</div>
                    <div className="k22-mq-role">{item.role}</div>
                  </div>
                </div>
                <p className="k22-mq-quote">{item.quote}</p>
              </article>
            ))}
          </div>

          <div className="k22-mq-group k22-mq-clone" aria-hidden="true">
            {entries.map((item) => (
              <article key={`${item.id}-clone`} className="k22-mq-card">
                <div className="k22-mq-card-top">
                  <VinylDisc tone={item.labelColor} />
                  <div>
                    <div className="k22-mq-author">{item.author}</div>
                    <div className="k22-mq-role">{item.role}</div>
                  </div>
                </div>
                <p className="k22-mq-quote">{item.quote}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="k22-mq-foot">
        <span>悬停或键盘聚焦铭牌轨道自动缓停</span>
        <span>{paused ? '唱针已抬起 · 暂停' : '33⅓ RPM · 顺滑运行'}</span>
      </div>
    </div>
  );
}

export default MarqueeWall;
