import { useState } from 'react';

export interface MarqueeTestimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
  initials: string;
  tint: string;
}

export interface MarqueeWallProps {
  className?: string;
  title?: string;
  testimonials?: MarqueeTestimonial[];
  tags?: string[];
  defaultPaused?: boolean;
}

const DEFAULT_TESTIMONIALS: MarqueeTestimonial[] = [
  {
    id: 't1',
    author: '林澈',
    role: '杜比空间音频混音师',
    quote: '「声场通透得像摘掉了耳机，头动追踪几乎察觉不到延迟。」',
    initials: '林',
    tint: 'linear-gradient(135deg,#38bdf8,#0071e3)',
  },
  {
    id: 't2',
    author: '周予安',
    role: '工业设计总监',
    quote: '「液态玻璃质感在自然光下的折射线极其克制，放在桌面上像件光学雕塑。」',
    initials: '周',
    tint: 'linear-gradient(135deg,#818cf8,#6366f1)',
  },
  {
    id: 't3',
    author: '许清禾',
    role: '独立播客主理人',
    quote: '「连续剪辑六小时佩戴依然零压迫，人声通透模式非常自然。」',
    initials: '许',
    tint: 'linear-gradient(135deg,#f472b6,#8b5cf6)',
  },
  {
    id: 't4',
    author: '陈墨',
    role: '光学镀膜研究员',
    quote: '「防指纹疏油层和多层增透膜做得很扎实，强光下也清澈无眩光。」',
    initials: '陈',
    tint: 'linear-gradient(135deg,#22d3ee,#0284c7)',
  },
];

const DEFAULT_TAGS = [
  '空间音频认证',
  '99.4% 蓝宝石镀膜',
  'Type-C 32bit DAC',
  '生态多设备无缝切换',
  '42h 液态续航',
  '0.8ms 低延迟',
];

const STYLES = `
.k14-mq-stage,
.k14-mq-stage *,
.k14-mq-stage *::before,
.k14-mq-stage *::after {
  box-sizing: border-box;
}
.k14-mq-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 18px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k14-mq-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-mq-orb { position: absolute; border-radius: 999px; }
.k14-mq-orb-1 {
  width: 240px; height: 240px; top: -70px; left: -30px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.5) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-mq-orb-2 {
  width: 220px; height: 220px; bottom: -70px; right: -30px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.48) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-mq-head { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k14-mq-eyebrow { font-size: 12px; font-weight: 700; color: var(--k14-text-secondary, #515158); }
.k14-mq-toggle {
  padding: 5px 12px; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  background: rgba(255, 255, 255, 0.78);
  color: var(--k14-accent, #0071e3);
  font-family: inherit; font-size: 11.5px; font-weight: 600;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 12px -4px rgba(15, 42, 86, 0.12);
  cursor: pointer;
  transition: background-color 220ms ease, color 220ms ease;
}
.k14-mq-toggle[aria-pressed="true"] { background: var(--k14-accent, #0071e3); border-color: rgba(255, 255, 255, 0.45); color: #ffffff; }
.k14-mq-mask {
  position: relative; z-index: 2; overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  display: flex; flex-direction: column; gap: 10px;
}
.k14-mq-row-a { display: flex; width: max-content; animation: k14-marquee-left 28s linear infinite; will-change: transform; }
.k14-mq-row-b { display: flex; width: max-content; animation: k14-marquee-right 22s linear infinite; will-change: transform; }
.k14-mq-group { display: flex; gap: 10px; padding-right: 10px; }
.k14-mq-card {
  width: 236px; flex-shrink: 0; padding: 12px 14px; border-radius: 20px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(244, 249, 255, 0.6)));
  -webkit-backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  border: 1px solid rgba(255, 255, 255, 0.86);
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 18px -4px rgba(15, 42, 86, 0.1));
  display: flex; flex-direction: column; gap: 8px;
}
.k14-mq-person { display: flex; align-items: center; gap: 9px; }
.k14-mq-avatar {
  width: 28px; height: 28px; flex-shrink: 0; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; color: #ffffff;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 10px -3px rgba(0, 113, 227, 0.3);
}
.k14-mq-name { font-size: 12px; font-weight: 700; }
.k14-mq-role { font-size: 10.5px; color: var(--k14-text-muted, #6e6e73); }
.k14-mq-quote { margin: 0; font-size: 12px; color: var(--k14-text-secondary, #515158); line-height: 1.48; }
.k14-mq-pill {
  flex-shrink: 0; padding: 6px 13px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.72); border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 10px -4px rgba(0, 113, 227, 0.12);
  font-size: 11.5px; font-weight: 600; color: var(--k14-accent, #0071e3); white-space: nowrap;
}
.k14-mq-stage:hover .k14-mq-row-a,
.k14-mq-stage:hover .k14-mq-row-b,
.k14-mq-stage:focus-within .k14-mq-row-a,
.k14-mq-stage:focus-within .k14-mq-row-b,
.k14-mq-stage[data-k14-paused="true"] .k14-mq-row-a,
.k14-mq-stage[data-k14-paused="true"] .k14-mq-row-b {
  animation-play-state: paused;
}
@keyframes k14-marquee-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes k14-marquee-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-mq-card { background: rgba(255, 255, 255, 0.92); }
}
.k14-mq-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-mq-row-a, .k14-mq-row-b { animation: none !important; width: auto; }
  .k14-mq-mask { overflow-x: auto; -webkit-mask-image: none; mask-image: none; }
  .k14-mq-dup { display: none; }
}
`;

