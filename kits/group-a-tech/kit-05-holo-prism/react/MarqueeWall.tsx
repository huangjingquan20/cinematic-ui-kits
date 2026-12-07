import { useState } from 'react';

export interface PrismExhibitionNote {
  id: string;
  badge: string;
  quote: string;
  lab: string;
}

export interface MarqueeWallProps {
  title?: string;
  items?: readonly PrismExhibitionNote[];
  className?: string;
}

const DEFAULT_ITEMS: readonly PrismExhibitionNote[] = [
  {
    id: 'zurich',
    badge: '532nm · 衍射效率 98.4%',
    quote: '全视场无彩虹鬼影，扩瞳边缘照度衰减低于 3%。',
    lab: '苏黎世光子研究所 · 光学组'
  },
  {
    id: 'lyra',
    badge: '450nm · nD 1.92 波导',
    quote: '亚微米压印光栅在强环境光下仍具清晰全息层次。',
    lab: 'LYRA 衍射成像联合室'
  },
  {
    id: 'heidelberg',
    badge: '589nm · 波前 λ/25',
    quote: '热漂移闭环校准让连续 8 小时投影保持焦面锁定。',
    lab: '海德堡精密干涉实验室'
  },
  {
    id: 'kyoto',
    badge: '638nm · 消色差镀膜',
    quote: '双棱镜补偿把红蓝边缘色散压缩至亚像素级别。',
    lab: '京都量子视觉工坊'
  }
];

const STYLES = `
@keyframes k05-cst-scroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.k05-cst-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(155deg, rgba(56, 242, 230, 0.08), var(--k05-bg, #0b0918) 65%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 18px 42px -18px rgba(5, 3, 18, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k05-cst-root, .k05-cst-root *, .k05-cst-root *::before, .k05-cst-root *::after { box-sizing: border-box; }
.k05-cst-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
.k05-cst-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k05-text, #f3eeff); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k05-cst-ctrls { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k05-cst-btn {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}
.k05-cst-btn:hover { border-color: var(--k05-accent, #c084fc); }
.k05-cst-btn[aria-pressed="true"] { border-color: var(--k05-accent-alt, #38f2e6); background: rgba(56, 242, 230, 0.15); color: var(--k05-accent-alt, #38f2e6); }
.k05-cst-btn:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; }
.k05-cst-lane {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 4px 0;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
.k05-cst-lane:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; border-radius: 10px; }
.k05-cst-track { display: flex; width: max-content; animation: k05-cst-scroll 22s linear infinite; will-change: transform; }
.k05-cst-lane:hover .k05-cst-track, .k05-cst-lane:focus-within .k05-cst-track, .k05-cst-root[data-paused="1"] .k05-cst-track {
  animation-play-state: paused;
}
.k05-cst-root[data-dir="reverse"] .k05-cst-track { animation-direction: reverse; }
.k05-cst-list { display: flex; align-items: stretch; gap: 10px; padding: 0 10px 0 0; margin: 0; list-style: none; }
.k05-cst-card {
  position: relative;
  width: 210px;
  flex-shrink: 0;
  padding: 11px 12px 11px 15px;
  border-radius: 13px;
  background: var(--k05-surface-2, #1d173a);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.16);
  overflow: hidden;
}
.k05-cst-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6), var(--k05-prism-gold, #f6cf57), var(--k05-prism-rose, #f26bb8));
}
.k05-cst-badge { display: inline-block; font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 10px; font-weight: 700; color: var(--k05-accent-alt, #38f2e6); margin-bottom: 5px; }
.k05-cst-quote { margin: 0 0 8px; font-size: 12px; line-height: 1.45; color: var(--k05-text, #f3eeff); }
.k05-cst-lab { font-size: 10.5px; color: var(--k05-muted, #b4a9d6); }
@media (prefers-reduced-motion: reduce) {
  .k05-cst-root, .k05-cst-root *, .k05-cst-root *::before, .k05-cst-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k05-cst-lane { overflow-x: auto; overflow-y: hidden; mask-image: none; -webkit-mask-image: none; }
  .k05-cst-track { animation: none !important; }
  .k05-cst-list[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  title = '光学实验室实测展签',
  items = DEFAULT_ITEMS,
  className = ''
}: MarqueeWallProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [paused, setPaused] = useState<boolean>(false);
  const [reversed, setReversed] = useState<boolean>(false);

  return (
    <>
      <style>{STYLES}</style>
      <section
        className={`k05-cst-root${className ? ` ${className}` : ''}`}
        data-paused={paused ? '1' : '0'}
        data-dir={reversed ? 'reverse' : 'normal'}
        aria-label="全息折射展签流光墙"
      >
        <div className="k05-cst-head">
          <h3 className="k05-cst-title">{title}</h3>
          <div className="k05-cst-ctrls">
            <button type="button" className="k05-cst-btn" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? '继续流光' : '暂停流光'}
            </button>
            <button type="button" className="k05-cst-btn" aria-pressed={reversed} onClick={() => setReversed((d) => !d)}>
              {reversed ? '正向流光' : '逆向流光'}
            </button>
          </div>
        </div>

        <div className="k05-cst-lane" tabIndex={0} aria-label="实验室评价跑马灯区域">
          <div className="k05-cst-track">
            <ul className="k05-cst-list">
              {safeItems.map((it) => (
                <li key={it.id} className="k05-cst-card">
                  <span className="k05-cst-badge">{it.badge}</span>
                  <p className="k05-cst-quote">{it.quote}</p>
                  <span className="k05-cst-lab">{it.lab}</span>
                </li>
              ))}
            </ul>
            <ul className="k05-cst-list" aria-hidden="true">
              {safeItems.map((it) => (
                <li key={`dup-${it.id}`} className="k05-cst-card">
                  <span className="k05-cst-badge">{it.badge}</span>
                  <p className="k05-cst-quote">{it.quote}</p>
                  <span className="k05-cst-lab">{it.lab}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

export default MarqueeWall;
