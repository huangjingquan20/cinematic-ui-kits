import { useId, useState } from 'react';

export interface FaqEntry {
  id: string;
  folio: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  subtitle?: string;
  items?: FaqEntry[];
  defaultOpenIndex?: number | null;
  className?: string;
}

const DEFAULT_ITEMS: FaqEntry[] = [
  {
    id: 'paper',
    folio: 'P.01',
    question: '每期特刊采用何种纸张与装帧工艺？',
    answer: '内页甄选 140gsm 暖白无酸亚麻棉纸，裸脊手工锁线可 180° 平摊阅读；封面采用 300gsm 压纹特种纸配酒红专色压凹印制。',
  },
  {
    id: 'shipping',
    folio: 'P.02',
    question: '年度订阅如何寄送与保护书脊边角？',
    answer: '全年四季刊分别于 3、6、9、12 月中旬发刊，全部采用双层防撞灰板书盒与无酸防潮棉纸包封，确保长途运送零折角。',
  },
  {
    id: 'archive',
    folio: 'P.03',
    question: '典藏布函版是否支持补购已售罄的往期编号？',
    answer: '每期仅留存 30 册编辑部归档样书供典藏布函订户优先调配；NO.06 至 NO.09 当前均可在订户登记后 48 小时内确认号段。',
  },
  {
    id: 'exhibition',
    folio: 'P.04',
    question: '画报中的剪报图版能否授权用于展览陈列？',
    answer: '机构与买手店可凭版权页序列号向编辑部申领大画幅收藏微喷图版，并附摄影师与版式总监联合签章证明。',
  },
];

const STYLES = `
.k09-acc-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 18px 12px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-acc-root,
.k09-acc-root *,
.k09-acc-root *::before,
.k09-acc-root *::after {
  box-sizing: border-box;
}
.k09-acc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 9px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
}
.k09-acc-title {
  margin: 0;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--k09-text, #1c1714);
}
.k09-acc-sub {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--k09-accent, #8c1d2c);
  flex-shrink: 0;
}
.k09-acc-subrule {
  height: 3px;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
}
.k09-acc-item {
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
}
.k09-acc-item:last-child {
  border-bottom: 0;
}
.k09-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k09-text, #1c1714);
  font-family: inherit;
  padding: 12px 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-acc-trigger:hover {
  color: var(--k09-accent, #8c1d2c);
}
.k09-acc-left {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}
.k09-acc-folio {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k09-accent, #8c1d2c);
  letter-spacing: 0.06em;
  flex-shrink: 0;
}
.k09-acc-q {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.4;
  color: inherit;
}
.k09-acc-sign {
  position: relative;
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}
.k09-acc-sign::before,
.k09-acc-sign::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  background-color: var(--k09-accent, #8c1d2c);
  transform: translate(-50%, -50%);
  transition: transform 0.28s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-acc-sign::before {
  width: 12px;
  height: 1.5px;
}
.k09-acc-sign::after {
  width: 1.5px;
  height: 12px;
}
.k09-acc-trigger[aria-expanded='true'] .k09-acc-sign::after {
  transform: translate(-50%, -50%) rotate(90deg) scaleY(0);
  opacity: 0;
}
.k09-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-acc-item[data-open='true'] .k09-acc-panel {
  grid-template-rows: 1fr;
}
.k09-acc-inner {
  overflow: hidden;
  min-height: 0;
}
.k09-acc-answer {
  margin: 0 0 13px 38px;
  padding: 2px 0 2px 12px;
  border-left: 2px solid var(--k09-accent, #8c1d2c);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k09-muted, #635850);
}
.k09-acc-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: -2px;
}
@container (max-width: 400px) {
  .k09-acc-answer { margin-left: 8px; }
}
@media (max-width: 440px) {
  .k09-acc-root { padding: 13px 12px 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-acc-root,
  .k09-acc-root *,
  .k09-acc-root *::before,
  .k09-acc-root *::after {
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
  title = '版权页与订阅问答',
  subtitle = 'COLOPHON FAQ',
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
    <div className={className ? `k09-acc-root ${className}` : 'k09-acc-root'}>
      <style>{STYLES}</style>
      <div className="k09-acc-head">
        <h3 className="k09-acc-title">{title}</h3>
        <span className="k09-acc-sub">{subtitle}</span>
      </div>
      <div className="k09-acc-subrule" aria-hidden="true" />

      <div>
        {safeItems.map((item, idx) => {
          const isOpen = openIdx === idx;
          const triggerId = `${uid}-t-${idx}`;
          const panelId = `${uid}-p-${idx}`;
          return (
            <div key={item.id} className="k09-acc-item" data-open={isOpen ? 'true' : 'false'}>
              <button
                type="button"
                id={triggerId}
                className="k09-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
              >
                <span className="k09-acc-left">
                  <span className="k09-acc-folio">{item.folio}</span>
                  <span className="k09-acc-q">{item.question}</span>
                </span>
                <span className="k09-acc-sign" aria-hidden="true" />
              </button>
              <div id={panelId} role="region" aria-labelledby={triggerId} className="k09-acc-panel">
                <div className="k09-acc-inner">
                  <p className="k09-acc-answer">{item.answer}</p>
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
