import { useId, useState } from 'react';

export interface VisitorFaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  subtitle?: string;
  items?: VisitorFaqItem[];
  defaultOpenIndex?: number | null;
  className?: string;
}

const DEFAULT_ITEMS: VisitorFaqItem[] = [
  {
    id: 'light',
    topic: '导览',
    question: '每日最佳自然天窗光影时段在什么时候？',
    answer: '上午 10:00 至下午 15:00 北向锯齿天窗照度最为均衡，洞石穹廊与地面石台会呈现柔和的连续过渡阴影，适合静览与建筑摄影。',
  },
  {
    id: 'cert',
    topic: '典藏',
    question: '雕塑复刻件是否均附带独立矿脉编号证书？',
    answer: '展厅标准版与限量编号版均随木匣附赠美术馆钢印证书，标明蒂沃利矿层批次、车削匠人签名及出库日期。',
  },
  {
    id: 'care',
    topic: '石材',
    question: '天然洞石表面的细微孔隙应如何日常养护？',
    answer: '微孔是洞石天然沉积结构特征，日常仅需以微湿纯棉软布轻拭浮尘，避免接触酸性清洁剂或深色饮品浸染。',
  },
  {
    id: 'booking',
    topic: '预约',
    question: '如何申请策展人私享专场与建筑学者导览？',
    answer: '每周三与周六 14:30 开放 12 人以内小团策展导览，提前 24 小时在线登记即可免费领取双声道讲解器。',
  },
];

const STYLES = `
.k10-acc-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k10-acc-root,
.k10-acc-root *,
.k10-acc-root *::before,
.k10-acc-root *::after {
  box-sizing: border-box;
}
.k10-acc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.k10-acc-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--k10-text, #262320);
}
.k10-acc-sub {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-accent, #7c634b);
  flex-shrink: 0;
}
.k10-acc-slabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k10-acc-slab {
  border-radius: 8px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: 0 2px 6px rgba(38, 35, 32, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  transition: border-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-acc-slab[data-open='true'] {
  border-color: var(--k10-accent, #7c634b);
  background-color: var(--k10-surface, #eae3d6);
}
.k10-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--k10-text, #262320);
  font-family: inherit;
  padding: 11px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}
.k10-acc-left {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.k10-acc-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background-color: var(--k10-accent-soft, rgba(124, 99, 75, 0.11));
  color: var(--k10-accent-deep, #5e4936);
  font-size: 10.5px;
  font-weight: 600;
  flex-shrink: 0;
}
.k10-acc-q {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--k10-text, #262320);
}
.k10-acc-chev {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: var(--k10-trough, #e0d7c7);
  color: var(--k10-accent-deep, #5e4936);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.28s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-acc-trigger[aria-expanded='true'] .k10-acc-chev {
  transform: rotate(180deg);
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
}
.k10-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.32s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-acc-slab[data-open='true'] .k10-acc-panel {
  grid-template-rows: 1fr;
}
.k10-acc-inner {
  overflow: hidden;
  min-height: 0;
}
.k10-acc-body {
  margin: 0 12px 12px;
  padding-top: 9px;
  border-top: 1px solid var(--k10-border, #d5ccbe);
  font-size: 12px;
  line-height: 1.6;
  color: var(--k10-muted, #5c554c);
}
.k10-acc-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: -2px;
}
@container (max-width: 390px) {
  .k10-acc-trigger { padding: 10px; }
  .k10-acc-q { font-size: 12.5px; }
}
@media (max-width: 440px) {
  .k10-acc-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-acc-root,
  .k10-acc-root *,
  .k10-acc-root *::before,
  .k10-acc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function AccordionFaq({
  title = '观展与石作典藏指南',
  subtitle = 'VISITOR NOTES',
  items = DEFAULT_ITEMS,
  defaultOpenIndex = 0,
  className,
}: AccordionFaqProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openIdx, setOpenIdx] = useState<number>(() => {
    if (defaultOpenIndex === null || !Number.isFinite(defaultOpenIndex)) return -1;
    const normalized = Math.trunc(defaultOpenIndex);
    return normalized >= 0 && normalized < safeItems.length ? normalized : -1;
  });

  return (
    <div className={className ? `k10-acc-root ${className}` : 'k10-acc-root'}>
      <style>{STYLES}</style>
      <div className="k10-acc-head">
        <h3 className="k10-acc-title">{title}</h3>
        <span className="k10-acc-sub">{subtitle}</span>
      </div>

      <div className="k10-acc-slabs">
        {safeItems.map((item, idx) => {
          const isOpen = openIdx === idx;
          const tId = `${uid}-t-${idx}`;
          const pId = `${uid}-p-${idx}`;
          return (
            <div key={item.id} className="k10-acc-slab" data-open={isOpen ? 'true' : 'false'}>
              <button
                type="button"
                id={tId}
                className="k10-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={pId}
                onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
              >
                <span className="k10-acc-left">
                  <span className="k10-acc-pill">{item.topic}</span>
                  <span className="k10-acc-q">{item.question}</span>
                </span>
                <span className="k10-acc-chev" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M2 3.5L5 6.8L8 3.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              <div id={pId} role="region" aria-labelledby={tId} className="k10-acc-panel">
                <div className="k10-acc-inner">
                  <p className="k10-acc-body">{item.answer}</p>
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
