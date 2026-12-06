import { useState } from 'react';

export interface BlueprintCertEntry {
  id: string;
  standard: string;
  stamp: string;
  quote: string;
  signer: string;
}

export interface MarqueeWallProps {
  entries?: readonly BlueprintCertEntry[];
  className?: string;
}

const DEFAULT_ENTRIES: readonly BlueprintCertEntry[] = [
  { id: 'c1', standard: 'DIN EN ISO 9001', stamp: 'PASS', quote: '五轴联轴器批次全检一次过检，端面跳动稳定在 0.004 mm 内。', signer: '签审 · K. WEBER / 慕尼黑所' },
  { id: 'c2', standard: 'ZEISS PRISMO', stamp: 'CMM', quote: '三坐标连续 40 件抽测 CPK 达 1.94，公差带零超差记录。', signer: '签审 · H. RICHTER / 斯图加特' },
  { id: 'c3', standard: 'VDI 2230-1', stamp: 'OK', quote: '高压阀体法兰热循环 5,000 次无微渗，螺栓预紧衰减低于 1.2%。', signer: '签审 · M. VOGEL / 亚琛工大' },
  { id: 'c4', standard: 'DIN 7168-f', stamp: 'CERT', quote: '图纸修订版本自动溯源，加工工艺与热处理记录全程可复核。', signer: '签审 · L. BRAUN / 德累斯顿' },
];

const STYLES = `
.k21-mq-root,
.k21-mq-root *,
.k21-mq-root *::before,
.k21-mq-root *::after {
  box-sizing: border-box;
}
@keyframes k21-mq-scroll {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
.k21-mq-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px);
  background-size: 40px 40px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.42);
  overflow: hidden;
  overflow: clip;
}
.k21-mq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-mq-title {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k21-accent, #67e8f9);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k21-mq-pause {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  background: var(--k21-surface-deep, #071930);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  padding: 4px 8px;
  cursor: pointer;
  flex-shrink: 0;
}
.k21-mq-pause:hover { background: rgba(103, 232, 249, 0.16); border-color: var(--k21-accent, #67e8f9); color: var(--k21-accent, #67e8f9); }
.k21-mq-pause[aria-pressed="true"] { background: var(--k21-warn, #facc15); border-color: var(--k21-warn, #facc15); color: #06182e; font-weight: 700; }
.k21-mq-pause:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
.k21-mq-card:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: -2px; }
.k21-mq-viewport {
  position: relative;
  width: 100%;
  padding: 4px 0;
  overflow: hidden;
  overflow: clip;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 24px, #000 calc(100% - 24px), transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 24px, #000 calc(100% - 24px), transparent 100%);
}
.k21-mq-viewport:focus-within { -webkit-mask-image: none; mask-image: none; }
.k21-mq-track { display: flex; width: max-content; will-change: transform; animation: k21-mq-scroll 24s linear infinite; }
.k21-mq-viewport:hover .k21-mq-track,
.k21-mq-viewport:focus-within .k21-mq-track,
.k21-mq-root.k21-mq-is-paused .k21-mq-track { animation-play-state: paused; }
.k21-mq-viewport:focus-within .k21-mq-track { transform: translate3d(0, 0, 0) !important; }
.k21-mq-group { display: flex; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k21-mq-card {
  position: relative;
  width: 186px;
  flex-shrink: 0;
  padding: 10px;
  background: var(--k21-surface, #0e2d54);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.34));
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.k21-mq-card::before { content: ''; position: absolute; top: 0; left: 0; width: 16px; height: 2px; background: var(--k21-warn, #facc15); }
.k21-mq-stamp { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k21-accent, #67e8f9); }
.k21-mq-ok { padding: 1px 4px; border: 1px solid var(--k21-ok, #4ade80); color: var(--k21-ok, #4ade80); font-size: 8.5px; font-weight: 700; }
.k21-mq-quote { margin: 0; font-size: 11.5px; line-height: 1.4; color: var(--k21-text, #eef8ff); }
.k21-mq-signer { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k21-text-muted, #9bc3e4); }
.k21-mq-foot { margin-top: 8px; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-text-muted, #9bc3e4); display: flex; justify-content: space-between; gap: 8px; }
@media (prefers-reduced-motion: reduce) {
  .k21-mq-root *,
  .k21-mq-root *::before,
  .k21-mq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k21-mq-viewport { overflow-x: auto; overflow-y: hidden; -webkit-mask-image: none; mask-image: none; }
  .k21-mq-track { animation: none !important; transform: none !important; }
  .k21-mq-clone { display: none !important; }
}
`;

export function MarqueeWall({
  entries = DEFAULT_ENTRIES,
  className = '',
}: MarqueeWallProps = {}) {
  const [paused, setPaused] = useState<boolean>(false);

  return (
    <div className={`k21-mq-root${paused ? ' k21-mq-is-paused' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-mq-head">
        <span className="k21-mq-title">DIN CERTIFICATION · 蓝图签章认证带</span>
        <button
          type="button"
          className="k21-mq-pause"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '继续滚动' : '暂停滚动'}
        </button>
      </div>

      <div className="k21-mq-viewport" aria-label="德系工业质检签章认证流">
        <div className="k21-mq-track">
          <div className="k21-mq-group">
            {entries.map((item) => (
              <article key={item.id} className="k21-mq-card" tabIndex={0}>
                <div className="k21-mq-stamp">
                  <span>{item.standard}</span>
                  <span className="k21-mq-ok">{item.stamp}</span>
                </div>
                <p className="k21-mq-quote">{item.quote}</p>
                <span className="k21-mq-signer">{item.signer}</span>
              </article>
            ))}
          </div>

          <div className="k21-mq-group k21-mq-clone" aria-hidden="true">
            {entries.map((item) => (
              <article key={`${item.id}-clone`} className="k21-mq-card">
                <div className="k21-mq-stamp">
                  <span>{item.standard}</span>
                  <span className="k21-mq-ok">{item.stamp}</span>
                </div>
                <p className="k21-mq-quote">{item.quote}</p>
                <span className="k21-mq-signer">{item.signer}</span>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="k21-mq-foot">
        <span>悬停或键盘聚焦轨道自动缓停</span>
        <span>{paused ? '已手动锁定轨道' : '运行中 · 24s/周'}</span>
      </div>
    </div>
  );
}

export default MarqueeWall;
