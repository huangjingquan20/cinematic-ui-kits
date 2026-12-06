import React, { useState } from 'react';

export interface MarqueeAccolade {
  id: string;
  title: string;
  caption: string;
}

export interface MarqueeWallProps {
  items?: MarqueeAccolade[];
  durationSec?: number;
  className?: string;
}

const DEFAULT_ITEMS: MarqueeAccolade[] = [
  { id: 'gp', title: 'GENÈVE GRAND PRIX', caption: '日内瓦制表大赏' },
  { id: 'pv', title: 'PLACE VENDÔME', caption: '巴黎芳登广场沙龙' },
  { id: 'pg', title: 'POINÇON DE GENÈVE', caption: '日内瓦印记认证' },
  { id: 'a8', title: 'ATELIER NO. VIII', caption: '年度高定典藏' },
  { id: 'ch', title: 'CHRONOMÈTRE', caption: '天文台级精密校准' },
  { id: 'vl', title: 'PRIVATE VAULT', caption: '全球藏家私享名录' },
];

const STYLES = `
.k08-marquee-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%; min-width: 0;
  max-width: 560px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-marquee-stage, .k08-marquee-stage *, .k08-marquee-stage *::before, .k08-marquee-stage *::after { box-sizing: border-box; }
.k08-marquee-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-marquee { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.52), inset 0 0 0 1px rgba(212, 175, 55, 0.14); overflow: hidden; }
.k08-marquee-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 14px; border-bottom: 1px solid rgba(212, 175, 55, 0.16); }
.k08-marquee-kicker { font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; }
.k08-marquee-toggle { appearance: none; border: 1px solid rgba(212, 175, 55, 0.34); background: rgba(212, 175, 55, 0.08); color: var(--k08-gold-soft); padding: 4px 10px; border-radius: 2px; font-family: var(--k08-font-serif); font-size: 11px; letter-spacing: 0.08em; cursor: pointer; flex-shrink: 0; transition: background-color 280ms var(--k08-ease), border-color 280ms var(--k08-ease); }
.k08-marquee-toggle:hover, .k08-marquee-toggle[aria-pressed="true"] { background: rgba(212, 175, 55, 0.22); border-color: var(--k08-gold-soft); }
.k08-marquee-viewport { position: relative; overflow: hidden; padding: 16px 0; mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%); -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%); }
.k08-marquee-track { display: flex; width: max-content; will-change: transform; animation-name: k08-marquee-scroll; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes k08-marquee-scroll { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
.k08-marquee-viewport:hover .k08-marquee-track, .k08-marquee-viewport:focus-within .k08-marquee-track, .k08-marquee-stage.k08-is-paused .k08-marquee-track { animation-play-state: paused; }
.k08-marquee-group { display: flex; align-items: center; flex-shrink: 0; }
.k08-marquee-item { display: inline-flex; align-items: center; gap: 14px; margin-right: 14px; white-space: nowrap; }
.k08-marquee-plaque { padding: 9px 14px; background: rgba(212, 175, 55, 0.05); border: 1px solid rgba(212, 175, 55, 0.22); border-radius: 2px; display: flex; flex-direction: column; gap: 2px; transition: border-color 320ms var(--k08-ease), background-color 320ms var(--k08-ease); }
.k08-marquee-plaque:hover { border-color: var(--k08-gold-soft); background: rgba(212, 175, 55, 0.12); }
.k08-marquee-title { font-family: var(--k08-font-serif); font-size: 11px; letter-spacing: 0.14em; color: var(--k08-gold-soft); }
.k08-marquee-cap { font-size: 11.5px; color: var(--k08-text); letter-spacing: 0.04em; }
.k08-marquee-gem { width: 10px; height: 10px; color: var(--k08-accent); flex-shrink: 0; }
@media (prefers-reduced-motion: reduce) {
  .k08-marquee-viewport { mask-image: none; -webkit-mask-image: none; padding: 14px; }
  .k08-marquee-track { animation: none; width: auto; }
  .k08-marquee-group { flex-wrap: wrap; justify-content: center; gap: 10px; }
  .k08-marquee-group[aria-hidden="true"] { display: none; }
  .k08-marquee-item { margin-right: 0; gap: 0; }
  .k08-marquee-gem { display: none; }
}
`;

export function MarqueeWall({
  items = DEFAULT_ITEMS,
  durationSec = 28,
  className = '',
}: MarqueeWallProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={['k08-stage', 'k08-marquee-stage', paused ? 'k08-is-paused' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      <style>{STYLES}</style>
      <section className="k08-marquee" aria-label="Maison Aurelia 高定世家赞誉画廊带">
        <header className="k08-marquee-head">
          <span className="k08-marquee-kicker">MAISON ACCOLADES · 藏家与大赏名录</span>
          <button
            type="button"
            className="k08-marquee-toggle"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? '继续' : '暂停'}
          </button>
        </header>

        <div className="k08-marquee-viewport" tabIndex={0} aria-label="高定世家赞誉画廊，悬停或聚焦自动暂停">
          <div className="k08-marquee-track" style={{ animationDuration: `${durationSec}s` }}>
            <div className="k08-marquee-group">
              {safeItems.map((item) => (
                <div key={`a-${item.id}`} className="k08-marquee-item">
                  <div className="k08-marquee-plaque">
                    <span className="k08-marquee-title">{item.title}</span>
                    <span className="k08-marquee-cap">{item.caption}</span>
                  </div>
                  <svg className="k08-marquee-gem" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
                  </svg>
                </div>
              ))}
            </div>
            <div className="k08-marquee-group" aria-hidden="true">
              {safeItems.map((item) => (
                <div key={`b-${item.id}`} className="k08-marquee-item">
                  <div className="k08-marquee-plaque">
                    <span className="k08-marquee-title">{item.title}</span>
                    <span className="k08-marquee-cap">{item.caption}</span>
                  </div>
                  <svg className="k08-marquee-gem" viewBox="0 0 12 12" fill="none">
                    <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
                  </svg>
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
