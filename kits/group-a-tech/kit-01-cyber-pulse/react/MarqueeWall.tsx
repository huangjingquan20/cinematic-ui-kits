import { useState } from 'react';

export interface CyberReviewItem {
  id: string;
  monogram: string;
  name: string;
  role: string;
  quote: string;
}

export interface MarqueeWallProps {
  reviews?: CyberReviewItem[];
  partners?: string[];
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_REVIEWS: CyberReviewItem[] = [
  { id: 'r1', monogram: 'LX', name: '林序 · 算法架构师', role: '星云渲染实验室', quote: '本地跑 70B 推理首字延迟稳在 0.4ms 级，桌面液冷几乎零存在感。' },
  { id: 'r2', monogram: 'CY', name: '陈砚 · 光追引擎负责人', role: '量子视觉引擎', quote: '双雷电 5 串联 4 台 AETHER-X1，8K 实时着色渲染速度直接翻倍。' },
  { id: 'r3', monogram: 'ZH', name: '周衡 · 硬件评测主理', role: '零度声学工坊', quote: '满载 240 TOPS 实测仅 18 dBA，深夜放在显示器旁完全听不到风噪。' },
  { id: 'r4', monogram: 'SW', name: '沈微 · 安全架构总监', role: '极光神经网络', quote: '独立 AES-256 加密飞地让私密模型全程本地闭环，审计一次通过。' },
];

const DEFAULT_PARTNERS = ['星云渲染实验室', '量子视觉引擎', '零度声学工坊', '脉冲开源算力', '极光神经网络'];

const STYLES = `
.k01-root[data-k01-r-marquee],
.k01-root[data-k01-r-marquee] *,
.k01-root[data-k01-r-marquee] *::before,
.k01-root[data-k01-r-marquee] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-marquee] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-mq-shell {
  width: 100%;
  max-width: 560px;
  padding: 16px 0 18px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(240px circle at 12% 0%, rgba(34, 211, 238, 0.14), transparent 62%),
    radial-gradient(240px circle at 92% 105%, rgba(168, 85, 247, 0.16), transparent 62%),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}
.k01-mq-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 16px; }
.k01-mq-title { font-size: 13px; font-weight: 600; color: #e2e8f0; display: inline-flex; align-items: center; gap: 7px; }
.k01-mq-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--k01-accent); box-shadow: 0 0 10px rgba(34, 211, 238, 0.85); }
.k01-mq-controls { display: inline-flex; align-items: center; gap: 8px; }
.k01-mq-state { font-family: var(--k01-font-mono); font-size: 11px; color: var(--k01-muted); }
.k01-mq-btn {
  appearance: none;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.42);
  background: rgba(15, 23, 42, 0.9);
  color: #cffafe;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}
.k01-mq-btn[aria-pressed="true"] { border-color: rgba(168, 85, 247, 0.65); background: rgba(168, 85, 247, 0.2); color: #f3e8ff; }
.k01-mq-viewport {
  width: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
}
.k01-mq-track { display: flex; width: max-content; gap: 0; will-change: transform; }
.k01-mq-track--left { animation: k01-mq-scroll-left 28s linear infinite; }
.k01-mq-track--right { animation: k01-mq-scroll-right 24s linear infinite; }
.k01-mq-viewport:hover .k01-mq-track,
.k01-mq-viewport:focus-within .k01-mq-track,
.k01-mq-shell.k01-marquee--paused .k01-mq-track {
  animation-play-state: paused;
}
.k01-mq-group { display: flex; align-items: stretch; gap: 12px; padding-right: 12px; flex-shrink: 0; }
.k01-mq-card {
  width: 224px;
  padding: 11px 12px;
  border-radius: 14px;
  background: rgba(7, 11, 20, 0.84);
  border: 1px solid rgba(34, 211, 238, 0.24);
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k01-mq-author { display: flex; align-items: center; gap: 8px; }
.k01-mq-avatar {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-family: var(--k01-font-mono);
  font-size: 10.5px;
  font-weight: 700;
  color: #070b14;
  background: linear-gradient(135deg, #22d3ee, #a855f7);
  flex-shrink: 0;
}
.k01-mq-name { display: block; font-size: 12px; font-weight: 600; color: #ffffff; }
.k01-mq-role { display: block; font-size: 10.5px; color: var(--k01-muted); }
.k01-mq-quote { margin: 0; font-size: 12px; line-height: 1.45; color: #cbd5e1; }
.k01-mq-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.86);
  border: 1px solid rgba(168, 85, 247, 0.34);
  color: #e9d5ff;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}
.k01-mq-pill-dot { width: 6px; height: 6px; border-radius: 999px; background: #22d3ee; box-shadow: 0 0 8px #22d3ee; }
.k01-root[data-k01-r-marquee] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-mq-scroll-left { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
@keyframes k01-mq-scroll-right { from { transform: translate3d(-50%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@media (prefers-reduced-motion: reduce) {
  .k01-mq-viewport { -webkit-mask-image: none; mask-image: none; padding: 0 16px; }
  .k01-mq-track { animation: none !important; width: 100%; }
  .k01-mq-group[aria-hidden="true"] { display: none; }
  .k01-mq-group--cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); width: 100%; padding-right: 0; }
  .k01-mq-card { width: auto; }
  .k01-mq-group--pills { flex-wrap: wrap; padding-right: 0; }
}
`;

export function MarqueeWall({
  reviews = DEFAULT_REVIEWS,
  partners = DEFAULT_PARTNERS,
  defaultPaused = false,
  className = '',
}: MarqueeWallProps) {
  const [paused, setPaused] = useState(defaultPaused);
  const safeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;
  const safePartners = partners.length > 0 ? partners : DEFAULT_PARTNERS;

  const renderCards = (dup: boolean) => (
    <div className="k01-mq-group k01-mq-group--cards" aria-hidden={dup ? true : undefined}>
      {safeReviews.map((item) => (
        <article key={`${dup ? 'b' : 'a'}-${item.id}`} className="k01-mq-card">
          <div className="k01-mq-author">
            <span className="k01-mq-avatar" aria-hidden="true">
              {item.monogram}
            </span>
            <div>
              <span className="k01-mq-name">{item.name}</span>
              <span className="k01-mq-role">{item.role}</span>
            </div>
          </div>
          <p className="k01-mq-quote">{item.quote}</p>
        </article>
      ))}
    </div>
  );

  const renderPills = (dup: boolean) => (
    <div className="k01-mq-group k01-mq-group--pills" aria-hidden={dup ? true : undefined}>
      {safePartners.map((partner) => (
        <span key={`${dup ? 'pb' : 'pa'}-${partner}`} className="k01-mq-pill">
          <span className="k01-mq-pill-dot" aria-hidden="true" />
          {partner}
        </span>
      ))}
    </div>
  );

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-marquee="">
      <style>{STYLES}</style>
      <section
        className={`k01-mq-shell${paused ? ' k01-marquee--paused' : ''}`}
        aria-label="生态口碑无限跑马灯"
      >
        <div className="k01-mq-head">
          <span className="k01-mq-title">
            <span className="k01-mq-dot" aria-hidden="true" />
            生态实测口碑 · 2,400+ 节点
          </span>
          <div className="k01-mq-controls">
            <span className="k01-mq-state">{paused ? '已暂停' : '滚动中'}</span>
            <button
              type="button"
              className="k01-mq-btn"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? '继续' : '暂停'}
            </button>
          </div>
        </div>

        <div className="k01-mq-viewport">
          <div className="k01-mq-track k01-mq-track--left">
            {renderCards(false)}
            {renderCards(true)}
          </div>
        </div>

        <div className="k01-mq-viewport">
          <div className="k01-mq-track k01-mq-track--right">
            {renderPills(false)}
            {renderPills(true)}
          </div>
        </div>
      </section>
    </div>
  );
}

export default MarqueeWall;
