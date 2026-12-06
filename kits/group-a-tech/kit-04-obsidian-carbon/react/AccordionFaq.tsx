import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CarbonFaqItem {
  num: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: CarbonFaqItem[];
  defaultMultiMode?: boolean;
  defaultOpenIndices?: number[];
  className?: string;
}

const DEFAULT_ITEMS: CarbonFaqItem[] = [
  {
    num: '01',
    question: '热压罐干碳与真空导入湿碳有何区别？',
    answer: '180°C 与 7 bar 压力下固化的预浸干碳孔隙率低于 0.4%，比湿碳轻 32% 且高温赛道工况绝不分层起泡。',
  },
  {
    num: '02',
    question: '钛合金紧固件推荐锁紧扭矩是多少？',
    answer: '标配 Gr5 钛合金 M8 螺栓建议分两段交叉紧固至 42 N·m，并涂抹随箱附带的中强度耐高温螺纹锁固剂。',
  },
  {
    num: '03',
    question: '哑光抗 UV 清漆是否耐受日常洗车与高温？',
    answer: '表面双层陶瓷基哑光清漆通过 3,000 小时紫外老化与 220°C 烘烤测试，耐中性高压水枪与柏油清洁剂。',
  },
  {
    num: '04',
    question: '原厂孔位直装需要切割或额外打孔吗？',
    answer: '全系基于五轴激光扫描逆向建模，完全沿用原车底盘预留锁点，无需切割饰板，30 分钟即可无损复原。',
  },
];

const STYLES = `
.k04-spc-root,
.k04-spc-root *,
.k04-spc-root *::before,
.k04-spc-root *::after { box-sizing: border-box; }
.k04-spc-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  background-color: var(--k04-bg, #0a0a0c);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.022) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.45) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-spc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k04-spc-title {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k04-spc-mode {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: var(--k04-surface, #16171b);
  color: var(--k04-muted, #a1a5b0);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
}
.k04-spc-mode[aria-pressed="true"] {
  background: var(--k04-accent, #f97316);
  border-color: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-spc-stack { display: flex; flex-direction: column; gap: 6px; }
.k04-spc-plate {
  position: relative;
  background: var(--k04-surface, #16171b);
  border: 1px solid var(--k04-border, #2c2f38);
  border-left: 3px solid #3c404d;
  transition: border-color 0.18s ease;
}
.k04-spc-plate[data-open="1"] { border-color: rgba(249, 115, 22, 0.52); border-left-color: var(--k04-accent, #f97316); }
.k04-spc-btn {
  width: 100%;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k04-text, #f4f4f6);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  text-align: left;
  padding: 9px 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k04-spc-btn:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: -2px; }
.k04-spc-mode:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-spc-mode[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-spc-qline { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.k04-spc-num { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; color: var(--k04-accent, #f97316); flex-shrink: 0; }
.k04-spc-bolt {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: var(--k04-muted, #a1a5b0);
  transition: transform 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)), color 0.16s ease;
}
.k04-spc-plate[data-open="1"] .k04-spc-bolt { transform: rotate(90deg); color: var(--k04-accent, #f97316); }
.k04-spc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.24s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)); }
.k04-spc-plate[data-open="1"] .k04-spc-panel { grid-template-rows: 1fr; }
.k04-spc-inner { overflow: hidden; min-height: 0; }
.k04-spc-body { padding: 0 10px 10px 30px; font-size: 11px; line-height: 1.55; color: var(--k04-muted, #a1a5b0); }
@media (max-width: 400px) { .k04-spc-body { padding: 0 10px 9px 10px; } }
@media (prefers-reduced-motion: reduce) {
  .k04-spc-root, .k04-spc-root *, .k04-spc-root *::before, .k04-spc-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultMultiMode = false,
  defaultOpenIndices = [0],
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [multi, setMulti] = useState<boolean>(defaultMultiMode);
  const [openIndices, setOpenIndices] = useState<number[]>(() => {
    const deduped = Array.from(
      new Set(
        defaultOpenIndices.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length)
      )
    );
    return defaultMultiMode ? deduped : deduped.slice(0, 1);
  });
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const validOpenIndices = openIndices.filter(
    (i) => Number.isInteger(i) && i >= 0 && i < safeItems.length
  );

  const togglePlate = (idx: number) => {
    setOpenIndices((prev) => {
      const clean = prev.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length);
      const isOpen = clean.includes(idx);
      if (isOpen) return clean.filter((i) => i !== idx);
      return multi ? [...clean, idx] : [idx];
    });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowDown') next = (idx + 1) % safeItems.length;
    else if (e.key === 'ArrowUp') next = (idx - 1 + safeItems.length) % safeItems.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeItems.length - 1;
    if (next >= 0) {
      e.preventDefault();
      btnRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section
        className={`k04-spc-root ${className}`.trim()}
        data-multi={multi ? '1' : '0'}
        aria-label="阶梯碳纤装甲手风琴"
      >
        <div className="k04-spc-head">
          <span className="k04-spc-title">工艺与装车规范 · TORQUE SPECS</span>
          <button
            type="button"
            className="k04-spc-mode"
            aria-pressed={multi}
            onClick={() => setMulti((m) => !m)}
          >
            {multi ? '多开模式' : '单开模式'}
          </button>
        </div>
        <div className="k04-spc-stack">
          {safeItems.map((item, idx) => {
            const isOpen = validOpenIndices.includes(idx);
            const btnId = `${uid}-b-${idx}`;
            const panelId = `${uid}-p-${idx}`;
            return (
              <div key={item.num} className="k04-spc-plate" data-open={isOpen ? '1' : '0'}>
                <button
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  id={btnId}
                  type="button"
                  className="k04-spc-btn"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => togglePlate(idx)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k04-spc-qline">
                    <span className="k04-spc-num">{item.num}</span>
                    <span>{item.question}</span>
                  </span>
                  <svg className="k04-spc-bolt" viewBox="0 0 16 16" aria-hidden="true">
                    <polygon points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    <line x1="5" y1="8" x2="11" y2="8" stroke="currentColor" strokeWidth="1.4" />
                    <line x1="8" y1="5" x2="8" y2="11" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </button>
                <div id={panelId} className="k04-spc-panel" role="region" aria-labelledby={btnId}>
                  <div className="k04-spc-inner">
                    <div className="k04-spc-body">{item.answer}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default AccordionFaq;