export function MarqueeWall({
  className = '',
  title = '声学实验室与创作者真实口碑',
  testimonials = DEFAULT_TESTIMONIALS,
  tags = DEFAULT_TAGS,
  defaultPaused = false,
}: MarqueeWallProps) {
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const safeTestimonials = testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;
  const safeTags = tags.length > 0 ? tags : DEFAULT_TAGS;

  return (
    <div
      className={`k14-stage k14-mq-stage ${className}`.trim()}
      data-k14-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k14-mq-mesh" aria-hidden="true">
        <span className="k14-mq-orb k14-mq-orb-1" />
        <span className="k14-mq-orb k14-mq-orb-2" />
      </div>

      <div className="k14-mq-head">
        <span className="k14-mq-eyebrow">{title}</span>
        <button
          type="button"
          className="k14-mq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '继续滚动' : '暂停滚动'}
        </button>
      </div>

      <div className="k14-mq-mask">
        <div className="k14-mq-row-a">
          {[false, true].map((isDup) => (
            <div
              key={isDup ? 'dup-a' : 'main-a'}
              className={isDup ? 'k14-mq-group k14-mq-dup' : 'k14-mq-group'}
              aria-hidden={isDup || undefined}
            >
              {safeTestimonials.map((item) => (
                <article key={`${isDup ? 'd-' : ''}${item.id}`} className="k14-mq-card">
                  <div className="k14-mq-person">
                    <span className="k14-mq-avatar" style={{ background: item.tint }}>
                      {item.initials}
                    </span>
                    <div>
                      <div className="k14-mq-name">{item.author}</div>
                      <div className="k14-mq-role">{item.role}</div>
                    </div>
                  </div>
                  <p className="k14-mq-quote">{item.quote}</p>
                </article>
              ))}
            </div>
          ))}
        </div>

        <div className="k14-mq-row-b">
          {[false, true].map((isDup) => (
            <div
              key={isDup ? 'dup-b' : 'main-b'}
              className={isDup ? 'k14-mq-group k14-mq-dup' : 'k14-mq-group'}
              aria-hidden={isDup || undefined}
            >
              {safeTags.map((tag, idx) => (
                <span key={`${isDup ? 'dt-' : ''}${idx}`} className="k14-mq-pill">
                  {tag}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
