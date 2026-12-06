import { useId, useState } from 'react';

export interface AccordionFaqItem {
  id: string;
  num: string;
  accent: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: AccordionFaqItem[];
  defaultOpenId?: string | null;
  allowMultiple?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: AccordionFaqItem[] = [
  {
    id: 'faq-1',
    num: '01',
    accent: '#ffde00',
    question: '限量编号如何分配？支持指定尾号吗？',
    answer: '所有 DROP #09 联名礼盒按支付先后顺序配发 001–199 独立钢印编号，典藏全套箱支持下单备注偏好尾号（先到先得）。',
  },
  {
    id: 'faq-2',
    num: '02',
    accent: '#ff2e93',
    question: '孔版丝网（Risograph）轻微套印偏移正常吗？',
    answer: '属于正常工艺魅力！日本大豆油墨逐色滚筒印刷会带来 0.2–0.5mm 手工错位肌理，每本画册都独一无二。',
  },
  {
    id: 'faq-3',
    num: '03',
    accent: '#00e599',
    question: '发货时效与潮玩硬壳防撞包装说明',
    answer: '现货订单 48 小时内顺丰发出，外层采用 5 层加厚瓦楞硬箱 + 定制防撞护角，签收破损免费补发。',
  },
];

const STYLES = `
.k13-acc-root,
.k13-acc-root *,
.k13-acc-root *::before,
.k13-acc-root *::after {
  box-sizing: border-box;
}
.k13-acc-stage {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
[data-canvas-theme="dark"] .k13-acc-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-acc-item {
  background: var(--k13-surface, #ffffff);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  overflow: hidden;
  transition: background-color 140ms ease;
}
.k13-acc-item[data-k13-open="true"] .k13-acc-trigger { background: var(--k13-bg, #fffbeb); }
.k13-acc-trigger {
  width: 100%;
  padding: 11px 12px;
  border: 0;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 900;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: background-color 140ms ease;
}
.k13-acc-trigger:hover { background: var(--k13-bg, #fffbeb); }
.k13-acc-num {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
  color: var(--k13-text, #111111);
}
.k13-acc-q { flex: 1 1 auto; line-height: 1.3; }
.k13-acc-plus {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-surface, #ffffff);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  transition: transform 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    background-color 160ms ease;
}
.k13-acc-plus-line { stroke: #111111; transition: stroke 160ms ease; }
.k13-acc-item[data-k13-open="true"] .k13-acc-plus {
  background: var(--k13-border, #111111);
  transform: rotate(45deg);
}
.k13-acc-item[data-k13-open="true"] .k13-acc-plus-line { stroke: #ffde00; }
.k13-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition: grid-template-rows 240ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1)), visibility 240ms;
}
.k13-acc-item[data-k13-open="true"] .k13-acc-panel {
  grid-template-rows: 1fr;
  visibility: visible;
}
.k13-acc-inner { overflow: hidden; }
.k13-acc-answer {
  margin: 0;
  padding: 10px 12px 12px 48px;
  border-top: 2px dashed var(--k13-border, #111111);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--k13-muted, #4b5563);
  line-height: 1.55;
}
.k13-acc-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-acc-root *,
  .k13-acc-root *::before,
  .k13-acc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k13-acc-stage .k13-acc-panel,
  .k13-acc-stage .k13-acc-panel * {
    transition: none !important;
  }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultOpenId = 'faq-1',
  allowMultiple = false,
  className = '',
}: AccordionFaqProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenId ? [defaultOpenId] : []);
  const baseId = useId();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <div className={`k13-root k13-acc-root k13-stage k13-acc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      {safeItems.map((item) => {
        const isOpen = openIds.includes(item.id);
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id} className="k13-acc-item" data-k13-open={isOpen ? 'true' : 'false'}>
            <button
              id={btnId}
              type="button"
              className="k13-acc-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
            >
              <span className="k13-acc-num" style={{ background: item.accent }}>
                {item.num}
              </span>
              <span className="k13-acc-q">{item.question}</span>
              <span className="k13-acc-plus" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path className="k13-acc-plus-line" d="M6 1.5V10.5M1.5 6H10.5" strokeWidth="2.4" strokeLinecap="square" />
                </svg>
              </span>
            </button>
            <div id={panelId} className="k13-acc-panel" role="region" aria-labelledby={btnId}>
              <div className="k13-acc-inner">
                <p className="k13-acc-answer">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default AccordionFaq;
