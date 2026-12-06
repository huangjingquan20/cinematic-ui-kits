import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface PrismFaqEntry {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  items?: readonly PrismFaqEntry[];
  defaultOpenIds?: readonly string[];
  className?: string;
}

const DEFAULT_ITEMS: readonly PrismFaqEntry[] = [
  {
    id: 'ghosting',
    tag: 'λ 532nm',
    question: '全息衍射波导如何消除杂散彩虹鬼影？',
    answer: '采用双层倾斜光栅耦合结构与低反射纳米镀膜，将非一级衍射杂散光抑制至 0.4% 以下，暗场环境下画面边缘依旧纯净通透。'
  },
  {
    id: 'thermal',
    tag: 'nD 1.85',
    question: '高折射率基底在温差环境下的稳定性如何？',
    answer: '基底热膨胀系数控制在 6.2×10⁻⁶/K，并内置压电微动补偿闭环，在 -10°C 至 55°C 区间维持亚波长焦面锁定。'
  },
  {
    id: 'sdk',
    tag: 'MTF 96%',
    question: '支持外接科研级干涉仪与 Python SDK 吗？',
    answer: '旗舰 PRO 与双目 LAB 均配备高速光纤同步触发口，支持实时读取波前相位矩阵并导入主流光学仿真链路。'
  },
  {
    id: 'seal',
    tag: 'IP67',
    question: '光学腔体防尘密封与清洁养护周期是多久？',
    answer: '全氮气正压密封光腔达到 IP67 等级，表面疏油镀膜仅需每 6 个月以附赠无尘光学拭镜纸轻拭即可。'
  }
];

const STYLES = `
.k05-faq-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(165deg, rgba(192, 132, 252, 0.1), var(--k05-bg, #0b0918) 72%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 20px 42px -18px rgba(4, 2, 14, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k05-faq-root, .k05-faq-root *, .k05-faq-root *::before, .k05-faq-root *::after { box-sizing: border-box; }
.k05-faq-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
.k05-faq-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-faq-bulk {
  appearance: none;
  border: 1px solid rgba(192, 132, 252, 0.42);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-accent-alt, #38f2e6);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}
.k05-faq-bulk:hover { border-color: var(--k05-accent-alt, #38f2e6); background: #271f4d; }
.k05-faq-list { display: flex; flex-direction: column; gap: 8px; }
.k05-faq-item {
  position: relative;
  border-radius: 13px;
  background: var(--k05-surface-2, #1d173a);
  border: 1px solid var(--k05-border, #2c2452);
  overflow: hidden;
  transition: border-color 220ms ease;
}
.k05-faq-item::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6), var(--k05-prism-gold, #f6cf57), var(--k05-prism-rose, #f26bb8));
  opacity: 0;
  transition: opacity 220ms ease;
}
.k05-faq-item[data-open="1"] { border-color: rgba(192, 132, 252, 0.55); }
.k05-faq-item[data-open="1"]::before { opacity: 1; }
.k05-faq-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  padding: 11px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: left;
}
.k05-faq-meta { display: inline-flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }
.k05-faq-tag {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid rgba(56, 242, 230, 0.36);
  color: var(--k05-accent-alt, #38f2e6);
  flex-shrink: 0;
}
.k05-faq-q { font-size: 12.5px; font-weight: 600; color: var(--k05-text, #f3eeff); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k05-faq-icon { width: 16px; height: 16px; flex-shrink: 0; transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1); }
.k05-faq-item[data-open="1"] .k05-faq-icon { transform: rotate(180deg); }
.k05-faq-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1); }
.k05-faq-item[data-open="1"] .k05-faq-body { grid-template-rows: 1fr; }
.k05-faq-inner { overflow: hidden; min-height: 0; }
.k05-faq-copy { margin: 0; padding: 0 12px 12px; font-size: 12px; line-height: 1.55; color: var(--k05-muted, #b4a9d6); }
.k05-faq-trigger:focus-visible, .k05-faq-bulk:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) {
  .k05-faq-root, .k05-faq-root *, .k05-faq-root *::before, .k05-faq-root *::after {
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
  title = 'LYRA-H5 光学规格释疑',
  items = DEFAULT_ITEMS,
  defaultOpenIds = ['ghosting'],
  className = ''
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [openSet, setOpenSet] = useState<ReadonlySet<string>>(() => new Set(defaultOpenIds));
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const allExpanded = safeItems.every((it) => openSet.has(it.id));

  const toggleId = (id: string) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenSet(new Set());
    } else {
      setOpenSet(new Set(safeItems.map((it) => it.id)));
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btnRefs.current[(idx + 1) % safeItems.length]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      btnRefs.current[(idx + safeItems.length - 1) % safeItems.length]?.focus({ preventScroll: true });
    } else if (e.key === 'Home') {
      e.preventDefault();
      btnRefs.current[0]?.focus({ preventScroll: true });
    } else if (e.key === 'End') {
      e.preventDefault();
      btnRefs.current[safeItems.length - 1]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-faq-root${className ? ` ${className}` : ''}`} aria-label="棱镜光学参数手风琴">
        <div className="k05-faq-head">
          <h3 className="k05-faq-title">{title}</h3>
          <button type="button" className="k05-faq-bulk" onClick={toggleAll}>
            {allExpanded ? '全部收起' : '全部展开'}
          </button>
        </div>

        <div className="k05-faq-list">
          {safeItems.map((item, idx) => {
            const isOpen = openSet.has(item.id);
            const btnId = `k05-faq-${uid}-b-${idx}`;
            const panelId = `k05-faq-${uid}-p-${idx}`;
            return (
              <div key={item.id} className="k05-faq-item" data-open={isOpen ? '1' : '0'}>
                <button
                  id={btnId}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k05-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleId(item.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                >
                  <span className="k05-faq-meta">
                    <span className="k05-faq-tag">{item.tag}</span>
                    <span className="k05-faq-q">{item.question}</span>
                  </span>
                  <svg className="k05-faq-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <polygon points="8,2 14,8 8,14 2,8" stroke="#c084fc" strokeWidth="1.3" fill="rgba(192,132,252,0.16)" />
                    <path d="M5.5 7.2L8 9.8L10.5 7.2" stroke="#38f2e6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div id={panelId} className="k05-faq-body" role="region" aria-labelledby={btnId}>
                  <div className="k05-faq-inner">
                    <p className="k05-faq-copy">{item.answer}</p>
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
