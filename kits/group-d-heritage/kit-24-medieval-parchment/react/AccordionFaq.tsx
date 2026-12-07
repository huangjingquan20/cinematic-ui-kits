import { useId, useState } from 'react';

export interface CatechismEntry {
  readonly id: string;
  readonly roman: string;
  readonly question: string;
  readonly answer: string;
}

export interface AccordionFaqProps {
  readonly title?: string;
  readonly items?: readonly CatechismEntry[];
  readonly defaultOpenId?: string;
  readonly className?: string;
}

const DEFAULT_ENTRIES: readonly CatechismEntry[] = [
  {
    id: 'vellum-longevity',
    roman: 'Q.I',
    question: '小牛皮纸与普通棉纸在百年保存上有何差异？',
    answer: '小牛皮纸由致密胶原蛋白纤维构成且不含木质素酸性残留，在 45%–50% 恒湿环境下可保存逾千年不脆化。',
  },
  {
    id: 'lapis-pigment',
    roman: 'Q.II',
    question: '如何辨识天然青金石矿彩与近代合成群青？',
    answer: '中世纪巴达赫尚天然青金石颗粒呈不规则棱面，在 40 倍放大镜下伴生细微黄铁矿星点，色泽温润沉静。',
  },
  {
    id: 'wax-seal-craft',
    roman: 'Q.III',
    question: '馆藏复刻本的绯红火漆印章是否手工钤压？',
    answer: '每册均以松香蜂蜡配方熔蜡后由黄铜阴刻纹章手压成形，边缘自然溢出锯齿蜡唇，每枚形态皆独一无二。',
  },
];

const STYLES = `
.k24-catechism-root,
.k24-catechism-root *,
.k24-catechism-root *::before,
.k24-catechism-root *::after {
  box-sizing: border-box;
}
.k24-catechism-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-catechism-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
  margin-bottom: 11px;
}
.k24-catechism-title {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-catechism-all {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k24-gold-ink, #75520e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-gold-ink, #75520e);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 3px;
  cursor: pointer;
}
.k24-catechism-all:hover {
  background-color: var(--k24-gold-ink, #75520e);
  color: #ffffff;
}
.k24-catechism-all:focus-visible,
.k24-catechism-btn:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-catechism-list {
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
  background-color: var(--k24-surface, #f8f0dc);
  overflow: hidden;
}
.k24-catechism-row + .k24-catechism-row {
  border-top: 1px solid var(--k24-border, #ccb98e);
}
.k24-catechism-btn {
  width: 100%;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k24-text, #231a12);
  padding: 11px 12px;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}
.k24-catechism-row[data-open="true"] .k24-catechism-btn {
  color: var(--k24-accent, #8f251b);
}
.k24-catechism-q {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}
.k24-catechism-num {
  flex-shrink: 0;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
}
.k24-catechism-star {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: var(--k24-gold-ink, #75520e);
  transition: transform 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-catechism-row[data-open="true"] .k24-catechism-star {
  transform: rotate(90deg);
  color: var(--k24-accent, #8f251b);
}
.k24-catechism-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-catechism-row[data-open="true"] .k24-catechism-panel {
  grid-template-rows: 1fr;
}
.k24-catechism-inner {
  overflow: hidden;
  min-height: 0;
}
.k24-catechism-ans {
  margin: 0;
  padding: 0 12px 12px 38px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--k24-muted, #574636);
}
@media (max-width: 420px) {
  .k24-catechism-root {
    padding: 12px 10px;
  }
  .k24-catechism-btn {
    font-size: 12.5px;
    padding: 10px;
  }
  .k24-catechism-ans {
    padding: 0 10px 10px 28px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-catechism-root,
  .k24-catechism-root *,
  .k24-catechism-root *::before,
  .k24-catechism-root *::after {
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
  title = '典藏手稿 · 考据问答录',
  items = DEFAULT_ENTRIES,
  defaultOpenId,
  className = '',
}: AccordionFaqProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_ENTRIES;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const firstId = safeItems[0]?.id ?? '';
  const initialId = defaultOpenId ?? firstId;

  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    initialId ? { [initialId]: true } : {},
  );

  const allOpen = safeItems.every((item) => Boolean(openMap[item.id]));

  const toggleAll = () => {
    const nextState = !allOpen;
    const nextMap: Record<string, boolean> = {};
    safeItems.forEach((item) => {
      nextMap[item.id] = nextState;
    });
    setOpenMap(nextMap);
  };

  return (
    <div className={`k24-codex-root k24-catechism-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k24-catechism-head">
        <span className="k24-catechism-title">{title}</span>
        <button type="button" className="k24-catechism-all" onClick={toggleAll}>
          {allOpen ? '收拢全卷' : '展开全卷'}
        </button>
      </div>

      <div className="k24-catechism-list">
        {safeItems.map((item, idx) => {
          const isOpen = Boolean(openMap[item.id]);
          const btnId = `k24-cat-b-${uid}-${idx}`;
          const panelId = `k24-cat-p-${uid}-${idx}`;
          return (
            <div key={item.id} className="k24-catechism-row" data-open={isOpen ? 'true' : 'false'}>
              <button
                id={btnId}
                type="button"
                className="k24-catechism-btn"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenMap((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
              >
                <span className="k24-catechism-q">
                  <span className="k24-catechism-num">{item.roman}</span>
                  <span>{item.question}</span>
                </span>
                <svg className="k24-catechism-star" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 2l1.6 4.4L14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6L8 2Z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div id={panelId} className="k24-catechism-panel" role="region" aria-labelledby={btnId}>
                <div className="k24-catechism-inner">
                  <p className="k24-catechism-ans">{item.answer}</p>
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
