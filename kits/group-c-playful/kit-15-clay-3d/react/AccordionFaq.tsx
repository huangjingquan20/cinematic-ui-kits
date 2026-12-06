import { useId, useState } from 'react';

export interface ClayFaqItem {
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  tag?: string;
  items?: ClayFaqItem[];
  defaultOpenIndex?: number;
  className?: string;
}

const DEFAULT_FAQS: ClayFaqItem[] = [
  {
    question: '软泥亚光釉面是否耐水且容易清洁？',
    answer: '经 1180°C 高温窑烧后的软釉致密光滑，日常仅需微湿棉布轻拭即可去尘，避免钢丝球等硬质刮擦。',
  },
  {
    question: '云朵扩香仪如何更换不同精油香调？',
    answer: '轻旋底座磁吸盖即可取下精油瓶，通用 10ml/15ml 精油瓶口，换香前可空喷 10 秒清空余香。',
  },
  {
    question: '手工烧制的细微窑变与运输破损如何保障？',
    answer: '每件器皿享顺丰全额保价，签收 72 小时内若发现磕碰破损，拍照联系工坊客服立即免费补发新件。',
  },
];

const STYLES = `
.k15-acc-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
[data-canvas-theme="dark"] .k15-acc-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-acc-stage *, .k15-acc-stage *::before, .k15-acc-stage *::after { box-sizing: border-box; }
.k15-acc-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px; }
.k15-acc-title { margin: 0; font-size: 14.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-acc-tag { font-size: 11px; font-weight: 800; color: var(--k15-accent-deep, #b8382a); }
.k15-acc-item {
  border-radius: 22px;
  background: var(--k15-surface, #fff9f1);
  border: 1px solid rgba(234, 215, 195, 0.9);
  box-shadow: 0 8px 16px rgba(105, 62, 44, 0.1), inset 0 4px 7px rgba(255, 255, 255, 0.92), inset 0 -5px 8px rgba(212, 174, 142, 0.3);
  overflow: hidden;
  overflow: clip;
}
.k15-acc-trigger {
  appearance: none;
  border: 0;
  width: 100%;
  padding: 13px 15px;
  background: transparent;
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}
.k15-acc-trigger:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: -3px; }
.k15-acc-plus {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  color: var(--k15-accent-deep, #b8382a);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 240ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), background-color 200ms ease;
}
.k15-acc-trigger[aria-expanded="true"] .k15-acc-plus {
  background: var(--k15-accent, #ff7b6b);
  color: var(--k15-accent-ink, #2f1c19);
  transform: rotate(45deg);
}
.k15-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 260ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-acc-panel[data-open="true"] { grid-template-rows: 1fr; }
.k15-acc-inner { overflow: hidden; min-height: 0; }
.k15-acc-body { margin: 0; padding: 0 15px 14px; font-size: 12px; line-height: 1.55; color: var(--k15-muted, #6e554e); }
@media (max-width: 420px) {
  .k15-acc-stage { padding: 13px; border-radius: 24px; }
  .k15-acc-trigger { padding: 11px 12px; font-size: 12.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-acc-stage, .k15-acc-stage *, .k15-acc-stage *::before, .k15-acc-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k15-acc-stage .k15-acc-panel, .k15-acc-stage .k15-acc-panel * { transition: none !important; }
}
`;

export function AccordionFaq({
  title = '器皿养护与售后问答',
  tag = '云陶指南',
  items = DEFAULT_FAQS,
  defaultOpenIndex = 0,
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_FAQS;
  const [openIdx, setOpenIdx] = useState(defaultOpenIndex);

  return (
    <div className={`k15-acc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k15-acc-head">
        <h3 className="k15-acc-title">{title}</h3>
        <span className="k15-acc-tag">{tag}</span>
      </div>

      {safeItems.map((item, idx) => {
        const isOpen = openIdx === idx;
        const btnId = `k15-acc-${uid}-b-${idx}`;
        const panelId = `k15-acc-${uid}-p-${idx}`;
        return (
          <div key={item.question} className="k15-acc-item">
            <button
              id={btnId}
              type="button"
              className="k15-acc-trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
            >
              <span>{item.question}</span>
              <span className="k15-acc-plus" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 12 12">
                  <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </button>
            <div
              id={panelId}
              className="k15-acc-panel"
              role="region"
              aria-labelledby={btnId}
              data-open={isOpen ? 'true' : 'false'}
            >
              <div className="k15-acc-inner">
                <p className="k15-acc-body">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default AccordionFaq;
