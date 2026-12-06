import { useState, type CSSProperties } from 'react';

export interface MarqueeReleaseItem {
  id: string;
  tag: string;
  category: string;
  summary: string;
  team: string;
}

export interface MarqueeWallProps {
  items?: MarqueeReleaseItem[];
  speedSeconds?: number;
  defaultPaused?: boolean;
  defaultReverse?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: MarqueeReleaseItem[] = [
  { id: 'm1', tag: 'v2.4.0 · LIN-391', category: 'ENGINE', summary: '增量缓存冷启动降至 340ms，大型 Monorepo 热重载几乎无感知。', team: '核心编译组 · CN-East' },
  { id: 'm2', tag: 'v2.3.8 · LIN-384', category: 'DX', summary: '键盘优先指令流使研发团队需求评审效率提升 2.1×。', team: '星环研发 · 420 人团队' },
  { id: 'm3', tag: 'v2.3.6 · LIN-372', category: 'SYNC', summary: '弱网离线队列自动续传，差旅高铁上也能流畅分拣议题。', team: '极简云原生架构部' },
  { id: 'm4', tag: 'v2.3.4 · LIN-360', category: 'CLI', summary: 'GitHub PR 合并后自动关闭关联议题并推送版本变更摘要。', team: '维度基础平台团队' },
];

const STYLES = `
.k02-root[data-k02-r-marquee],
.k02-root[data-k02-r-marquee] *,
.k02-root[data-k02-r-marquee] *::before,
.k02-root[data-k02-r-marquee] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-marquee] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-mq-frame {
  width: 100%;
  max-width: 556px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-mq-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: var(--k02-surface); border-bottom: 1px solid var(--k02-hairline); }
.k02-mq-tag { font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-2); }
.k02-mq-actions { display: inline-flex; align-items: center; gap: 6px; }
.k02-mq-ctrl {
  appearance: none;
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface-2);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
}
.k02-mq-ctrl[aria-pressed="true"] { color: var(--k02-accent-soft); border-color: rgba(129, 140, 248, 0.48); background: rgba(129, 140, 248, 0.14); }
.k02-mq-window {
  width: 100%;
  padding: 16px 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}
.k02-mq-track { display: flex; width: max-content; gap: 0; animation: k02-marquee var(--k02-speed, 30s) linear infinite; will-change: transform; }
.k02-mq-frame[data-k02-reverse="1"] .k02-mq-track { animation-direction: reverse; }
.k02-mq-window:hover .k02-mq-track,
.k02-mq-window:focus-within .k02-mq-track,
.k02-mq-frame[data-k02-paused="1"] .k02-mq-track { animation-play-state: paused; }
.k02-mq-group { display: flex; align-items: stretch; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k02-mq-tile {
  width: 220px;
  padding: 12px;
  border-radius: 8px;
  background: var(--k02-surface);
  border: 1px solid var(--k02-hairline);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k02-mq-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k02-mq-id { font-family: var(--k02-font-mono); font-size: 10px; color: var(--k02-text-3); }
.k02-mq-cat {
  font-family: var(--k02-font-mono);
  font-size: 9.5px;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--k02-hairline-strong);
  color: var(--k02-accent-soft);
  background: rgba(129, 140, 248, 0.1);
}
.k02-mq-text { margin: 0; font-size: 12px; line-height: 1.5; color: var(--k02-text); }
.k02-mq-team { font-size: 11px; color: var(--k02-text-3); margin-top: auto; }
.k02-mq-foot { padding: 8px 14px; background: var(--k02-surface); border-top: 1px solid var(--k02-hairline); font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); display: flex; justify-content: space-between; }
.k02-root[data-k02-r-marquee] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@keyframes k02-marquee { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
@media (prefers-reduced-motion: reduce) {
  .k02-mq-window { -webkit-mask-image: none; mask-image: none; overflow-x: auto; padding: 14px; }
  .k02-mq-track { animation: none !important; }
  .k02-mq-group[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  items = DEFAULT_ITEMS,
  speedSeconds = 30,
  defaultPaused = false,
  defaultReverse = false,
  className = '',
}: MarqueeWallProps) {
  const [paused, setPaused] = useState(defaultPaused);
  const [reverse, setReverse] = useState(defaultReverse);
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;

  const trackStyle = { '--k02-speed': `${speedSeconds}s` } as CSSProperties;

  const renderGroup = (dup: boolean) => (
    <div className="k02-mq-group" aria-hidden={dup ? true : undefined}>
      {safeItems.map((item) => (
        <article key={`${dup ? 'b' : 'a'}-${item.id}`} className="k02-mq-tile">
          <div className="k02-mq-tile-top">
            <span className="k02-mq-id">{item.tag}</span>
            <span className="k02-mq-cat">{item.category}</span>
          </div>
          <p className="k02-mq-text">{item.summary}</p>
          <span className="k02-mq-team">{item.team}</span>
        </article>
      ))}
    </div>
  );

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-marquee="">
      <style>{STYLES}</style>
      <section
        className="k02-mq-frame"
        aria-label="极简发布日志与团队跑马墙"
        data-k02-paused={paused ? '1' : '0'}
        data-k02-reverse={reverse ? '1' : '0'}
      >
        <div className="k02-mq-bar">
          <span className="k02-mq-tag">RELEASE STREAM · v2.4</span>
          <div className="k02-mq-actions">
            <button type="button" className="k02-mq-ctrl" aria-pressed={reverse} onClick={() => setReverse((r) => !r)}>
              {reverse ? '反向 →' : '正向 ←'}
            </button>
            <button type="button" className="k02-mq-ctrl" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? '继续' : '暂停'}
            </button>
          </div>
        </div>

        <div className="k02-mq-window">
          <div className="k02-mq-track" style={trackStyle}>
            {renderGroup(false)}
            {renderGroup(true)}
          </div>
        </div>

        <div className="k02-mq-foot" role="status" aria-live="polite">
          <span>{paused ? '状态：已手动暂停' : `状态：${reverse ? '反向滚动中' : '连续滚动中'} · 悬停自动缓停`}</span>
          <span>60FPS GPU TRACK</span>
        </div>
      </section>
    </div>
  );
}

export default MarqueeWall;
