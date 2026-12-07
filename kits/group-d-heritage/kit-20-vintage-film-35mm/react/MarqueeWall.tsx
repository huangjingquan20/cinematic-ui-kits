import { useState, type CSSProperties } from 'react';

export interface FilmReviewFrame {
  id: string;
  edgeCode: string;
  swatches: [string, string, string];
  quote: string;
  author: string;
}

export interface MarqueeWallProps {
  frames?: FilmReviewFrame[];
  speedSeconds?: number;
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_FRAMES: FilmReviewFrame[] = [
  {
    id: '01a',
    edgeCode: '▶ 01A · 5219 500T',
    swatches: ['#1c1614', '#c94030', '#f59e0b'],
    quote: '“夜景霓虹的钨丝红晕干净克制，暗部颗粒如丝绒般绵密。”',
    author: '林澈 · 电影摄影指导',
  },
  {
    id: '02a',
    edgeCode: '▶ 02A · 5207 250D',
    swatches: ['#26211c', '#8f7965', '#f3e9dc'],
    quote: '“原厂 ECN-2 除碳极干净，6K 扫描直出就有 2383 影院质感。”',
    author: '周予白 · 纪实摄影师',
  },
  {
    id: '03a',
    edgeCode: '▶ 03A · ARCHIVE',
    swatches: ['#161311', '#c89b54', '#f3e9dc'],
    quote: '“手工巴莱塔放相的中间灰过渡极细腻，高光层次完整留存。”',
    author: '沈砚 · 暗房印相师',
  },
  {
    id: '04a',
    edgeCode: '▶ 04A · 5219 PUSH',
    swatches: ['#1b1512', '#e89c4a', '#c94030'],
    quote: '“迫冲两档仍无死黑，雨夜街灯反光氛围像极了九十年代胶片电影。”',
    author: '陆知行 · 独立导演',
  },
  {
    id: '05a',
    edgeCode: '▶ 05A · 16-BIT',
    swatches: ['#211c18', '#e89c4a', '#f59e0b'],
    quote: '“附赠的接触印相编号小样太具仪式感，客户选片效率提升一倍。”',
    author: '苏明澜 · 视觉总监',
  },
  {
    id: '06a',
    edgeCode: '▶ 06A · 35MM LAB',
    swatches: ['#0d0b0a', '#8f7965', '#e89c4a'],
    quote: '“回寄的无酸底片档案袋严密平整，每一格齿孔都零划痕。”',
    author: '陈默 · 胶片藏家',
  },
];

const STYLES = `
.k20-marq-root,
.k20-marq-root *,
.k20-marq-root *::before,
.k20-marq-root *::after {
  box-sizing: border-box;
}
.k20-marq-root {
  position: relative;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-marq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 14px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.18));
}
.k20-marq-meta {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.36);
}
.k20-marq-btn {
  appearance: none;
  padding: 4px 10px;
  background: var(--k20-surface, #211c18);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid rgba(200, 155, 84, 0.45);
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 160ms ease, border-color 160ms ease;
}
.k20-marq-btn[aria-pressed="true"] {
  background: var(--k20-safelight, #c94030);
  border-color: var(--k20-safelight, #c94030);
  color: var(--k20-text, #f3e9dc);
}
.k20-marq-sprocket {
  height: 13px;
  width: 100%;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(180deg, #0d0b0a 0 2.5px, transparent 2.5px 10.5px, #0d0b0a 10.5px 13px),
    repeating-linear-gradient(90deg, transparent 0 6px, #251f1a 6px 14px, transparent 14px 22px);
  border-top: 1px solid rgba(232, 156, 74, 0.14);
  border-bottom: 1px solid rgba(232, 156, 74, 0.14);
}
.k20-marq-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  padding: 12px 0;
  background: var(--k20-bg, #161311);
}
.k20-marq-viewport::before,
.k20-marq-viewport::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 40px;
  z-index: 2;
  pointer-events: none;
}
.k20-marq-viewport::before { left: 0; background: linear-gradient(90deg, #161311, rgba(22, 19, 17, 0)); }
.k20-marq-viewport::after { right: 0; background: linear-gradient(270deg, #161311, rgba(22, 19, 17, 0)); }
.k20-marq-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: k20-marquee-scroll var(--k20-marq-speed, 28s) linear infinite;
}
.k20-marq-root:hover .k20-marq-track,
.k20-marq-root:focus-within .k20-marq-track,
.k20-marq-root[data-paused="true"] .k20-marq-track {
  animation-play-state: paused;
}
@keyframes k20-marquee-scroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.k20-marq-strip { display: flex; gap: 10px; padding-right: 10px; }
.k20-frame {
  width: 215px;
  flex-shrink: 0;
  padding: 10px 12px;
  background: var(--k20-surface, #211c18);
  border: 1px solid rgba(232, 156, 74, 0.24);
  border-radius: var(--k20-radius-sm, 4px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}
.k20-frame-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k20-frame-code {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--k20-accent, #e89c4a);
}
.k20-swatches { display: inline-flex; gap: 2px; }
.k20-swatch { width: 10px; height: 6px; border-radius: 1px; }
.k20-frame-quote { margin: 0; font-size: 12px; line-height: 1.6; color: var(--k20-text, #f3e9dc); }
.k20-frame-author {
  font-size: 11px;
  color: var(--k20-text-muted, #b5a28f);
  padding-top: 6px;
  border-top: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
}
.k20-marq-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-marq-root *,
  .k20-marq-root *::before,
  .k20-marq-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k20-marq-viewport { overflow-x: auto; }
  .k20-marq-track { animation: none !important; }
  .k20-marq-strip[aria-hidden="true"] { display: none; }
  .k20-marq-viewport::before,
  .k20-marq-viewport::after { display: none; }
}
`;

export function MarqueeWall({
  frames = DEFAULT_FRAMES,
  speedSeconds = 28,
  defaultPaused = false,
  className = '',
}: MarqueeWallProps) {
  const [paused, setPaused] = useState(defaultPaused);

  const trackStyle = {
    '--k20-marq-speed': `${speedSeconds}s`,
  } as CSSProperties;

  return (
    <div
      className={`k20-marq-root ${className}`.trim()}
      data-k20-marquee=""
      data-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k20-marq-head">
        <span className="k20-marq-meta">CONTACT SHEET · 35MM REVIEWS · 24 FPS</span>
        <button
          type="button"
          className="k20-marq-btn"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          <span>{paused ? '继续走片' : '暂停走片'}</span>
        </button>
      </div>

      <div className="k20-marq-sprocket" aria-hidden="true" />

      <div className="k20-marq-viewport">
        <div className="k20-marq-track" style={trackStyle}>
          <div className="k20-marq-strip">
            {frames.map((frame) => (
              <article key={frame.id} className="k20-frame">
                <div className="k20-frame-top">
                  <span className="k20-frame-code">{frame.edgeCode}</span>
                  <span className="k20-swatches" aria-hidden="true">
                    {frame.swatches.map((color, idx) => (
                      <span key={idx} className="k20-swatch" style={{ background: color }} />
                    ))}
                  </span>
                </div>
                <p className="k20-frame-quote">{frame.quote}</p>
                <span className="k20-frame-author">{frame.author}</span>
              </article>
            ))}
          </div>

          <div className="k20-marq-strip" aria-hidden="true">
            {frames.map((frame) => (
              <article key={`${frame.id}-clone`} className="k20-frame">
                <div className="k20-frame-top">
                  <span className="k20-frame-code">{frame.edgeCode}</span>
                  <span className="k20-swatches">
                    {frame.swatches.map((color, idx) => (
                      <span key={idx} className="k20-swatch" style={{ background: color }} />
                    ))}
                  </span>
                </div>
                <p className="k20-frame-quote">{frame.quote}</p>
                <span className="k20-frame-author">{frame.author}</span>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="k20-marq-sprocket" aria-hidden="true" />
    </div>
  );
}

export default MarqueeWall;
