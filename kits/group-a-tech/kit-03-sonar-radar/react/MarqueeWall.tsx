import { useState } from 'react';

export interface SonarDispatchItem {
  sig: string;
  coord: string;
  message: string;
}

export interface MarqueeWallProps {
  items?: SonarDispatchItem[];
  defaultPaused?: boolean;
  defaultSlow?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: SonarDispatchItem[] = [
  { sig: 'SIG-409', coord: '042° · -6180m', message: '海山山脊回波稳定，信噪比优良' },
  { sig: 'SIG-412', coord: '118° · -5840m', message: '探测到热液羽流低频声学特征' },
  { sig: 'SIG-418', coord: '204° · -6420m', message: '基底断层轮廓重构误差 < 0.08%' },
  { sig: 'SIG-425', coord: '287° · -4910m', message: '深海应答信标 B-04 握手校验通过' },
  { sig: 'SIG-431', coord: '335° · -5520m', message: '被动水听窗口零主动辐射运行中' },
];

const STYLES = `
.k03-mrq-root,
.k03-mrq-root *,
.k03-mrq-root *::before,
.k03-mrq-root *::after { box-sizing: border-box; }
.k03-mrq-root {
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-mrq-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k03-mrq-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-mrq-ctrls { display: inline-flex; gap: 5px; flex-shrink: 0; }
.k03-mrq-btn {
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.9);
  color: var(--k03-text, #e2fdf4);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 2px;
  cursor: pointer;
  white-space: nowrap;
}
.k03-mrq-btn:hover { border-color: var(--k03-accent, #10f5a0); }
.k03-mrq-btn[aria-pressed="true"] {
  background: var(--k03-accent, #10f5a0);
  border-color: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
}
.k03-mrq-btn:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-mrq-viewport {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  padding: 4px 0;
}
.k03-mrq-track { display: flex; width: max-content; will-change: transform; animation: k03-mrq-scroll 22s linear infinite; }
.k03-mrq-root[data-speed="slow"] .k03-mrq-track { animation-duration: 44s; }
.k03-mrq-root:hover .k03-mrq-track,
.k03-mrq-root:focus-within .k03-mrq-track,
.k03-mrq-root[data-paused="1"] .k03-mrq-track { animation-play-state: paused; }
@keyframes k03-mrq-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.k03-mrq-list { display: flex; gap: 8px; padding-right: 8px; flex-shrink: 0; }
.k03-mrq-card {
  width: 188px;
  flex-shrink: 0;
  background: rgba(4, 17, 20, 0.92);
  border: 1px solid rgba(19, 66, 76, 0.9);
  border-left: 2px solid var(--k03-accent, #10f5a0);
  border-radius: 3px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.k03-mrq-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.k03-mrq-sig { color: var(--k03-accent, #10f5a0); font-weight: 700; }
.k03-mrq-coord { color: var(--k03-accent-alt, #38e8ff); }
.k03-mrq-msg {
  font-size: 11px;
  color: var(--k03-text, #e2fdf4);
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-mrq-scale {
  margin-top: 10px;
  padding-top: 6px;
  border-top: 1px solid rgba(19, 66, 76, 0.8);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 9px;
  letter-spacing: 0.08em;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: reduce) {
  .k03-mrq-root, .k03-mrq-root *, .k03-mrq-root *::before, .k03-mrq-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k03-mrq-track { animation: none !important; }
  .k03-mrq-viewport { overflow-x: auto; overflow-y: hidden; mask-image: none; -webkit-mask-image: none; }
  .k03-mrq-list[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  items = DEFAULT_ITEMS,
  defaultPaused = false,
  defaultSlow = false,
  className = '',
}: MarqueeWallProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const [slow, setSlow] = useState<boolean>(defaultSlow);

  const renderList = (duplicate: boolean) => (
    <div className="k03-mrq-list" aria-hidden={duplicate ? 'true' : undefined}>
      {safeItems.map((it, i) => (
        <article key={`${duplicate ? 'dup' : 'main'}-${it.sig}-${i}`} className="k03-mrq-card">
          <div className="k03-mrq-card-top">
            <span className="k03-mrq-sig">{it.sig}</span>
            <span className="k03-mrq-coord">{it.coord}</span>
          </div>
          <div className="k03-mrq-msg">{it.message}</div>
        </article>
      ))}
    </div>
  );

  return (
    <>
      <style>{STYLES}</style>
      <section
        className={`k03-mrq-root ${className}`.trim()}
        data-paused={paused ? '1' : '0'}
        data-speed={slow ? 'slow' : 'normal'}
        aria-label="水听器报文跑马灯"
      >
        <div className="k03-mrq-head">
          <span className="k03-mrq-title">水听器报文带 · CONTACT TAPE</span>
          <div className="k03-mrq-ctrls">
            <button
              type="button"
              className="k03-mrq-btn"
              aria-pressed={slow}
              onClick={() => setSlow((s) => !s)}
            >
              {slow ? '0.5×' : '1×'}
            </button>
            <button
              type="button"
              className="k03-mrq-btn"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? '继续' : '暂停'}
            </button>
          </div>
        </div>
        <div className="k03-mrq-viewport">
          <div className="k03-mrq-track">
            {renderList(false)}
            {renderList(true)}
          </div>
        </div>
        <div className="k03-mrq-scale" aria-hidden="true">
          <span>000°</span>
          <span>090°</span>
          <span>180°</span>
          <span>270°</span>
          <span>360°</span>
        </div>
      </section>
    </>
  );
}

export default MarqueeWall;
