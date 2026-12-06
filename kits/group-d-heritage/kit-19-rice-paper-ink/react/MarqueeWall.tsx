import { useId, useState, type CSSProperties } from 'react';

export interface MarqueeSlip {
  id: string;
  quote: string;
  author: string;
  seal: string;
}

export interface MarqueeWallProps {
  title?: string;
  slips?: MarqueeSlip[];
  durationSeconds?: number;
  className?: string;
}

const DEFAULT_SLIPS: MarqueeSlip[] = [
  {
    id: 'shen',
    quote: '“粉青茶盏胎薄釉润，注汤后茶色清透如竹影浮水。”',
    author: '沈砚之 · 苏州茶人',
    seal: '茶',
  },
  {
    id: 'lin',
    quote: '“四尺净皮宣落墨生晕，淡墨五层极富古意，装裱平整。”',
    author: '林清禾 · 策展人',
    seal: '展',
  },
  {
    id: 'gu',
    quote: '“朱砂印泥细腻不渗油，盖在生宣上边缘依然清朗利落。”',
    author: '顾明远 · 篆刻家',
    seal: '印',
  },
  {
    id: 'zhou',
    quote: '“桐木榫卯茶箱契合严密，开匣便有松烟余香，堪称雅器。”',
    author: '周疏影 · 修复师',
    seal: '藏',
  },
];

const STYLES = `
.k19-marq-root,
.k19-marq-root *,
.k19-marq-root *::before,
.k19-marq-root *::after {
  box-sizing: border-box;
}
.k19-marq-root {
  position: relative;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 0 18px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-marq-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-marq-head {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 16px 12px;
}
.k19-marq-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k19-text, #1c1917);
}
.k19-marq-toggle {
  appearance: none;
  padding: 5px 10px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-ink-mid, #3b3530);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease;
}
.k19-marq-toggle[aria-pressed="true"] {
  background: var(--k19-accent, #b83227);
  border-color: var(--k19-accent-deep, #94251c);
  color: var(--k19-surface, #fbf8f2);
}
.k19-marq-viewport {
  position: relative;
  z-index: 1;
  width: 100%;
  overflow: hidden;
  padding: 4px 0;
}
.k19-marq-viewport::before,
.k19-marq-viewport::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 38px;
  z-index: 2;
  pointer-events: none;
}
.k19-marq-viewport::before {
  left: 0;
  background: linear-gradient(90deg, var(--k19-bg, #f6f1e7), rgba(246, 241, 231, 0));
}
.k19-marq-viewport::after {
  right: 0;
  background: linear-gradient(270deg, var(--k19-bg, #f6f1e7), rgba(246, 241, 231, 0));
}
.k19-marq-rail {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: k19-scroll-loop var(--k19-marq-dur, 26s) linear infinite;
}
.k19-marq-root:hover .k19-marq-rail,
.k19-marq-root:focus-within .k19-marq-rail,
.k19-marq-root[data-paused="true"] .k19-marq-rail {
  animation-play-state: paused;
}
@keyframes k19-scroll-loop {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.k19-marq-group {
  display: flex;
  gap: 12px;
  padding-right: 12px;
}
.k19-marq-slip {
  width: 230px;
  flex-shrink: 0;
  padding: 12px 14px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-md, 4px);
  box-shadow: 0 6px 16px -14px rgba(28, 25, 23, 0.35);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}
.k19-marq-quote {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k19-ink-mid, #3b3530);
}
.k19-marq-author-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--k19-border, rgba(28, 25, 23, 0.16));
}
.k19-marq-author {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--k19-text, #1c1917);
}
.k19-marq-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.38);
  transform: rotate(-3deg);
  flex-shrink: 0;
}
.k19-marq-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-marq-rail {
    animation: none !important;
    width: 100%;
  }
  .k19-marq-group[aria-hidden="true"] {
    display: none;
  }
  .k19-marq-group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    padding: 0 12px;
  }
  .k19-marq-slip { width: auto; }
  .k19-marq-viewport::before,
  .k19-marq-viewport::after { display: none; }
}
`;

export function MarqueeWall({
  title = '藏家题跋 · 雅赏长卷',
  slips = DEFAULT_SLIPS,
  durationSeconds = 26,
  className = '',
}: MarqueeWallProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-marquee-${uid}`;
  const [paused, setPaused] = useState(false);

  const railStyle = {
    '--k19-marq-dur': `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div
      className={`k19-marq-root ${className}`.trim()}
      data-k19-marquee=""
      data-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <svg className="k19-marq-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-marq-head">
        <h3 className="k19-marq-title">{title}</h3>
        <button
          type="button"
          className="k19-marq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          <span>{paused ? '续展长卷' : '暂驻品读'}</span>
        </button>
      </div>

      <div className="k19-marq-viewport">
        <div className="k19-marq-rail" style={railStyle}>
          <div className="k19-marq-group">
            {slips.map((slip) => (
              <article key={slip.id} className="k19-marq-slip">
                <p className="k19-marq-quote">{slip.quote}</p>
                <div className="k19-marq-author-row">
                  <span className="k19-marq-author">{slip.author}</span>
                  <span className="k19-marq-seal" aria-hidden="true">
                    {slip.seal}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="k19-marq-group" aria-hidden="true">
            {slips.map((slip) => (
              <article key={`${slip.id}-dup`} className="k19-marq-slip">
                <p className="k19-marq-quote">{slip.quote}</p>
                <div className="k19-marq-author-row">
                  <span className="k19-marq-author">{slip.author}</span>
                  <span className="k19-marq-seal">{slip.seal}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
