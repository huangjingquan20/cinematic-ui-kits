import React, { useState } from 'react';

export interface SwissMarqueeInstitution {
  index: string;
  name: string;
}

export interface SwissMarqueeMaxim {
  tag: string;
  text: string;
}

export interface MarqueeWallProps {
  className?: string;
  title?: string;
  topTrack?: SwissMarqueeInstitution[];
  bottomTrack?: SwissMarqueeMaxim[];
  defaultPaused?: boolean;
}

const DEFAULT_TOP_TRACK: SwissMarqueeInstitution[] = [
  { index: '01', name: 'KUNSTHALLE ZÜRICH' },
  { index: '02', name: 'ETH ARCHITEKTUR' },
  { index: '03', name: 'BASEL KUNSTHALLE' },
  { index: '04', name: 'VITRA DESIGN ARCHIV' },
  { index: '05', name: 'GENÈVE HORLOGERIE' },
  { index: '06', name: 'WINTERTHUR MODUL' },
];

const DEFAULT_BOTTOM_TRACK: SwissMarqueeMaxim[] = [
  { tag: 'ZH-01', text: '“秩序即清晰之始” · 苏黎世设计年鉴' },
  { tag: 'DIN', text: 'DIN 1451 精密排印规范' },
  { tag: '8MM', text: 'MODULOR 8MM 基准网格' },
  { tag: 'ZH-04', text: '“少即精确” · 精密造物卷宗' },
  { tag: '1957', text: 'HELVETICA ARCHIV 1957' },
  { tag: '√2', text: 'GRID PROPORTION 1 : 1.414' },
];

const STYLES = `
.k07-marquee-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%; min-width: 0;
  max-width: 560px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-marquee-stage, .k07-marquee-stage *, .k07-marquee-stage *::before, .k07-marquee-stage *::after { box-sizing: border-box; }
.k07-marquee-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-marquee-box { background: var(--k07-surface); border: 1px solid var(--k07-border); overflow: hidden; }
.k07-marquee-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-bottom: 1px solid var(--k07-border); }
.k07-marquee-meta { display: flex; align-items: center; gap: 8px; font-family: var(--k07-font-mono); font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); min-width: 0; }
.k07-marquee-state { color: var(--k07-accent); font-weight: 700; flex-shrink: 0; }
.k07-marquee-toggle { appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 4px 10px; font-family: var(--k07-font-sans); font-size: 11px; font-weight: 700; cursor: pointer; flex-shrink: 0; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-marquee-toggle:hover { background: var(--k07-text); color: #ffffff; }
.k07-marquee-toggle[aria-pressed="true"] { background: var(--k07-accent); border-color: var(--k07-accent); color: #ffffff; }
.k07-marquee-viewport { position: relative; overflow: hidden; padding: 12px 0; display: flex; flex-direction: column; gap: 10px; mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%); -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%); }
.k07-marquee-track { display: flex; width: max-content; will-change: transform; animation: k07-marquee-run 28s linear infinite; }
.k07-marquee-track-rev { animation-duration: 34s; animation-direction: reverse; }
@keyframes k07-marquee-run { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
.k07-marquee-viewport:hover .k07-marquee-track, .k07-marquee-viewport:focus-within .k07-marquee-track, .k07-marquee-stage.k07-is-paused .k07-marquee-track { animation-play-state: paused; }
.k07-marquee-group { display: flex; align-items: center; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k07-marquee-plaque { display: inline-flex; align-items: center; gap: 8px; padding: 7px 11px; background: var(--k07-bg); border: 1px solid var(--k07-border); white-space: nowrap; transition: border-color 160ms var(--k07-ease), background-color 160ms var(--k07-ease); }
.k07-marquee-plaque:hover { border-color: var(--k07-border-strong); background: var(--k07-surface); }
.k07-marquee-idx { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); }
.k07-marquee-pip { width: 5px; height: 5px; background: var(--k07-accent); display: inline-block; flex-shrink: 0; }
.k07-marquee-name { font-family: var(--k07-font-mono); font-size: 11px; font-weight: 700; letter-spacing: 0.06em; color: var(--k07-text); }
.k07-marquee-quote { display: inline-flex; align-items: center; gap: 8px; padding: 6px 11px; background: var(--k07-surface); border: 1px solid var(--k07-border); font-size: 11px; font-weight: 600; color: var(--k07-text); white-space: nowrap; }
.k07-marquee-quote-tag { font-family: var(--k07-font-mono); font-size: 9px; color: var(--k07-accent); letter-spacing: 0.06em; }
@media (prefers-reduced-motion: reduce) {
  .k07-marquee-viewport { mask-image: none; -webkit-mask-image: none; padding: 12px; }
  .k07-marquee-track { animation: none; width: auto; }
  .k07-marquee-group { flex-wrap: wrap; padding-right: 0; }
  .k07-marquee-group[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  className = '',
  title = 'COLOPHON · ZÜRICH ARCHIV',
  topTrack = DEFAULT_TOP_TRACK,
  bottomTrack = DEFAULT_BOTTOM_TRACK,
  defaultPaused = false,
}: MarqueeWallProps): React.ReactElement {
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const topItems = topTrack.length > 0 ? topTrack : DEFAULT_TOP_TRACK;
  const bottomItems = bottomTrack.length > 0 ? bottomTrack : DEFAULT_BOTTOM_TRACK;

  return (
    <div
      className={['k07-root', 'k07-marquee-stage', paused ? 'k07-is-paused' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      <style>{STYLES}</style>
      <section className="k07-marquee-box" aria-label="苏黎世建筑年展机构铭牌跑马灯">
        <header className="k07-marquee-head">
          <div className="k07-marquee-meta">
            <span>{title}</span>
            <span className="k07-marquee-state">{paused ? 'PAUSED' : 'RUNNING'}</span>
          </div>
          <button
            type="button"
            className="k07-marquee-toggle"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? '继续滚动' : '暂停滚动'}
          </button>
        </header>

        <div className="k07-marquee-viewport" tabIndex={0} aria-label="机构与排印铭牌滚动带，悬停或聚焦自动暂停">
          <div className="k07-marquee-track">
            <div className="k07-marquee-group">
              {topItems.map((item) => (
                <div key={`a-${item.index}-${item.name}`} className="k07-marquee-plaque">
                  <span className="k07-marquee-idx">{item.index}</span>
                  <span className="k07-marquee-pip" aria-hidden="true" />
                  <span className="k07-marquee-name">{item.name}</span>
                </div>
              ))}
            </div>
            <div className="k07-marquee-group" aria-hidden="true">
              {topItems.map((item) => (
                <div key={`b-${item.index}-${item.name}`} className="k07-marquee-plaque">
                  <span className="k07-marquee-idx">{item.index}</span>
                  <span className="k07-marquee-pip" />
                  <span className="k07-marquee-name">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="k07-marquee-track k07-marquee-track-rev">
            <div className="k07-marquee-group">
              {bottomItems.map((item) => (
                <div key={`qa-${item.tag}-${item.text}`} className="k07-marquee-quote">
                  <span className="k07-marquee-quote-tag">{item.tag}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
            <div className="k07-marquee-group" aria-hidden="true">
              {bottomItems.map((item) => (
                <div key={`qb-${item.tag}-${item.text}`} className="k07-marquee-quote">
                  <span className="k07-marquee-quote-tag">{item.tag}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MarqueeWall;
