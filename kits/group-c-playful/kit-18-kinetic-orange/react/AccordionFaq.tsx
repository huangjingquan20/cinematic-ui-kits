import { useId, useState } from 'react';

export interface RunnerFaqItem {
  code: string;
  question: string;
  answer: string;
  highlight: string;
}

export interface AccordionFaqProps {
  title?: string;
  items?: RunnerFaqItem[];
  defaultOpenIndices?: number[];
  className?: string;
}

const DEFAULT_ITEMS: RunnerFaqItem[] = [
  {
    code: 'KM-01',
    question: '竞速楦型偏窄吗？宽脚跑者怎么选码？',
    answer: '前掌采用竞速贴合包裹楦型；正常脚型按平时运动鞋 EU 码选购即可，脚背偏高或宽脚跑者建议选大半码以预留全马后程肿胀空间。',
    highlight: '宽脚建议大半码',
  },
  {
    code: 'KM-02',
    question: '全掌碳板与氮气中底的有效衰减里程？',
    answer: '实验室 10 万次弯折测算显示，碳板刚性保持率在 600km 以上仍超过 93%，建议赛前磨合 20–30km 即可投入正式全马。',
    highlight: '碳板寿命 600km+',
  },
  {
    code: 'KM-03',
    question: '雨战湿滑柏油路和瓷砖路段会打滑吗？',
    answer: "前掌 2.2mm 浇注 CPU 齿纹搭配斜向破水导槽，在 4'00\"/km 湿地转弯实测摩擦系数达 0.84 μ，过补给区依旧稳定发力。",
    highlight: '雨战湿滑抓地 0.84 μ',
  },
  {
    code: 'KM-04',
    question: '赛后如何清洗保养氮气中底与单丝鞋面？',
    answer: '请使用冷水软毛刷轻洗并置阴凉通风处自然风干，切勿机洗、烘干或暴晒，以免高温影响超临界发泡微孔回弹结构。',
    highlight: '冷水手洗 · 阴凉风干',
  },
];

const STYLES = `
.k18-mile-root,
.k18-mile-root *,
.k18-mile-root *::before,
.k18-mile-root *::after {
  box-sizing: border-box;
}
.k18-mile-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-mile-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-mile-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k18-mile-title { font-size: 13px; font-weight: 800; }
.k18-mile-mode {
  appearance: none;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-volt-lime, #bef264);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.k18-mile-list { display: flex; flex-direction: column; gap: 7px; }
.k18-mile-item {
  border-radius: 9px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  overflow: hidden;
}
.k18-mile-item[data-k18-open="1"] { border-color: rgba(255, 85, 0, 0.65); }
.k18-mile-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  cursor: pointer;
}
.k18-mile-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
.k18-mile-bib {
  flex: 0 0 auto;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 900;
  transform: skewX(-10deg);
}
.k18-mile-bib span { display: inline-block; transform: skewX(10deg); }
.k18-mile-q { font-size: 12px; font-weight: 700; min-width: 0; }
.k18-mile-plus {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
  color: var(--k18-volt-lime, #bef264);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
  font-weight: 800;
  display: grid;
  place-items: center;
  transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-mile-trigger[aria-expanded="true"] .k18-mile-plus {
  transform: rotate(45deg);
  color: var(--k18-accent-bright, #ff7a33);
}
.k18-mile-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms ease;
}
.k18-mile-item[data-k18-open="1"] .k18-mile-panel { grid-template-rows: 1fr; }
.k18-mile-inner { overflow: hidden; min-height: 0; }
.k18-mile-body {
  padding: 8px 12px 11px;
  border-top: 1px dashed var(--k18-border, #303740);
  font-size: 12px;
  line-height: 1.55;
  color: var(--k18-muted, #9aa4b2);
}
.k18-mile-chip {
  display: inline-block;
  margin-top: 6px;
  padding: 2px 7px;
  border-radius: 4px;
  background: rgba(190, 242, 100, 0.14);
  border: 1px solid rgba(190, 242, 100, 0.4);
  color: var(--k18-volt-lime, #bef264);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
}
.k18-mile-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k18-mile-root,
  .k18-mile-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function AccordionFaq({
  title = '跑鞋尺码与养护规范 FAQ',
  items = DEFAULT_ITEMS,
  defaultOpenIndices = [0],
  className,
}: AccordionFaqProps) {
  const uid = useId();
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openIndices, setOpenIndices] = useState<number[]>(() =>
    Array.from(
      new Set(defaultOpenIndices.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length))
    )
  );

  const allOpen = safeItems.length > 0 && safeItems.every((_, idx) => openIndices.includes(idx));

  const toggleIdx = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const toggleAll = () => {
    setOpenIndices(allOpen ? [] : safeItems.map((_, idx) => idx));
  };

  return (
    <div className={className ? `k18-mile-root ${className}` : 'k18-mile-root'}>
      <style>{STYLES}</style>
      <div className="k18-mile-head">
        <span className="k18-mile-title">{title}</span>
        <button
          type="button"
          className="k18-mile-mode"
          aria-pressed={allOpen}
          onClick={toggleAll}
        >
          {allOpen ? '全部收起' : '全部展开'}
        </button>
      </div>

      <div className="k18-mile-list">
        {safeItems.map((item, idx) => {
          const isOpen = openIndices.includes(idx);
          const btnId = `${uid}-b-${idx}`;
          const panelId = `${uid}-p-${idx}`;
          return (
            <article
              key={item.code}
              className="k18-mile-item"
              data-k18-open={isOpen ? '1' : '0'}
            >
              <button
                id={btnId}
                type="button"
                className="k18-mile-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleIdx(idx)}
              >
                <span className="k18-mile-left">
                  <span className="k18-mile-bib">
                    <span>{item.code}</span>
                  </span>
                  <span className="k18-mile-q">{item.question}</span>
                </span>
                <span className="k18-mile-plus" aria-hidden="true">
                  +
                </span>
              </button>
              <div
                id={panelId}
                className="k18-mile-panel"
                role="region"
                aria-labelledby={btnId}
              >
                <div className="k18-mile-inner">
                  <div className="k18-mile-body">
                    {item.answer}
                    <div>
                      <span className="k18-mile-chip">{item.highlight}</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default AccordionFaq;
