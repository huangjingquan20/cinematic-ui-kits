import { useState } from 'react';

export interface RunnerBibReview {
  bib: string;
  pbTag: string;
  quote: string;
}

export interface MarqueeWallProps {
  title?: string;
  tickers?: string[];
  reviews?: RunnerBibReview[];
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_TICKERS: string[] = [
  "SUB-3 PACE 4'12\"/KM >>>",
  'NITRO-PEBAX 89.2% >>>',
  '186G ULTRA LIGHT >>>',
  'WET-GRIP CPU LUGS >>>',
];

const DEFAULT_REVIEWS: RunnerBibReview[] = [
  { bib: '#A0412 · 陆明川', pbTag: '-04:12 PB', quote: '“35 公里后碳板推进依旧干脆，上马直接跑进 256！”' },
  { bib: '#B1188 · 沈星河', pbTag: '-03:05 PB', quote: '“雨战过补给站积水区丝毫不打滑，大底抓地给满分。”' },
  { bib: '#C0735 · 许南风', pbTag: '2:58:19', quote: '“186g 上脚几乎无感，后程步频稳稳锁在 184。”' },
];

const STYLES = `
.k18-bib-root,
.k18-bib-root *,
.k18-bib-root *::before,
.k18-bib-root *::after {
  box-sizing: border-box;
}
.k18-bib-root {
  width: 100%;
  max-width: 540px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-bib-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-bib-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k18-bib-title { font-size: 13px; font-weight: 800; }
.k18-bib-pause {
  appearance: none;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-volt-lime, #bef264);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.k18-bib-lanes { width: 100%; min-width: 0; }
.k18-bib-lane {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  padding: 3px 0;
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k18-bib-lane + .k18-bib-lane { margin-top: 8px; }
.k18-bib-belt {
  display: flex;
  width: max-content;
  gap: 8px;
  animation: k18-race-left 18s linear infinite;
}
.k18-bib-belt-rev { animation: k18-race-right 25s linear infinite; }
.k18-bib-lanes:hover .k18-bib-belt,
.k18-bib-lanes:focus-within .k18-bib-belt,
.k18-bib-root[data-k18-paused="1"] .k18-bib-belt {
  animation-play-state: paused;
}
.k18-bib-group {
  display: flex;
  align-items: stretch;
  gap: 8px;
  flex-shrink: 0;
}
.k18-bib-ticker {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 5px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 900;
  transform: skewX(-10deg);
  white-space: nowrap;
}
.k18-bib-ticker span { display: inline-block; transform: skewX(10deg); }
.k18-bib-card {
  width: 215px;
  padding: 9px 10px;
  border-radius: 9px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  flex-shrink: 0;
}
.k18-bib-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 5px;
}
.k18-bib-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
  color: var(--k18-accent-bright, #ff7a33);
}
.k18-bib-pb {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--k18-volt-lime, #bef264);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 9px;
  font-weight: 900;
}
.k18-bib-quote {
  font-size: 11px;
  line-height: 1.45;
  color: var(--k18-text, #f3f5f7);
}
@keyframes k18-race-left {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes k18-race-right {
  from { transform: translateX(-50%); }
  to { transform: translateX(0); }
}
.k18-bib-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k18-bib-lane {
    overflow-x: auto;
    mask-image: none;
    -webkit-mask-image: none;
  }
  .k18-bib-belt,
  .k18-bib-belt-rev {
    animation: none !important;
    width: auto;
  }
  .k18-bib-group[aria-hidden="true"] {
    display: none;
  }
}
`;

export function MarqueeWall({
  title = '赛事号码布与破三跑者口碑墙',
  tickers = DEFAULT_TICKERS,
  reviews = DEFAULT_REVIEWS,
  defaultPaused = false,
  className,
}: MarqueeWallProps) {
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const safeTickers = tickers.length > 0 ? tickers : DEFAULT_TICKERS;
  const safeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;

  return (
    <div
      className={className ? `k18-bib-root ${className}` : 'k18-bib-root'}
      data-k18-paused={paused ? '1' : '0'}
    >
      <style>{STYLES}</style>
      <div className="k18-bib-head">
        <span className="k18-bib-title">{title}</span>
        <button
          type="button"
          className="k18-bib-pause"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '恢复播报' : '暂停播报'}
        </button>
      </div>

      <div className="k18-bib-lanes">
        <div className="k18-bib-lane">
          <div className="k18-bib-belt">
            <div className="k18-bib-group">
              {safeTickers.map((t, idx) => (
                <span key={`ta-${idx}`} className="k18-bib-ticker">
                  <span>{t}</span>
                </span>
              ))}
            </div>
            <div className="k18-bib-group" aria-hidden="true">
              {safeTickers.map((t, idx) => (
                <span key={`tb-${idx}`} className="k18-bib-ticker">
                  <span>{t}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="k18-bib-lane">
          <div className="k18-bib-belt k18-bib-belt-rev">
            <div className="k18-bib-group">
              {safeReviews.map((item, idx) => (
                <article key={`ra-${idx}`} className="k18-bib-card">
                  <div className="k18-bib-card-top">
                    <span className="k18-bib-num">{item.bib}</span>
                    <span className="k18-bib-pb">{item.pbTag}</span>
                  </div>
                  <div className="k18-bib-quote">{item.quote}</div>
                </article>
              ))}
            </div>
            <div className="k18-bib-group" aria-hidden="true">
              {safeReviews.map((item, idx) => (
                <article key={`rb-${idx}`} className="k18-bib-card">
                  <div className="k18-bib-card-top">
                    <span className="k18-bib-num">{item.bib}</span>
                    <span className="k18-bib-pb">{item.pbTag}</span>
                  </div>
                  <div className="k18-bib-quote">{item.quote}</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
