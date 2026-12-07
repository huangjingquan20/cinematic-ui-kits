import { useId, useState } from 'react';

export interface SalonFaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  kicker?: string;
  brandTag?: string;
  items?: SalonFaqItem[];
  defaultOpenIndex?: number | null;
}

const DEFAULT_ITEMS: SalonFaqItem[] = [
  {
    id: 'monogram',
    code: 'N°1',
    question: '丝绒礼匣支持哪些私人烫金与蜡封定制？',
    answer: '内盖可压印最多 6 位法文大写字母或纪念日期，外封提供香槟珠光与深勃艮第两款手工火漆印章，下单后 24 小时内由工坊完成裱装。',
  },
  {
    id: 'longevity',
    code: 'N°2',
    question: '32% 纯香精在丝绒与肌肤上的留香表现如何？',
    answer: '经 360 天暗窖静置后分子融合度极高，肌肤留香约 8–12 小时，轻喷于羊绒大衣领口或试香棉纸可达 48 小时柔和余韵。',
  },
  {
    id: 'sample',
    code: 'N°3',
    question: '礼盒内是否随附便携试香管以便先试后拆？',
    answer: '每份 75ml 与 150ml 礼盒均独立附赠 2ml 同香型玻璃试香管，您可在保持主礼匣火漆完好状态下先品鉴前中尾调。',
  },
  {
    id: 'refill',
    code: 'N°4',
    question: '空瓶是否可回沙龙享受原液续装与丝绒翻新？',
    answer: '持编码水晶瓶身莅临合作沙龙，可享原液七折续装及免费更换全新香槟真丝缎带与丝绒防尘袋服务。',
  },
];

const STYLES = `
.k11-acc-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 20% 0%, rgba(231, 207, 164, 0.1), transparent 60%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.48), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-acc-root *, .k11-acc-root *::before, .k11-acc-root *::after {
  box-sizing: border-box;
}
.k11-acc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k11-acc-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-acc-sub {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
}
.k11-acc-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k11-acc-card {
  border-radius: 11px;
  background-color: var(--k11-surface, #261c22);
  border: 1px solid var(--k11-border, #45333d);
  position: relative;
  transition: border-color 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-acc-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 14px;
  right: 14px;
  height: 1px;
  border-top: 1px dashed var(--k11-accent, #e7cfa4);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}
.k11-acc-card[data-open='true'] {
  border-color: rgba(231, 207, 164, 0.54);
  background-color: #2d2128;
}
.k11-acc-card[data-open='true']::before {
  opacity: 0.9;
}
.k11-acc-trigger {
  appearance: none;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 13px;
  border: none;
  border-radius: 11px;
  background-color: transparent;
  color: var(--k11-text, #f8f1e9);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: color 0.24s ease;
}
.k11-acc-trigger:hover {
  color: var(--k11-accent-bright, #f6e7c8);
}
.k11-acc-trigger:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: -2px;
}
.k11-acc-qwrap {
  display: inline-flex;
  align-items: baseline;
  gap: 9px;
  min-width: 0;
}
.k11-acc-num {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  color: var(--k11-accent, #e7cfa4);
  letter-spacing: 0.06em;
  flex-shrink: 0;
}
.k11-acc-q {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}
.k11-acc-petal {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--k11-accent, #e7cfa4);
  transition: transform 0.34s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-acc-card[data-open='true'] .k11-acc-petal {
  transform: rotate(180deg);
}
.k11-acc-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.36s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-acc-card[data-open='true'] .k11-acc-collapse {
  grid-template-rows: 1fr;
}
.k11-acc-inner {
  overflow: hidden;
  min-height: 0;
}
.k11-acc-answer {
  margin: 0;
  padding: 0 13px 12px 39px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--k11-muted, #c2adb4);
}
@media (max-width: 440px) {
  .k11-acc-root { padding: 12px; }
  .k11-acc-answer { padding: 0 12px 11px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-acc-root *, .k11-acc-root *::before, .k11-acc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function normalizeOpenIndex(raw: number | null | undefined, len: number): number | null {
  if (raw === null || len <= 0) return null;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function AccordionFaq({
  kicker = 'SALON FAQ · 沙龙礼赠细则',
  brandTag = 'MAISON SOLÉA',
  items,
  defaultOpenIndex = 0,
}: AccordionFaqProps = {}) {
  const safeItems = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [openIdx, setOpenIdx] = useState<number | null>(() =>
    normalizeOpenIndex(defaultOpenIndex, safeItems.length),
  );

  return (
    <section className="k11-acc-root" aria-label="香槟丝绒沙龙常见问题">
      <style>{STYLES}</style>
      <div className="k11-acc-head">
        <span className="k11-acc-kicker">{kicker}</span>
        <span className="k11-acc-sub">{brandTag}</span>
      </div>

      <div className="k11-acc-stack">
        {safeItems.map((item, idx) => {
          const isOpen = openIdx === idx;
          const btnId = `k11-acc-b-${uid}-${idx}`;
          const bodyId = `k11-acc-p-${uid}-${idx}`;
          return (
            <div className="k11-acc-card" key={item.id} data-open={String(isOpen)}>
              <button
                type="button"
                className="k11-acc-trigger"
                id={btnId}
                aria-expanded={isOpen}
                aria-controls={bodyId}
                onClick={() => setOpenIdx((prev) => (prev === idx ? null : idx))}
              >
                <span className="k11-acc-qwrap">
                  <span className="k11-acc-num">{item.code}</span>
                  <span className="k11-acc-q">{item.question}</span>
                </span>
                <svg className="k11-acc-petal" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 6.2L8 10.2L12 6.2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className="k11-acc-collapse" id={bodyId} role="region" aria-labelledby={btnId}>
                <div className="k11-acc-inner">
                  <p className="k11-acc-answer">{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AccordionFaq;
