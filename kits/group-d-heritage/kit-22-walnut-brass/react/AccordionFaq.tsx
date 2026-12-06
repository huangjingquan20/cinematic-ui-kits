import { useId, useState } from 'react';

export interface AcousticFaqItem {
  id: string;
  channel: string;
  question: string;
  answer: string;
  tags: readonly string[];
}

export interface AccordionFaqProps {
  items?: readonly AcousticFaqItem[];
  initialOpenIndex?: number | null;
  className?: string;
}

const DEFAULT_ITEMS: readonly AcousticFaqItem[] = [
  {
    id: 'a1',
    channel: 'CH-01',
    question: '300B 真空管需要开机预热多久？',
    answer: '内置 45 秒高压延时软启动保护电路，开机 15 分钟后灯丝热平衡，中频厚度与空间密度进入最佳状态。',
    tags: ['45s 软启动', '寿命 8,000+ 小时'],
  },
  {
    id: 'a2',
    channel: 'CH-02',
    question: '实木黑胡桃箱体是否会受湿度开裂？',
    answer: '选用含水率控干至 9% 的北美黑胡桃板材，经三遍开放式木蜡油渗透封孔，南北方四季均稳固无变形。',
    tags: ['9% 含水率窑干', '天然木蜡油'],
  },
  {
    id: 'a3',
    channel: 'CH-03',
    question: '如何为黑胶唱头匹配 MM / MC 阻抗？',
    answer: '背板设有实心黄铜拨档：MM 唱头直选 47kΩ，MC 动圈唱头支持 100Ω / 220Ω / 470Ω 三段无感切换。',
    tags: ['RIAA ±0.2dB', '独立升压牛'],
  },
  {
    id: 'a4',
    channel: 'CH-04',
    question: '支持携自带黑胶预约试听室体验吗？',
    answer: '上海与苏州工坊开放每日三场 90 分钟一对一私人试听，提供超声波洗碟与现场房间声学摆位咨询。',
    tags: ['90 分钟私享', '上门调音服务'],
  },
];

const STYLES = `
.k22-acc-root,
.k22-acc-root *,
.k22-acc-root *::before,
.k22-acc-root *::after {
  box-sizing: border-box;
}
.k22-acc-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2d2018 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52);
  overflow: hidden;
  overflow: clip;
}
.k22-acc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); }
.k22-acc-title { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13.5px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); }
.k22-acc-sub { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-text-muted, #c2ab8f); }
.k22-acc-list { display: flex; flex-direction: column; gap: 7px; }
.k22-acc-item { border-radius: 8px; border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.26)); background: var(--k22-surface-deep, #150e0a); border-left: 3px solid rgba(212, 168, 83, 0.35); transition: border-color 160ms ease, background-color 160ms ease; }
.k22-acc-item.k22-acc-open { border-color: var(--k22-border, rgba(212, 168, 83, 0.48)); border-left-color: var(--k22-amber, #f59e0b); background: #221711; }
.k22-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k22-text, #f5ecdf);
  padding: 10px 11px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 13px;
  font-weight: 700;
}
.k22-acc-trigger:hover { color: var(--k22-accent-bright, #efd08d); }
.k22-acc-trigger:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: -2px; }
.k22-acc-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k22-acc-ch {
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  background: linear-gradient(180deg, rgba(212, 168, 83, 0.22), rgba(150, 108, 35, 0.14));
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.38));
  color: var(--k22-accent-bright, #efd08d);
  flex-shrink: 0;
}
.k22-acc-q { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-acc-knob { width: 22px; height: 22px; flex-shrink: 0; display: grid; place-items: center; transition: transform 240ms cubic-bezier(0.25, 0.9, 0.3, 1); }
.k22-acc-item.k22-acc-open .k22-acc-knob { transform: rotate(135deg); }
.k22-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms cubic-bezier(0.25, 0.9, 0.3, 1); }
.k22-acc-item.k22-acc-open .k22-acc-panel { grid-template-rows: 1fr; }
.k22-acc-inner { overflow: hidden; min-height: 0; }
.k22-acc-body { padding: 0 12px 11px; font-family: var(--k22-font-sans, 'PingFang SC', sans-serif); font-size: 12px; line-height: 1.5; color: var(--k22-text-muted, #c2ab8f); }
.k22-acc-body p { margin: 0 0 8px; }
.k22-acc-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.k22-acc-tag { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; padding: 2px 7px; border-radius: 4px; background: rgba(212, 168, 83, 0.1); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28)); color: var(--k22-accent-bright, #efd08d); }
@media (prefers-reduced-motion: reduce) {
  .k22-acc-root *,
  .k22-acc-root *::before,
  .k22-acc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-acc-panel,
  .k22-acc-knob { transition: none !important; }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  initialOpenIndex = 0,
  className = '',
}: AccordionFaqProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [openIndex, setOpenIndex] = useState<number | null>(initialOpenIndex);

  return (
    <div className={`k22-acc-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-acc-head">
        <span className="k22-acc-title">黄铜铭牌声学参数问答</span>
        <span className="k22-acc-sub">ACOUSTIC GUIDE</span>
      </div>

      <div className="k22-acc-list">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const btnId = `k22-acc-btn-${uid}-${idx}`;
          const panelId = `k22-acc-panel-${uid}-${idx}`;
          return (
            <div key={item.id} className={`k22-acc-item${isOpen ? ' k22-acc-open' : ''}`}>
              <button
                id={btnId}
                type="button"
                className="k22-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
              >
                <span className="k22-acc-left">
                  <span className="k22-acc-ch">{item.channel}</span>
                  <span className="k22-acc-q">{item.question}</span>
                </span>
                <span className="k22-acc-knob" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="8.5" fill="#2a1d16" stroke="#d4a853" strokeWidth="1.3" />
                    <line x1="10" y1="3.5" x2="10" y2="8.5" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
              <div id={panelId} className="k22-acc-panel" role="region" aria-labelledby={btnId}>
                <div className="k22-acc-inner">
                  <div className="k22-acc-body">
                    <p>{item.answer}</p>
                    <div className="k22-acc-tags">
                      {item.tags.map((tag) => (
                        <span key={tag} className="k22-acc-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AccordionFaq;
