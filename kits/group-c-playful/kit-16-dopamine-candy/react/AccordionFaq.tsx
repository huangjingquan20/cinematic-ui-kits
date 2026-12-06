import { useId, useState } from 'react';

export interface CandyFaqItem {
  code: string;
  tone: 'q1' | 'q2' | 'q3';
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  tag?: string;
  items?: CandyFaqItem[];
  defaultOpenIndex?: number;
  className?: string;
}

const DEFAULT_ITEMS: CandyFaqItem[] = [
  {
    code: 'Q1',
    tone: 'q1',
    question: '买 2 送 1 赠品箱怎么自选口味？',
    answer: '下单满 2 箱后结算页会自动弹出赠品口味选择器，草莓气泡、青柠薄荷与百香芒芒均可任选随单同发。',
  },
  {
    code: 'Q2',
    tone: 'q2',
    question: '气泡水常温存放还是冷藏更好喝？',
    answer: '阴凉常温可保存 12 个月；饮用前提前放冰箱 4°C 冷藏 2 小时，3.8 倍二氧化碳溶气更足，入口爆珠更爽脆。',
  },
  {
    code: 'Q3',
    tone: 'q3',
    question: '整箱运输出现漏气或凹罐如何赔付？',
    answer: '签收 48 小时内拍照发送给快闪客服，单罐破损按实付价双倍赔付或免费补发整排 6 罐，无需寄回。',
  },
];

const STYLES = `
.k16-acc-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
[data-canvas-theme="dark"] .k16-acc-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-acc-stage *, .k16-acc-stage *::before, .k16-acc-stage *::after { box-sizing: border-box; }
.k16-acc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k16-acc-title { margin: 0; font-size: 14.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-acc-tag { padding: 3px 9px; border-radius: 999px; background: var(--k16-tray, #ffe9f4); color: var(--k16-accent-deep, #c4126b); font-size: 11px; font-weight: 900; }
.k16-acc-strip {
  border-radius: 18px;
  background: var(--k16-surface, #fffbfd);
  border: 2px solid var(--k16-border, #f5b8d9);
  box-shadow: 0 3px 0 #f4b7d8;
  overflow: hidden;
  overflow: clip;
}
.k16-acc-btn {
  appearance: none;
  border: 0;
  width: 100%;
  padding: 11px 13px;
  background: transparent;
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 13px;
  font-weight: 900;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
}
.k16-acc-btn:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: -3px; }
.k16-acc-qbadge { padding: 3px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 900; flex-shrink: 0; }
.k16-acc-q1 { background: var(--k16-accent-deep, #c4126b); color: #ffffff; }
.k16-acc-q2 { background: var(--k16-lemon, #ffe047); color: #2a0f24; }
.k16-acc-q3 { background: var(--k16-mint, #6ef2c4); color: #2a0f24; }
.k16-acc-qtxt { flex: 1 1 auto; min-width: 0; }
.k16-acc-chev {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
  color: var(--k16-accent-deep, #c4126b);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 280ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), background-color 180ms ease;
}
.k16-acc-btn[aria-expanded="true"] .k16-acc-chev { background: var(--k16-grape, #7c2ae8); color: #ffffff; transform: rotate(180deg); }
.k16-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)); }
.k16-acc-panel[data-open="true"] { grid-template-rows: 1fr; }
.k16-acc-inner { overflow: hidden; min-height: 0; }
.k16-acc-ans { margin: 0; padding: 0 13px 13px 50px; font-size: 12px; line-height: 1.55; color: var(--k16-muted, #6d4764); }
@media (max-width: 420px) {
  .k16-acc-stage { padding: 12px; border-radius: 20px; }
  .k16-acc-btn { padding: 10px 11px; font-size: 12px; }
  .k16-acc-ans { padding: 0 11px 11px 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-acc-stage, .k16-acc-stage *, .k16-acc-stage *::before, .k16-acc-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k16-acc-stage .k16-acc-panel, .k16-acc-stage .k16-acc-panel * { transition: none !important; }
}
`;

export function AccordionFaq({
  title = '快闪购物常见问题',
  tag = 'FIZZPOP FAQ',
  items = DEFAULT_ITEMS,
  defaultOpenIndex = 0,
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openIdx, setOpenIdx] = useState(defaultOpenIndex);

  return (
    <div className={`k16-acc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k16-acc-head">
        <h3 className="k16-acc-title">{title}</h3>
        <span className="k16-acc-tag">{tag}</span>
      </div>

      {safeItems.map((item, idx) => {
        const isOpen = openIdx === idx;
        const btnId = `k16-acc-${uid}-b-${idx}`;
        const panelId = `k16-acc-${uid}-p-${idx}`;
        return (
          <div key={item.question} className="k16-acc-strip">
            <button
              id={btnId}
              type="button"
              className="k16-acc-btn"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
            >
              <span className={`k16-acc-qbadge k16-acc-${item.tone}`}>{item.code}</span>
              <span className="k16-acc-qtxt">{item.question}</span>
              <span className="k16-acc-chev" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 12 12">
                  <path
                    d="M2.5 4.5L6 8l3.5-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <div
              id={panelId}
              className="k16-acc-panel"
              role="region"
              aria-labelledby={btnId}
              data-open={isOpen ? 'true' : 'false'}
            >
              <div className="k16-acc-inner">
                <p className="k16-acc-ans">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default AccordionFaq;
