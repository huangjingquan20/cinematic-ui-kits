import { useId, useState } from 'react';

export interface BlueprintFaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
  chips: readonly string[];
}

export interface AccordionFaqProps {
  items?: readonly BlueprintFaqItem[];
  initialOpenIndex?: number | null;
  className?: string;
}

const DEFAULT_ITEMS: readonly BlueprintFaqItem[] = [
  {
    id: 'f1',
    code: 'DIN-01',
    question: '未注尺寸公差遵循哪一执行等级？',
    answer: '全部蓝图默认执行 ISO 2768-mK 中精密级，关键轴承座与液压阀孔需按图面单独标注 IT6 公差带。',
    chips: ['线性 ±0.05 mm', '角度 ±0°15′'],
  },
  {
    id: 'f2',
    code: 'DIN-02',
    question: '热处理淬火后的形变如何补偿？',
    answer: '粗加工预留 0.25 mm 单边精磨余量，真空油淬并经 -120℃ 深冷回火后上五轴磨床终加工。',
    chips: ['余量 0.25 mm', 'HRC 58±1'],
  },
  {
    id: 'f3',
    code: 'DIN-03',
    question: '首件三坐标检测报告随货提供吗？',
    answer: '每批次均在 20℃ 恒温计量室由 ZEISS PRISMO 扫描出表，附实测偏差曲线与主任工程师签章。',
    chips: ['20℃ 恒温检定', 'PDF + CSV 原始数据'],
  },
  {
    id: 'f4',
    code: 'DIN-04',
    question: '支持哪些 CAD 原始工程文件格式？',
    answer: '原生解析 STEP AP214、IGES、Parasolid 与 DWG 工程图，交付后 14 天内按 NDA 自动脱敏销毁。',
    chips: ['STEP / X_T / DWG', 'NDA 加密隔离'],
  },
];

const STYLES = `
.k21-acc-root,
.k21-acc-root *,
.k21-acc-root *::before,
.k21-acc-root *::after {
  box-sizing: border-box;
}
.k21-acc-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px);
  background-size: 40px 40px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.42);
  overflow: hidden;
  overflow: clip;
}
.k21-acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32));
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
}
.k21-acc-title { color: var(--k21-accent, #67e8f9); font-weight: 700; letter-spacing: 0.06em; }
.k21-acc-sub { color: var(--k21-text-muted, #9bc3e4); }
.k21-acc-list { display: flex; flex-direction: column; gap: 6px; }
.k21-acc-item { border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28)); background: var(--k21-surface, #0e2d54); transition: border-color 160ms ease; }
.k21-acc-item.k21-acc-open { border-color: var(--k21-accent, #67e8f9); }
.k21-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k21-text, #eef8ff);
  padding: 10px 11px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
}
.k21-acc-item.k21-acc-open .k21-acc-trigger {
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(103, 232, 249, 0.14) 0,
    rgba(103, 232, 249, 0.14) 2px,
    rgba(7, 25, 48, 0.72) 2px,
    rgba(7, 25, 48, 0.72) 8px
  );
  border-bottom: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
}
.k21-acc-trigger:hover { background-color: rgba(103, 232, 249, 0.08); }
.k21-acc-trigger:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: -2px; }
.k21-acc-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k21-acc-code {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 5px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  color: var(--k21-accent, #67e8f9);
  background: var(--k21-surface-deep, #071930);
  flex-shrink: 0;
}
.k21-acc-q { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k21-acc-hinge {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.34));
  color: var(--k21-accent, #67e8f9);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease;
}
.k21-acc-item.k21-acc-open .k21-acc-hinge { transform: rotate(180deg); border-color: var(--k21-warn, #facc15); color: var(--k21-warn, #facc15); }
.k21-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1); }
.k21-acc-item.k21-acc-open .k21-acc-panel { grid-template-rows: 1fr; }
.k21-acc-inner { overflow: hidden; min-height: 0; }
.k21-acc-content { padding: 10px 12px 11px; font-size: 12px; line-height: 1.5; color: var(--k21-text-muted, #9bc3e4); background: var(--k21-surface-deep, #071930); }
.k21-acc-content p { margin: 0 0 8px; }
.k21-acc-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.k21-acc-chip { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; padding: 2px 6px; border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.32)); color: var(--k21-accent, #67e8f9); background: rgba(103, 232, 249, 0.08); }
@media (prefers-reduced-motion: reduce) {
  .k21-acc-root *,
  .k21-acc-root *::before,
  .k21-acc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k21-acc-panel,
  .k21-acc-hinge { transition: none !important; }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  initialOpenIndex = 0,
  className = '',
}: AccordionFaqProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeOpenIndex =
    initialOpenIndex !== null && Number.isFinite(initialOpenIndex) && items.length > 0
      ? (() => {
          const idx = Math.trunc(initialOpenIndex);
          return idx >= 0 && idx < items.length ? idx : null;
        })()
      : null;
  const [openIndex, setOpenIndex] = useState<number | null>(safeOpenIndex);

  return (
    <div className={`k21-acc-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-acc-head">
        <span className="k21-acc-title">DIN SPEC INDEX · 技术规范条款</span>
        <span className="k21-acc-sub">ISO 2768-mK</span>
      </div>

      <div className="k21-acc-list">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const btnId = `k21-acc-btn-${uid}-${idx}`;
          const panelId = `k21-acc-panel-${uid}-${idx}`;
          return (
            <div key={item.id} className={`k21-acc-item${isOpen ? ' k21-acc-open' : ''}`}>
              <button
                id={btnId}
                type="button"
                className="k21-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
              >
                <span className="k21-acc-left">
                  <span className="k21-acc-code">{item.code}</span>
                  <span className="k21-acc-q">{item.question}</span>
                </span>
                <span className="k21-acc-hinge" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <path d="M2 3.5L5.5 7.2L9 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  </svg>
                </span>
              </button>
              <div id={panelId} className="k21-acc-panel" role="region" aria-labelledby={btnId}>
                <div className="k21-acc-inner">
                  <div className="k21-acc-content">
                    <p>{item.answer}</p>
                    <div className="k21-acc-chips">
                      {item.chips.map((chip) => (
                        <span key={chip} className="k21-acc-chip">
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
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
