import { Fragment, useState } from 'react';

export interface MarqueeWallProps {
  kicker?: string;
  positiveSpecs?: string[];
  negativeVenues?: string[];
  defaultPaused?: boolean;
}

const DEFAULT_POSITIVE = [
  'ILFORD MULTIGRADE FB CLASSIC 315G',
  'SELENIUM TONED D-MAX 2.28',
  'ZONE SYSTEM 0–X CALIBRATED',
];

const DEFAULT_NEGATIVE = [
  'ARLES PHOTOGRAPHY ARCHIVE',
  'TOKYO METROPOLITAN MUSEUM',
  'BASEL BARYTA MONOGRAPH',
  'ATELIER ARGENTUM · 2026',
];

const STYLES = `
.k12-tick-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-tick-root *, .k12-tick-root *::before, .k12-tick-root *::after {
  box-sizing: border-box;
}
.k12-tick-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.k12-tick-kicker {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-tick-toggle {
  appearance: none;
  padding: 5px 11px;
  border: 1px solid var(--k12-accent, #111111);
  border-radius: 0;
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}
.k12-tick-toggle:hover, .k12-tick-toggle[aria-pressed='true'] {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-tick-toggle:active { transform: translateY(1px); }
.k12-tick-toggle:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-tick-lanes {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--k12-accent, #111111);
  overflow: hidden;
}
.k12-tick-band {
  width: 100%;
  overflow: hidden;
  display: flex;
  padding: 9px 0;
}
.k12-tick-band-pos {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  border-bottom: 1px solid var(--k12-accent, #111111);
}
.k12-tick-band-neg {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-tick-belt {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 14px;
  padding-right: 14px;
  will-change: transform;
  animation: k12-tick-fwd 24s linear infinite;
}
.k12-tick-band-neg .k12-tick-belt {
  animation-name: k12-tick-rev;
  animation-duration: 28s;
}
.k12-tick-lanes:hover .k12-tick-belt,
.k12-tick-lanes:focus-within .k12-tick-belt,
.k12-tick-root[data-paused='true'] .k12-tick-belt {
  animation-play-state: paused;
}
@keyframes k12-tick-fwd {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-100%, 0, 0); }
}
@keyframes k12-tick-rev {
  from { transform: translate3d(-100%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.k12-tick-entry {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.k12-tick-plus {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 12px;
  opacity: 0.55;
  flex-shrink: 0;
}
@media (max-width: 440px) {
  .k12-tick-root { padding: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-tick-root *, .k12-tick-root *::before, .k12-tick-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k12-tick-belt { animation: none !important; transform: none !important; }
  .k12-tick-clone { display: none !important; }
  .k12-tick-band { overflow-x: auto; padding: 9px 10px; }
}
`;

export function MarqueeWall({
  kicker = 'FILM-EDGE TICKER · 正负双轨片带',
  positiveSpecs,
  negativeVenues,
  defaultPaused = false,
}: MarqueeWallProps = {}) {
  const safePos = positiveSpecs && positiveSpecs.length > 0 ? positiveSpecs : DEFAULT_POSITIVE;
  const safeNeg = negativeVenues && negativeVenues.length > 0 ? negativeVenues : DEFAULT_NEGATIVE;
  const [paused, setPaused] = useState(Boolean(defaultPaused));

  const renderBelt = (entries: string[], prefix: string, isClone: boolean) => (
    <div
      className={isClone ? 'k12-tick-belt k12-tick-clone' : 'k12-tick-belt'}
      aria-hidden={isClone || undefined}
    >
      {entries.map((entry, idx) => (
        <Fragment key={`${prefix}-${isClone ? 'c' : 'o'}-${idx}`}>
          <span className="k12-tick-entry">{entry}</span>
          <span className="k12-tick-plus" aria-hidden="true">+</span>
        </Fragment>
      ))}
    </div>
  );

  return (
    <section className="k12-tick-root" data-paused={String(paused)} aria-label="银盐暗房正负片信息带">
      <style>{STYLES}</style>
      <div className="k12-tick-head">
        <span className="k12-tick-kicker">{kicker}</span>
        <button
          type="button"
          className="k12-tick-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '继续片带' : '暂停片带'}
        </button>
      </div>

      <div className="k12-tick-lanes">
        <div className="k12-tick-band k12-tick-band-pos">
          {renderBelt(safePos, 'pos', false)}
          {renderBelt(safePos, 'pos', true)}
        </div>
        <div className="k12-tick-band k12-tick-band-neg">
          {renderBelt(safeNeg, 'neg', false)}
          {renderBelt(safeNeg, 'neg', true)}
        </div>
      </div>
    </section>
  );
}

export default MarqueeWall;
