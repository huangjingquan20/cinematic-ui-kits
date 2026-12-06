import { useId, useState } from 'react';

export interface AccordionFaqItem {
  id: string;
  question: string;
  answer: string;
  tag?: string;
}

export interface AccordionFaqProps {
  className?: string;
  title?: string;
  items?: AccordionFaqItem[];
  defaultOpenIds?: string[];
  allowMultiple?: boolean;
}

const DEFAULT_ITEMS: AccordionFaqItem[] = [
  {
    id: 'q1',
    question: '液态毛玻璃表面如何兼顾高通透与抗指纹？',
    answer: '表层采用微米级蚀刻雾面与氟硅疏油镀膜复合工艺，既柔和扩散环境光斑，又可在指腹轻触后保持洁净通透。',
  },
  {
    id: 'q2',
    question: '空间头部追踪如何在多台设备间无感切换？',
    answer: '内置 A-Glass 协处理器自动同步多端空间坐标，在桌面电脑、平板与手机间切换播放源时，声场相位 0.8ms 内完成平滑重锁。',
  },
  {
    id: 'q3',
    question: '内置无损 DAC 解码支持哪些采样规格？',
    answer: '通过 USB-C 或 Prism 光学底座直连，最高原生支持 32-bit / 384kHz PCM 与 DSD256 母带无损直出。',
  },
  {
    id: 'q4',
    question: '是否支持 14 天无忧试听与原厂玻璃换新？',
    answer: '全系标配 14 天居家无忧试听与 1 年意外玻璃焕新保障，虹彩钛工作室版升级至 2 年双倍保障。',
  },
];

const STYLES = `
.k14-acc-stage,
.k14-acc-stage *,
.k14-acc-stage *::before,
.k14-acc-stage *::after {
  box-sizing: border-box;
}
.k14-acc-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 18px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k14-acc-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-acc-orb { position: absolute; border-radius: 999px; }
.k14-acc-orb-1 {
  width: 230px; height: 230px; top: -65px; left: -40px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.48) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-acc-orb-2 {
  width: 210px; height: 210px; bottom: -65px; right: -30px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.48) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-acc-eyebrow {
  position: relative; z-index: 2; font-size: 11.5px; font-weight: 700;
  letter-spacing: 0.04em; color: var(--k14-text-secondary, #515158); padding-left: 4px;
}
.k14-acc-list { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 9px; }
.k14-acc-item {
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.6);
  -webkit-backdrop-filter: var(--k14-blur-sm, blur(16px) saturate(180%));
  backdrop-filter: var(--k14-blur-sm, blur(16px) saturate(180%));
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 6px 18px -6px rgba(15, 42, 86, 0.1);
  overflow: hidden;
  transition: background-color 280ms ease, box-shadow 280ms ease, border-color 240ms ease;
}
.k14-acc-item[data-k14-open="true"] {
  background: rgba(255, 255, 255, 0.84);
  border-color: rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 1), 0 12px 28px -8px rgba(0, 113, 227, 0.16);
}
.k14-acc-trigger {
  width: 100%; padding: 12px 14px; border: 0; background: transparent;
  color: var(--k14-text, #1d1d1f); font-family: inherit; font-size: 13px; font-weight: 600;
  text-align: left; display: flex; align-items: center; gap: 9px; cursor: pointer;
}
.k14-acc-dot {
  width: 6px; height: 6px; border-radius: 999px; flex-shrink: 0;
  background: rgba(0, 113, 227, 0.25);
  transition: background-color 240ms ease, box-shadow 240ms ease, transform 260ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-acc-item[data-k14-open="true"] .k14-acc-dot {
  background: var(--k14-accent, #0071e3);
  box-shadow: 0 0 8px rgba(0, 113, 227, 0.6);
  transform: scale(1.15);
}
.k14-acc-q { flex: 1 1 auto; line-height: 1.35; }
.k14-acc-icon {
  width: 26px; height: 26px; flex-shrink: 0; border-radius: 999px;
  background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(255, 255, 255, 0.92);
  color: var(--k14-text-secondary, #515158);
  display: inline-flex; align-items: center; justify-content: center;
  transition: transform 340ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), background-color 240ms ease, color 240ms ease;
}
.k14-acc-item[data-k14-open="true"] .k14-acc-icon {
  transform: rotate(180deg);
  background: rgba(0, 113, 227, 0.14);
  color: var(--k14-accent, #0071e3);
}
.k14-acc-panel {
  display: grid; grid-template-rows: 0fr; visibility: hidden;
  transition: grid-template-rows 360ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), visibility 360ms;
}
.k14-acc-item[data-k14-open="true"] .k14-acc-panel { grid-template-rows: 1fr; visibility: visible; }
.k14-acc-body { overflow: hidden; }
.k14-acc-answer { margin: 0; padding: 0 14px 13px 29px; font-size: 12px; color: var(--k14-text-secondary, #515158); line-height: 1.56; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-acc-item { background: rgba(255, 255, 255, 0.92); }
}
.k14-acc-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-acc-stage *,
  .k14-acc-stage *::before,
  .k14-acc-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k14-acc-stage .k14-acc-panel,
  .k14-acc-stage .k14-acc-panel * {
    transition: none !important;
  }
}
`;

export function AccordionFaq({
  className = '',
  title = 'AURA GLASS · 常见问题与光学规格',
  items = DEFAULT_ITEMS,
  defaultOpenIds = ['q1'],
  allowMultiple = false,
}: AccordionFaqProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);
  const baseId = useId();

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <div className={`k14-stage k14-acc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-acc-mesh" aria-hidden="true">
        <span className="k14-acc-orb k14-acc-orb-1" />
        <span className="k14-acc-orb k14-acc-orb-2" />
      </div>

      <span className="k14-acc-eyebrow">{title}</span>

      <div className="k14-acc-list">
        {safeItems.map((item) => {
          const isOpen = openIds.includes(item.id);
          const btnId = `${baseId}-btn-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;
          return (
            <div key={item.id} className="k14-acc-item" data-k14-open={isOpen ? 'true' : 'false'}>
              <button
                id={btnId}
                type="button"
                className="k14-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                <span className="k14-acc-dot" aria-hidden="true" />
                <span className="k14-acc-q">{item.question}</span>
                <span className="k14-acc-icon" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              <div id={panelId} className="k14-acc-panel" role="region" aria-labelledby={btnId}>
                <div className="k14-acc-body">
                  <p className="k14-acc-answer">{item.answer}</p>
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
