import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface SonarFaqItem {
  code: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: SonarFaqItem[];
  defaultOpenIndices?: number[];
  className?: string;
}

const DEFAULT_ITEMS: SonarFaqItem[] = [
  {
    code: 'SIG-01',
    question: '多波束相控阵如何抑制深海多径混响？',
    answer: '采用 64 阵元自适应零点波束成形算法，在 14.8 kHz 主频下实时剥离海沟岩壁二次反射，使有效回波信噪比提升 18.4 dB。',
  },
  {
    code: 'SIG-02',
    question: '7,000 米耐压钛合金舱的声窗损耗参数？',
    answer: '声窗采用低阻抗透声聚氨酯复合层，在 70 MPa 静水压下双程插入损耗低于 0.35 dB，保证全海深相位一致性。',
  },
  {
    code: 'SIG-03',
    question: '主动发射与被动监听模式切换延迟是多少？',
    answer: '固态发射机闸门可在 1.8 ms 内彻底关断功放并切入高灵敏水听前级，满足零辐射静默探测需求。',
  },
  {
    code: 'SIG-04',
    question: '遥测报文如何保证弱声道下的校验完整性？',
    answer: '每帧声学报文均附带 LDPC 前向纠错与 CRC-32 校验码，可在误码率 1e-2 的极端散射环境中自动无损恢复坐标数据。',
  },
];

const STYLES = `
.k03-acc-root,
.k03-acc-root *,
.k03-acc-root *::before,
.k03-acc-root *::after { box-sizing: border-box; }
.k03-acc-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(3, 13, 16, 0.85);
  border-bottom: 1px solid var(--k03-border, #13424c);
}
.k03-acc-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-acc-toggle-all {
  appearance: none;
  border: 1px solid rgba(16, 245, 160, 0.42);
  background: rgba(16, 245, 160, 0.09);
  color: var(--k03-accent, #10f5a0);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 2px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}
.k03-acc-toggle-all:hover { background: var(--k03-accent, #10f5a0); color: var(--k03-ink-on-accent, #041114); }
.k03-acc-list { display: flex; flex-direction: column; }
.k03-acc-item { border-bottom: 1px solid rgba(19, 66, 76, 0.82); }
.k03-acc-item:last-child { border-bottom: 0; }
.k03-acc-trigger {
  width: 100%;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k03-text, #e2fdf4);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  padding: 10px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k03-acc-trigger:hover { background: rgba(16, 245, 160, 0.06); }
.k03-acc-trigger[aria-expanded="true"] { background: rgba(16, 245, 160, 0.09); color: var(--k03-accent, #10f5a0); }
.k03-acc-trigger:focus-visible,
.k03-acc-toggle-all:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: -2px; }
.k03-acc-qwrap { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.k03-acc-code { font-family: var(--k03-mono, ui-monospace, monospace); font-size: 10px; color: var(--k03-accent-alt, #38e8ff); flex-shrink: 0; }
.k03-acc-q { line-height: 1.35; }
.k03-acc-chevron {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  color: var(--k03-muted, #7eb8b2);
  transition: transform 0.22s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)), color 0.16s ease;
}
.k03-acc-trigger[aria-expanded="true"] .k03-acc-chevron { transform: rotate(90deg); color: var(--k03-accent, #10f5a0); }
.k03-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.24s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k03-acc-item[data-open="1"] .k03-acc-panel { grid-template-rows: 1fr; }
.k03-acc-inner { overflow: hidden; min-height: 0; }
.k03-acc-body { padding: 0 12px 11px 48px; font-size: 11px; line-height: 1.55; color: var(--k03-muted, #7eb8b2); }
@media (max-width: 400px) { .k03-acc-body { padding: 0 12px 10px 12px; } }
@media (prefers-reduced-motion: reduce) {
  .k03-acc-root, .k03-acc-root *, .k03-acc-root *::before, .k03-acc-root *::after {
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
  defaultOpenIndices = [0],
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openSet, setOpenSet] = useState<number[]>(() =>
    Array.from(
      new Set(
        defaultOpenIndices.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length)
      )
    )
  );
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const validOpenSet = openSet.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length);
  const allOpen = safeItems.length > 0 && safeItems.every((_, i) => validOpenSet.includes(i));

  const toggleItem = (idx: number) => {
    setOpenSet((prev) => {
      const clean = prev.filter((i) => Number.isInteger(i) && i >= 0 && i < safeItems.length);
      return clean.includes(idx) ? clean.filter((i) => i !== idx) : [...clean, idx];
    });
  };

  const toggleAll = () => {
    setOpenSet(allOpen ? [] : safeItems.map((_, i) => i));
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowDown') next = (idx + 1) % safeItems.length;
    else if (e.key === 'ArrowUp') next = (idx - 1 + safeItems.length) % safeItems.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeItems.length - 1;
    if (next >= 0) {
      e.preventDefault();
      triggerRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-acc-root ${className}`.trim()} aria-label="声学协议档案手风琴">
        <div className="k03-acc-head">
          <span className="k03-acc-title">声学协议档案 · PROTOCOL DOSSIER</span>
          <button type="button" className="k03-acc-toggle-all" onClick={toggleAll}>
            {allOpen ? '全部收起' : '全部展开'}
          </button>
        </div>
        <div className="k03-acc-list">
          {safeItems.map((item, idx) => {
            const isOpen = validOpenSet.includes(idx);
            const btnId = `${uid}-b-${idx}`;
            const panelId = `${uid}-p-${idx}`;
            return (
              <div key={item.code} className="k03-acc-item" data-open={isOpen ? '1' : '0'}>
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  id={btnId}
                  type="button"
                  className="k03-acc-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(idx)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k03-acc-qwrap">
                    <span className="k03-acc-code">{item.code}</span>
                    <span className="k03-acc-q">{item.question}</span>
                  </span>
                  <svg className="k03-acc-chevron" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M6 3.5L11.5 8 6 12.5V3.5z" fill="currentColor" />
                  </svg>
                </button>
                <div id={panelId} className="k03-acc-panel" role="region" aria-labelledby={btnId}>
                  <div className="k03-acc-inner">
                    <div className="k03-acc-body">{item.answer}</div>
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
