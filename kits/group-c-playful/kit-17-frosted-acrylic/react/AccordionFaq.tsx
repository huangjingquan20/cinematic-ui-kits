import { useId, useState } from 'react';

export interface AcrylicDossierItem {
  code: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  items?: AcrylicDossierItem[];
  defaultOpenIndices?: number[];
  className?: string;
}

const DEFAULT_ITEMS: AcrylicDossierItem[] = [
  {
    code: 'S-01',
    question: '长期室内光照下会泛黄或雾面发灰吗？',
    answer: '采用全新浇铸级光学 PMMA 原料并加入 UV-400 稳定剂，室内常亮 10 年黄变指数 ΔYI < 1.2，保持清透冰雾质感。',
  },
  {
    code: 'S-02',
    question: '微珠磨砂表面如何清洁防指纹？',
    answer: 'Ra 0.8μm 细密雾蚀面天然抗油污，日常仅需超细纤维布配合清水轻拭；严禁使用高浓度酒精或丙酮溶剂擦拭倒角边。',
  },
  {
    code: 'S-03',
    question: 'CNC 浮雕铣槽公差与定制打样周期？',
    answer: '五轴 CNC 定位孔与卡槽公差严格控制在 ±0.05mm，支持 DXF/STEP 图纸上传，工坊标准打样 72 小时内完成质检发出。',
  },
  {
    code: 'S-04',
    question: '激光微雕铭文支持哪些位置与深度？',
    answer: '支持背板内雕与 45° 斜棱侧刻两种工艺，默认雕刻深度 0.35mm，配合侧入光可清晰呈现靛蓝或冰白铭文轮廓。',
  },
];

const STYLES = `
.k17-dossier-root,
.k17-dossier-root *,
.k17-dossier-root *::before,
.k17-dossier-root *::after {
  box-sizing: border-box;
}
.k17-dossier-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-dossier-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-dossier-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k17-dossier-title { font-size: 13px; font-weight: 700; }
.k17-dossier-mode {
  appearance: none;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-accent-deep, #3730a3);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-dossier-list { display: flex; flex-direction: column; gap: 7px; }
.k17-dossier-item {
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  overflow: hidden;
}
.k17-dossier-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k17-text, #182234);
  font-family: inherit;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  cursor: pointer;
}
.k17-dossier-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k17-dossier-code {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-accent, #4f46e5);
  background: rgba(79, 70, 229, 0.09);
  border: 1px solid rgba(79, 70, 229, 0.24);
  padding: 2px 6px;
  border-radius: 5px;
}
.k17-dossier-q { font-size: 12px; font-weight: 700; min-width: 0; }
.k17-dossier-chev {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  color: var(--k17-accent-deep, #3730a3);
  transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-dossier-trigger[aria-expanded="true"] .k17-dossier-chev { transform: rotate(180deg); }
.k17-dossier-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-dossier-item[data-k17-open="1"] .k17-dossier-panel { grid-template-rows: 1fr; }
.k17-dossier-inner { overflow: hidden; min-height: 0; }
.k17-dossier-body {
  padding: 8px 12px 11px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k17-muted, #4b5a73);
  border-top: 1px dashed var(--k17-edge, #c9d6e5);
}
.k17-dossier-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k17-dossier-root,
  .k17-dossier-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function AccordionFaq({
  title = '亚克力工艺与维护档案',
  items = DEFAULT_ITEMS,
  defaultOpenIndices = [0],
  className,
}: AccordionFaqProps) {
  const uid = useId();
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openSet, setOpenSet] = useState<number[]>(() =>
    Array.from(
      new Set(defaultOpenIndices.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length))
    )
  );

  const allOpen = safeItems.length > 0 && safeItems.every((_, idx) => openSet.includes(idx));

  const toggleIndex = (idx: number) => {
    setOpenSet((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const toggleAll = () => {
    setOpenSet(allOpen ? [] : safeItems.map((_, idx) => idx));
  };

  return (
    <div className={className ? `k17-dossier-root ${className}` : 'k17-dossier-root'}>
      <style>{STYLES}</style>
      <div className="k17-dossier-head">
        <span className="k17-dossier-title">{title}</span>
        <button
          type="button"
          className="k17-dossier-mode"
          aria-pressed={allOpen}
          onClick={toggleAll}
        >
          {allOpen ? '全部折叠' : '全部展开'}
        </button>
      </div>

      <div className="k17-dossier-list">
        {safeItems.map((item, idx) => {
          const isOpen = openSet.includes(idx);
          const btnId = `${uid}-b-${idx}`;
          const panelId = `${uid}-p-${idx}`;
          return (
            <article
              key={item.code}
              className="k17-dossier-item"
              data-k17-open={isOpen ? '1' : '0'}
            >
              <button
                id={btnId}
                type="button"
                className="k17-dossier-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleIndex(idx)}
              >
                <span className="k17-dossier-left">
                  <span className="k17-dossier-code">{item.code}</span>
                  <span className="k17-dossier-q">{item.question}</span>
                </span>
                <span className="k17-dossier-chev" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2.5 4.5 6 8l3.5-3.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              <div
                id={panelId}
                className="k17-dossier-panel"
                role="region"
                aria-labelledby={btnId}
              >
                <div className="k17-dossier-inner">
                  <div className="k17-dossier-body">{item.answer}</div>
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
