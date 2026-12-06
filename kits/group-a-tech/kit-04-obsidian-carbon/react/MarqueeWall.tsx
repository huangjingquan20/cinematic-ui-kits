import { useState } from 'react';

export interface CarbonPaddockQuote {
  text: string;
  author: string;
}

export interface MarqueeWallProps {
  plaques?: string[];
  quotes?: CarbonPaddockQuote[];
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_PLAQUES: string[] = [
  'AUTOCLAVE 180°C',
  'T1100G PREPREG',
  'CNC 5-AXIS TI',
  'TORQUE 42 N·m',
  'CFD 0.24 Cd',
];

const DEFAULT_QUOTES: CarbonPaddockQuote[] = [
  { text: '「装车孔位零公差，高速车头极其稳定」', author: 'GT3 车队主技师 · 上海国际赛车场' },
  { text: '「3K 哑光斜纹质感拉满，实测减重 2.4kg」', author: '赛道日车主 · 宁波站' },
  { text: '「刹车导风管连续十圈直降 65°C 盘温」', author: '机能改装主理人 · 珠海站' },
  { text: '「独立扭矩标定卡配钛合金螺丝，细节惊艳」', author: '工业硬件设计师 · 深圳' },
];

const STYLES = `
.k04-pdk-root,
.k04-pdk-root *,
.k04-pdk-root *::before,
.k04-pdk-root *::after { box-sizing: border-box; }
.k04-pdk-root {
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 12px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.026) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-pdk-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k04-pdk-title {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k04-pdk-pause {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-text, #f4f4f6);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 9px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
}
.k04-pdk-pause[aria-pressed="true"] {
  background: var(--k04-accent, #f97316);
  border-color: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-pdk-pause:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-pdk-pause[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-pdk-lanes { display: flex; flex-direction: column; gap: 8px; }
.k04-pdk-lane {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
.k04-pdk-track { display: flex; width: max-content; will-change: transform; }
.k04-pdk-track-l { animation: k04-pdk-left 18s linear infinite; }
.k04-pdk-track-r { animation: k04-pdk-right 28s linear infinite; }
.k04-pdk-root:hover .k04-pdk-track,
.k04-pdk-root:focus-within .k04-pdk-track,
.k04-pdk-root[data-paused="1"] .k04-pdk-track { animation-play-state: paused; }
@keyframes k04-pdk-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes k04-pdk-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
.k04-pdk-list { display: flex; gap: 8px; padding-right: 8px; flex-shrink: 0; }
.k04-pdk-plaque {
  flex-shrink: 0;
  padding: 5px 11px;
  background: #0c0d11;
  border: 1px solid var(--k04-border, #2c2f38);
  border-left: 3px solid var(--k04-accent, #f97316);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
}
.k04-pdk-quote {
  width: 224px;
  flex-shrink: 0;
  padding: 8px 10px;
  background: #0d0e13;
  border: 1px solid var(--k04-border, #2c2f38);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.k04-pdk-qtxt { font-size: 11px; color: var(--k04-text, #f4f4f6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-pdk-qby { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 9px; color: var(--k04-accent-alt, #fb923c); }
@media (prefers-reduced-motion: reduce) {
  .k04-pdk-root, .k04-pdk-root *, .k04-pdk-root *::before, .k04-pdk-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k04-pdk-track { animation: none !important; }
  .k04-pdk-lane { overflow-x: auto; overflow-y: hidden; mask-image: none; -webkit-mask-image: none; }
  .k04-pdk-list[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  plaques = DEFAULT_PLAQUES,
  quotes = DEFAULT_QUOTES,
  defaultPaused = false,
  className = '',
}: MarqueeWallProps) {
  const safePlaques = plaques.length > 0 ? plaques : DEFAULT_PLAQUES;
  const safeQuotes = quotes.length > 0 ? quotes : DEFAULT_QUOTES;
  const [paused, setPaused] = useState<boolean>(defaultPaused);

  const renderPlaques = (dup: boolean) => (
    <div className="k04-pdk-list" aria-hidden={dup ? 'true' : undefined}>
      {safePlaques.map((p, i) => (
        <span key={`${dup ? 'd' : 'm'}-${i}`} className="k04-pdk-plaque">
          {p}
        </span>
      ))}
    </div>
  );

  const renderQuotes = (dup: boolean) => (
    <div className="k04-pdk-list" aria-hidden={dup ? 'true' : undefined}>
      {safeQuotes.map((q, i) => (
        <article key={`${dup ? 'd' : 'm'}-${i}`} className="k04-pdk-quote">
          <span className="k04-pdk-qtxt">{q.text}</span>
          <span className="k04-pdk-qby">{q.author}</span>
        </article>
      ))}
    </div>
  );

  return (
    <>
      <style>{STYLES}</style>
      <section
        className={`k04-pdk-root ${className}`.trim()}
        data-paused={paused ? '1' : '0'}
        aria-label="双轨围场碳纤跑马灯"
      >
        <div className="k04-pdk-head">
          <span className="k04-pdk-title">热压罐碳纤产线 · PADDOCK RIBBON</span>
          <button
            type="button"
            className="k04-pdk-pause"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? '继续' : '暂停'}
          </button>
        </div>
        <div className="k04-pdk-lanes">
          <div className="k04-pdk-lane">
            <div className="k04-pdk-track k04-pdk-track-l">
              {renderPlaques(false)}
              {renderPlaques(true)}
            </div>
          </div>
          <div className="k04-pdk-lane">
            <div className="k04-pdk-track k04-pdk-track-r">
              {renderQuotes(false)}
              {renderQuotes(true)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default MarqueeWall;
