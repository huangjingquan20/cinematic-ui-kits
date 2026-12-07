import { useId, useRef, useState, type KeyboardEvent } from 'react';

export interface FaqItem {
  id: string;
  numeral: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  items?: FaqItem[];
  defaultOpenId?: string | null;
  allowMultiple?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: FaqItem[] = [
  {
    id: 'raw-vs-sized',
    numeral: '壹',
    question: '生宣与熟宣在润墨与装裱上有何区别？',
    answer:
      '生宣未经胶矾施胶，吸水性强，能呈现焦浓重淡清五层墨韵，宜大写意与行草；熟宣施以明矾胶水，落墨不洇，适合工笔细描与小楷抄经。',
  },
  {
    id: 'celadon-care',
    numeral: '贰',
    question: '龙泉粉青手拉坯茶器日常如何开片养器？',
    answer:
      '初次使用前以温水轻沸洁净，建议一器专泡一类茶汤。茶毕及时以清泉冲净并拭干，经年累月可在微细冰裂纹中滋养出温润金丝。',
  },
  {
    id: 'seal-paste',
    numeral: '叁',
    question: '天然朱砂艾绒印泥久置微干如何调理？',
    answer:
      '以牛角印筋顺时针轻翻印泥使朱砂与陈年蓖麻油重新融合，切忌添水或普通植物油；不用时密闭盖于青瓷印盒，避光阴凉保存即可。',
  },
];

const STYLES = `
.k19-acc-root,
.k19-acc-root *,
.k19-acc-root *::before,
.k19-acc-root *::after {
  box-sizing: border-box;
}
.k19-acc-root {
  position: relative;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 16px;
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
.k19-acc-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-acc-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k19-acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
}
.k19-acc-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k19-text, #1c1917);
}
.k19-acc-tag {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-muted, #625950);
  padding: 2px 7px;
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.18));
  border-radius: 2px;
  background: var(--k19-surface, #fbf8f2);
}
.k19-acc-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k19-acc-item {
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.15));
  border-left: 2px solid transparent;
  border-radius: var(--k19-radius-md, 4px);
  transition: border-color 220ms ease;
  overflow: hidden;
}
.k19-acc-item[data-open="true"] {
  border-color: rgba(28, 25, 23, 0.22);
  border-left-color: var(--k19-accent, #b83227);
}
.k19-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 11px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  color: var(--k19-text, #1c1917);
}
.k19-acc-trigger-left {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.k19-acc-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  background: var(--k19-surface-deep, #efe7d8);
  color: var(--k19-ink-mid, #3b3530);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 700;
  border-radius: 2px;
  transition: background-color 220ms ease, color 220ms ease;
}
.k19-acc-item[data-open="true"] .k19-acc-num {
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
}
.k19-acc-q {
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--k19-text, #1c1917);
}
.k19-acc-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--k19-ink-mid, #3b3530);
  transition: transform 260ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    color 220ms ease;
}
.k19-acc-item[data-open="true"] .k19-acc-icon {
  transform: rotate(45deg);
  color: var(--k19-accent, #b83227);
}
.k19-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 280ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
.k19-acc-panel[data-open="true"] {
  grid-template-rows: 1fr;
}
.k19-acc-inner {
  overflow: hidden;
}
.k19-acc-answer {
  margin: 0;
  padding: 0 12px 12px 43px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k19-muted, #625950);
  opacity: 0;
  transition: opacity 220ms ease;
}
.k19-acc-panel[data-open="true"] .k19-acc-answer {
  opacity: 1;
}
.k19-acc-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-acc-root *,
  .k19-acc-root *::before,
  .k19-acc-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function AccordionFaq({
  title = '雅器问对 · 鉴藏须知',
  items = DEFAULT_ITEMS,
  defaultOpenId,
  allowMultiple = false,
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-acc-${uid}`;
  const initialOpen = defaultOpenId === undefined ? (items[0]?.id ? [items[0].id] : []) : defaultOpenId ? [defaultOpenId] : [];
  const [openIds, setOpenIds] = useState<string[]>(initialOpen);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btnRefs.current[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      btnRefs.current[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      btnRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      btnRefs.current[items.length - 1]?.focus();
    }
  };

  return (
    <div className={`k19-acc-root ${className}`.trim()} data-k19-accordion="">
      <style>{STYLES}</style>
      <svg className="k19-acc-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-acc-wrap">
        <div className="k19-acc-head">
          <h3 className="k19-acc-title">{title}</h3>
          <span className="k19-acc-tag">笺录三则</span>
        </div>

        <div className="k19-acc-list">
          {items.map((item, idx) => {
            const isOpen = openIds.includes(item.id);
            const btnId = `k19-acc-btn-${uid}-${item.id}`;
            const panelId = `k19-acc-panel-${uid}-${item.id}`;
            return (
              <div key={item.id} className="k19-acc-item" data-open={isOpen ? 'true' : 'false'}>
                <button
                  ref={(node) => {
                    btnRefs.current[idx] = node;
                  }}
                  type="button"
                  id={btnId}
                  className="k19-acc-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k19-acc-trigger-left">
                    <span className="k19-acc-num" aria-hidden="true">
                      {item.numeral}
                    </span>
                    <span className="k19-acc-q">{item.question}</span>
                  </span>
                  <span className="k19-acc-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" />
                      <path d="M8 5v6M5 8h6" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
                <div
                  role="region"
                  id={panelId}
                  aria-labelledby={btnId}
                  className="k19-acc-panel"
                  data-open={isOpen ? 'true' : 'false'}
                >
                  <div className="k19-acc-inner">
                    <p className="k19-acc-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AccordionFaq;
