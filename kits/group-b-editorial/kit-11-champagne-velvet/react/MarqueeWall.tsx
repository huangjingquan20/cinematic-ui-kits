import { Fragment, useState } from 'react';

export interface MarqueeWallProps {
  kicker?: string;
  quotes?: string[];
  tags?: string[];
  defaultPaused?: boolean;
}

const DEFAULT_QUOTES = [
  '「开匣如触暖绒，香槟玫瑰留香逾十二小时」',
  '「24K 烫金私印与珠光火漆极具高定仪式感」',
  '「丝绒内胆阻尼丝滑，赠礼瞬间俘获目光」',
];

const DEFAULT_TAGS = [
  'GRASSE · 格拉斯庄园',
  'LYON VELVET · 里昂丝绒',
  'PLACE VENDÔME · 巴黎沙龙',
  'MAISON SOLÉA · N°11',
];

const STYLES = `
.k11-mrq-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 50% 50%, rgba(231, 207, 164, 0.08), transparent 70%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.48), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-mrq-root *, .k11-mrq-root *::before, .k11-mrq-root *::after {
  box-sizing: border-box;
}
.k11-mrq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k11-mrq-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-mrq-btn {
  appearance: none;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(231, 207, 164, 0.42);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-accent-bright, #f6e7c8);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: border-color 0.26s ease, background-color 0.26s ease, transform 0.2s ease;
}
.k11-mrq-btn:hover {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: var(--k11-surface-elevated, #33252d);
}
.k11-mrq-btn:active {
  transform: scale(0.96);
}
.k11-mrq-btn:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-mrq-lanes {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 0;
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  border: 1px dashed rgba(231, 207, 164, 0.26);
  overflow: hidden;
}
.k11-mrq-lanes::before, .k11-mrq-lanes::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 34px;
  z-index: 2;
  pointer-events: none;
}
.k11-mrq-lanes::before {
  left: 0;
  background: linear-gradient(90deg, var(--k11-surface, #261c22), transparent);
}
.k11-mrq-lanes::after {
  right: 0;
  background: linear-gradient(270deg, var(--k11-surface, #261c22), transparent);
}
.k11-mrq-viewport {
  width: 100%;
  overflow: hidden;
  display: flex;
}
.k11-mrq-track {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 10px;
  padding-right: 10px;
  will-change: transform;
  animation: k11-mrq-left 26s linear infinite;
}
.k11-mrq-viewport[data-dir='right'] .k11-mrq-track {
  animation-name: k11-mrq-right;
  animation-duration: 30s;
}
.k11-mrq-lanes:hover .k11-mrq-track,
.k11-mrq-lanes:focus-within .k11-mrq-track,
.k11-mrq-root[data-paused='true'] .k11-mrq-track {
  animation-play-state: paused;
}
@keyframes k11-mrq-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-100%, 0, 0); }
}
@keyframes k11-mrq-right {
  from { transform: translate3d(-100%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.k11-mrq-pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 13px;
  border-radius: 999px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid rgba(231, 207, 164, 0.34);
  font-size: 12px;
  color: var(--k11-text, #f8f1e9);
  white-space: nowrap;
}
.k11-mrq-pill-soft {
  font-family: var(--k11-serif, 'Baskerville', 'Songti SC', Georgia, serif);
  color: var(--k11-accent-bright, #f6e7c8);
  background-color: rgba(51, 37, 45, 0.86);
}
.k11-mrq-knot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 12px;
  color: var(--k11-accent, #e7cfa4);
  flex-shrink: 0;
}
@media (max-width: 440px) {
  .k11-mrq-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-mrq-root *, .k11-mrq-root *::before, .k11-mrq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k11-mrq-track { animation: none !important; transform: none !important; }
  .k11-mrq-clone { display: none !important; }
  .k11-mrq-viewport { overflow-x: auto; padding: 0 10px; }
}
`;

export function MarqueeWall({
  kicker = 'SATIN PRAISE · 沙龙评语丝带',
  quotes,
  tags,
  defaultPaused = false,
}: MarqueeWallProps = {}) {
  const safeQuotes = quotes && quotes.length > 0 ? quotes : DEFAULT_QUOTES;
  const safeTags = tags && tags.length > 0 ? tags : DEFAULT_TAGS;
  const [paused, setPaused] = useState(Boolean(defaultPaused));

  const renderQuoteLane = (isClone: boolean) => (
    <div className={isClone ? 'k11-mrq-track k11-mrq-clone' : 'k11-mrq-track'} aria-hidden={isClone || undefined}>
      {safeQuotes.map((quote, idx) => (
        <Fragment key={`${isClone ? 'qc' : 'q'}-${idx}`}>
          <span className="k11-mrq-pill">{quote}</span>
          <span className="k11-mrq-knot" aria-hidden="true">
            <svg viewBox="0 0 16 12" width="14" height="10" fill="none">
              <path
                d="M8 6C5.6 2.5 2 2 1.4 5.2C1 7.6 4.4 8.6 8 6ZM8 6C10.4 2.5 14 2 14.6 5.2C15 7.6 11.6 8.6 8 6Z"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
          </span>
        </Fragment>
      ))}
    </div>
  );

  const renderTagLane = (isClone: boolean) => (
    <div className={isClone ? 'k11-mrq-track k11-mrq-clone' : 'k11-mrq-track'} aria-hidden={isClone || undefined}>
      {safeTags.map((tag, idx) => (
        <Fragment key={`${isClone ? 'tc' : 't'}-${idx}`}>
          <span className="k11-mrq-pill k11-mrq-pill-soft">{tag}</span>
          <span className="k11-mrq-knot" aria-hidden="true">
            <svg viewBox="0 0 16 12" width="14" height="10" fill="none">
              <circle cx="8" cy="6" r="2.2" fill="currentColor" />
            </svg>
          </span>
        </Fragment>
      ))}
    </div>
  );

  return (
    <section className="k11-mrq-root" data-paused={String(paused)} aria-label="香氛沙龙口碑丝带">
      <style>{STYLES}</style>
      <div className="k11-mrq-head">
        <span className="k11-mrq-kicker">{kicker}</span>
        <button
          type="button"
          className="k11-mrq-btn"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '继续丝带' : '暂停丝带'}
        </button>
      </div>

      <div className="k11-mrq-lanes">
        <div className="k11-mrq-viewport" data-dir="left">
          {renderQuoteLane(false)}
          {renderQuoteLane(true)}
        </div>
        <div className="k11-mrq-viewport" data-dir="right">
          {renderTagLane(false)}
          {renderTagLane(true)}
        </div>
      </div>
    </section>
  );
}

export default MarqueeWall;
