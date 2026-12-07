import { Fragment, useState } from 'react';

export interface ProvenancePlaque {
  readonly signature: string;
  readonly text: string;
}

export interface MarqueeWallProps {
  readonly title?: string;
  readonly items?: readonly ProvenancePlaque[];
  readonly defaultPaused?: boolean;
  readonly defaultSlow?: boolean;
  readonly className?: string;
}

const DEFAULT_PLAQUES: readonly ProvenancePlaque[] = [
  { signature: 'MS. OXON. 1392', text: '牛津泥金日课经 · 青金石藤蔓卷首' },
  { signature: 'CODEX AUREUS', text: '圣咏黄金抄本 · 威尼斯朱砂火漆封签' },
  { signature: 'MS. PAR. 1364', text: '巴黎天文历书 · 双栏铁胆墨拉丁注' },
  { signature: 'MS. VAT. 1411', text: '教廷唱诗残卷 · 玛瑙抛光真金花饰' },
];

const STYLES = `
.k24-scroll-root,
.k24-scroll-root *,
.k24-scroll-root *::before,
.k24-scroll-root *::after {
  box-sizing: border-box;
}
.k24-scroll-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px 14px 15px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-scroll-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 11px;
}
.k24-scroll-title {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-scroll-ctrls {
  display: flex;
  gap: 6px;
}
.k24-scroll-btn {
  appearance: none;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-accent, #8f251b);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k24-scroll-btn[aria-pressed="true"] {
  background-color: var(--k24-accent, #8f251b);
  border-color: var(--k24-accent, #8f251b);
  color: #ffffff;
}
.k24-scroll-btn:focus-visible,
.k24-scroll-plaque:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-scroll-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  overflow: clip;
  padding: 9px 0;
  background-color: var(--k24-surface, #f8f0dc);
  border-top: 2px double var(--k24-border, #ccb98e);
  border-bottom: 2px double var(--k24-border, #ccb98e);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k24-scroll-viewport:focus-within {
  -webkit-mask-image: none;
  mask-image: none;
}
.k24-scroll-track {
  display: flex;
  width: max-content;
  animation: k24-scroll-unroll 22s linear infinite;
}
.k24-scroll-root[data-speed="slow"] .k24-scroll-track {
  animation-duration: 38s;
}
.k24-scroll-viewport:hover .k24-scroll-track,
.k24-scroll-viewport:focus-within .k24-scroll-track,
.k24-scroll-root[data-paused="true"] .k24-scroll-track {
  animation-play-state: paused;
}
.k24-scroll-viewport:focus-within .k24-scroll-track {
  transform: translate3d(0, 0, 0) !important;
}
.k24-scroll-band {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-right: 10px;
}
.k24-scroll-plaque {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  border-radius: 3px;
  background-color: var(--k24-bg, #efe4c8);
  border: 1px solid var(--k24-border, #ccb98e);
  white-space: nowrap;
  flex-shrink: 0;
}
.k24-scroll-sig {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
}
.k24-scroll-txt {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 12px;
  font-weight: 600;
  color: var(--k24-text, #231a12);
}
.k24-scroll-diamond {
  color: var(--k24-gold-ink, #75520e);
  font-size: 11px;
  flex-shrink: 0;
}
@keyframes k24-scroll-unroll {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
@media (max-width: 420px) {
  .k24-scroll-root {
    padding: 11px 10px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-scroll-root,
  .k24-scroll-root *,
  .k24-scroll-root *::before,
  .k24-scroll-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k24-scroll-viewport {
    overflow-x: auto;
    -webkit-mask-image: none;
    mask-image: none;
  }
  .k24-scroll-track {
    animation: none !important;
    transform: none !important;
  }
  .k24-scroll-clone {
    display: none;
  }
}
`;

export function MarqueeWall({
  title = '大教堂手抄本馆藏题记带',
  items = DEFAULT_PLAQUES,
  defaultPaused = false,
  defaultSlow = false,
  className = '',
}: MarqueeWallProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_PLAQUES;
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const [slow, setSlow] = useState<boolean>(defaultSlow);

  return (
    <div
      className={`k24-codex-root k24-scroll-root${className ? ` ${className}` : ''}`}
      data-paused={paused ? 'true' : 'false'}
      data-speed={slow ? 'slow' : 'normal'}
    >
      <style>{STYLES}</style>
      <div className="k24-scroll-head">
        <span className="k24-scroll-title">{title}</span>
        <div className="k24-scroll-ctrls">
          <button
            type="button"
            className="k24-scroll-btn"
            aria-pressed={slow}
            onClick={() => setSlow((s) => !s)}
          >
            {slow ? '标准展卷' : '缓慢研读'}
          </button>
          <button
            type="button"
            className="k24-scroll-btn"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? '继续展卷' : '暂停展卷'}
          </button>
        </div>
      </div>

      <div className="k24-scroll-viewport">
        <div className="k24-scroll-track">
          <div className="k24-scroll-band">
            {safeItems.map((item) => (
              <Fragment key={item.signature}>
                <span className="k24-scroll-plaque" tabIndex={0}>
                  <span className="k24-scroll-sig">{item.signature}</span>
                  <span className="k24-scroll-txt">{item.text}</span>
                </span>
                <span className="k24-scroll-diamond" aria-hidden="true">
                  ◆
                </span>
              </Fragment>
            ))}
          </div>
          <div className="k24-scroll-band k24-scroll-clone" aria-hidden="true">
            {safeItems.map((item) => (
              <Fragment key={`clone-${item.signature}`}>
                <span className="k24-scroll-plaque">
                  <span className="k24-scroll-sig">{item.signature}</span>
                  <span className="k24-scroll-txt">{item.text}</span>
                </span>
                <span className="k24-scroll-diamond">◆</span>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
