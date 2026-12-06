import { Fragment, useState } from 'react';

export interface CriticQuote {
  id: string;
  quote: string;
  source: string;
}

export interface MarqueeWallProps {
  kicker?: string;
  quotes?: CriticQuote[];
  houses?: string[];
  className?: string;
}

const DEFAULT_QUOTES: CriticQuote[] = [
  { id: 'q1', quote: '“纸面留白如丝绒折光般克制”', source: '· 巴黎书评' },
  { id: 'q2', quote: '“年度最具收藏价值的时装季刊”', source: '· 东京书店大赏' },
  { id: 'q3', quote: '“铅印衬线与棉纸肌理的教科书级平衡”', source: '· 米兰版式年鉴' },
];

const DEFAULT_HOUSES: string[] = [
  'MAISON VALÉRIE',
  'ATELIER MARAIS',
  'PRESSES DE LYON',
  'SARTORIA MILANO',
];

const STYLES = `
.k09-mrq-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 16px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  overflow: hidden;
  overflow: clip;
}
.k09-mrq-root,
.k09-mrq-root *,
.k09-mrq-root *::before,
.k09-mrq-root *::after {
  box-sizing: border-box;
}
.k09-mrq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 9px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 12px;
}
.k09-mrq-kicker {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k09-muted, #635850);
}
.k09-mrq-toggle {
  appearance: none;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 1px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-mrq-toggle[aria-pressed='true'] {
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
}
.k09-mrq-lanes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k09-mrq-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-top: 1px solid var(--k09-border, #dfd7ca);
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  padding: 9px 0;
  background-color: var(--k09-paper, #fffdf9);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
}
.k09-mrq-viewport--houses {
  background-color: var(--k09-surface, #f3eee6);
}
.k09-mrq-belt {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: k09-mrq-left 28s linear infinite;
}
.k09-mrq-belt--reverse {
  animation: k09-mrq-right 32s linear infinite;
}
.k09-mrq-lanes:hover .k09-mrq-belt,
.k09-mrq-lanes:focus-within .k09-mrq-belt,
.k09-mrq-root[data-paused='true'] .k09-mrq-belt {
  animation-play-state: paused;
}
.k09-mrq-group {
  display: inline-flex;
  align-items: center;
  gap: 18px;
  padding-right: 18px;
  flex-shrink: 0;
}
.k09-mrq-quote {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 13.5px;
  color: var(--k09-text, #1c1714);
  white-space: nowrap;
}
.k09-mrq-source {
  font-style: normal;
  font-size: 11px;
  color: var(--k09-muted, #635850);
  margin-left: 5px;
}
.k09-mrq-fleuron {
  color: var(--k09-accent, #8c1d2c);
  font-size: 11px;
  flex-shrink: 0;
}
.k09-mrq-house {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--k09-text, #1c1714);
  white-space: nowrap;
  text-transform: uppercase;
}
@keyframes k09-mrq-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes k09-mrq-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.k09-mrq-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k09-mrq-root,
  .k09-mrq-root *,
  .k09-mrq-root *::before,
  .k09-mrq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k09-mrq-viewport {
    overflow-x: auto;
    -webkit-mask-image: none;
    mask-image: none;
  }
  .k09-mrq-belt {
    animation: none !important;
    transform: none !important;
    width: auto;
  }
  .k09-mrq-clone {
    display: none;
  }
}
`;

export function MarqueeWall({
  kicker = 'REVIEWS & MASTHEADS · 刊评与合作工坊',
  quotes = DEFAULT_QUOTES,
  houses = DEFAULT_HOUSES,
  className,
}: MarqueeWallProps) {
  const safeQuotes = quotes.length > 0 ? quotes : DEFAULT_QUOTES;
  const safeHouses = houses.length > 0 ? houses : DEFAULT_HOUSES;
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={className ? `k09-mrq-root ${className}` : 'k09-mrq-root'}
      data-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k09-mrq-head">
        <span className="k09-mrq-kicker">{kicker}</span>
        <button
          type="button"
          className="k09-mrq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '继续滚动' : '暂停滚动'}
        </button>
      </div>

      <div className="k09-mrq-lanes">
        <div className="k09-mrq-viewport" aria-label="刊物评论跑马灯">
          <div className="k09-mrq-belt">
            <div className="k09-mrq-group">
              {safeQuotes.map((q) => (
                <Fragment key={q.id}>
                  <span className="k09-mrq-quote">
                    {q.quote}
                    <span className="k09-mrq-source">{q.source}</span>
                  </span>
                  <span className="k09-mrq-fleuron" aria-hidden="true">
                    ✦
                  </span>
                </Fragment>
              ))}
            </div>
            <div className="k09-mrq-group k09-mrq-clone" aria-hidden="true">
              {safeQuotes.map((q) => (
                <Fragment key={`${q.id}-clone`}>
                  <span className="k09-mrq-quote">
                    {q.quote}
                    <span className="k09-mrq-source">{q.source}</span>
                  </span>
                  <span className="k09-mrq-fleuron">✦</span>
                </Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="k09-mrq-viewport k09-mrq-viewport--houses" aria-label="合作高定工坊与印厂">
          <div className="k09-mrq-belt k09-mrq-belt--reverse">
            <div className="k09-mrq-group">
              {safeHouses.map((house, idx) => (
                <Fragment key={`${house}-${idx}`}>
                  <span className="k09-mrq-house">{house}</span>
                  <span className="k09-mrq-fleuron" aria-hidden="true">
                    ✦
                  </span>
                </Fragment>
              ))}
            </div>
            <div className="k09-mrq-group k09-mrq-clone" aria-hidden="true">
              {safeHouses.map((house, idx) => (
                <Fragment key={`${house}-${idx}-clone`}>
                  <span className="k09-mrq-house">{house}</span>
                  <span className="k09-mrq-fleuron">✦</span>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
