import { useId, useState } from 'react';

export interface KilnFaqItem {
  readonly id: string;
  readonly topic: string;
  readonly tag: string;
  readonly question: string;
  readonly answer: string;
}

export interface AccordionFaqProps {
  readonly title?: string;
  readonly items?: readonly KilnFaqItem[];
  readonly defaultOpenId?: string;
  readonly className?: string;
}

const DEFAULT_FAQS: readonly KilnFaqItem[] = [
  {
    id: 'care-water',
    topic: 'care',
    tag: '养器',
    question: '无釉荒土赤陶首次注水为何会轻微渗湿？',
    answer: '粗砂胎体具微透气孔隙，首次使用建议以温淘米水浸泡 4 小时并自然阴干，淀粉微粒可温和闭合胎孔并养出温润包浆。',
  },
  {
    id: 'kiln-ash',
    topic: 'kiln',
    tag: '窑变',
    question: '每件柴烧器物的松灰斑纹为何皆不相同？',
    answer: '柴窑不施人工化学釉，完全依靠 72 小时松木火焰流向与自然落灰方向熔融成釉，火膛口偏厚玻青灰，窑腹偏暖赭胡麻点。',
  },
  {
    id: 'kintsugi-repair',
    topic: 'kintsugi',
    tag: '金缮',
    question: '若器物日后磕损，能否寄回素窑做大漆金缮？',
    answer: '支持终身回窑修缮。工坊采用天然生漆调瓦灰补平后扫绘纯金粉，修缮周期约 21 日，让器物延续新的时光肌理。',
  },
];

const TOPICS: ReadonlyArray<{ readonly key: string; readonly label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'care', label: '养器' },
  { key: 'kiln', label: '窑变' },
  { key: 'kintsugi', label: '金缮' },
];

const STYLES = `
.k23-faq-root,
.k23-faq-root *,
.k23-faq-root *::before,
.k23-faq-root *::after {
  box-sizing: border-box;
}
.k23-faq-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 20px 14px 22px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-faq-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.k23-faq-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-faq-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.k23-faq-chip {
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-muted, #5e4e44);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k23-faq-chip[aria-pressed="true"] {
  background-color: var(--k23-accent-alt, #526348);
  border-color: var(--k23-accent-alt, #526348);
  color: #ffffff;
}
.k23-faq-chip:focus-visible,
.k23-faq-trigger:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-faq-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k23-faq-item {
  border-radius: 14px 10px 16px 12px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  transition: border-color 180ms ease;
}
.k23-faq-item[hidden] {
  display: none;
}
.k23-faq-item[data-open="true"] {
  border-color: var(--k23-accent, #b85d3b);
}
.k23-faq-trigger {
  width: 100%;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k23-text, #2c221d);
  padding: 11px 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}
.k23-faq-qwrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k23-faq-tag {
  flex-shrink: 0;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 6px;
  background-color: var(--k23-surface-deep, #e6dcd0);
  color: var(--k23-accent-deep, #964628);
}
.k23-faq-qtext {
  min-width: 0;
}
.k23-faq-knot {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  color: var(--k23-accent-deep, #964628);
  transition: transform 240ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1));
}
.k23-faq-item[data-open="true"] .k23-faq-knot {
  transform: rotate(135deg);
}
.k23-faq-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1));
}
.k23-faq-item[data-open="true"] .k23-faq-panel {
  grid-template-rows: 1fr;
}
.k23-faq-inner {
  overflow: hidden;
  min-height: 0;
}
.k23-faq-ans {
  padding: 9px 12px 12px 12px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--k23-muted, #5e4e44);
  border-top: 1px dashed var(--k23-border, #d4c5b5);
  margin: 0;
}
@media (max-width: 420px) {
  .k23-faq-root {
    padding: 12px 10px;
  }
  .k23-faq-trigger {
    font-size: 12.5px;
    padding: 10px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-faq-root,
  .k23-faq-root *,
  .k23-faq-root *::before,
  .k23-faq-root *::after {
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
  title = '器物养护与柴窑问录',
  items = DEFAULT_FAQS,
  defaultOpenId,
  className = '',
}: AccordionFaqProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_FAQS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const firstId = safeItems[0]?.id ?? '';
  const initialId = defaultOpenId ?? firstId;

  const [topic, setTopic] = useState<string>('all');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() =>
    initialId ? { [initialId]: true } : {},
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    if (nextTopic !== 'all') {
      const nextMap: Record<string, boolean> = { ...openIds };
      safeItems.forEach((item) => {
        if (item.topic === nextTopic) nextMap[item.id] = true;
      });
      setOpenIds(nextMap);
    }
  };

  return (
    <div className={`k23-kiln-root k23-faq-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k23-faq-head">
        <span className="k23-faq-title">{title}</span>
        <div className="k23-faq-chips" role="group" aria-label="按主题筛选问答">
          {TOPICS.map((t) => (
            <button
              key={t.key}
              type="button"
              className="k23-faq-chip"
              aria-pressed={topic === t.key}
              onClick={() => handleTopic(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="k23-faq-list">
        {safeItems.map((item, idx) => {
          const isOpen = Boolean(openIds[item.id]);
          const isHidden = topic !== 'all' && item.topic !== topic;
          const btnId = `k23-faq-b-${uid}-${idx}`;
          const panelId = `k23-faq-p-${uid}-${idx}`;
          return (
            <div
              key={item.id}
              className="k23-faq-item"
              data-open={isOpen ? 'true' : 'false'}
              hidden={isHidden}
            >
              <button
                id={btnId}
                type="button"
                className="k23-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
              >
                <span className="k23-faq-qwrap">
                  <span className="k23-faq-tag">{item.tag}</span>
                  <span className="k23-faq-qtext">{item.question}</span>
                </span>
                <svg className="k23-faq-knot" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
                  <path d="M10 6v8M6 10h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
              <div id={panelId} className="k23-faq-panel" role="region" aria-labelledby={btnId}>
                <div className="k23-faq-inner">
                  <p className="k23-faq-ans">{item.answer}</p>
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
