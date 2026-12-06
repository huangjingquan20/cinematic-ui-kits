import { useId, useRef, useState, type KeyboardEvent } from 'react';

export interface FilmFaqItem {
  id: string;
  code: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: FilmFaqItem[];
  defaultOpenId?: string;
  allowMultiple?: boolean;
  title?: string;
  className?: string;
}

const DEFAULT_ITEMS: FilmFaqItem[] = [
  {
    id: 'ecn2-vs-c41',
    code: '01',
    question: 'ECN-2 电影原厂工艺与普通 C-41 冲印有何区别？',
    answer:
      'ECN-2 采用 41.1°C 专配碱液除碳与低反差 CD-3 显影液，能够完整保留 Vision3 电影卷的 14 档宽容度与柔和阴影层次，避免 C-41 跨冲带来的高反差偏色。',
  },
  {
    id: 'halation',
    code: '02',
    question: '什么是 35mm 电影卷的「钨丝红晕（Halation）」？',
    answer:
      '高强度点光源穿透片基反射回底层红色感光乳剂时，会在霓虹与街灯边缘形成迷人的琥珀与绯红光晕，是无碳层电影卷极具辨识度的光学签名。',
  },
  {
    id: 'scan-format',
    code: '03',
    question: '16-bit TIFF 哈苏精扫与标准暖调出片如何选择？',
    answer:
      '若需进入达芬奇做独立 DI 调色与大画幅输出，推荐 16-bit LOG TIFF；日常直出分享可选用本室标定 Kodak 2383 暖调电影预设成片。',
  },
  {
    id: 'archive',
    code: '04',
    question: '冲扫完成后的原底片如何恒温防潮保存与寄回？',
    answer:
      '底片按每条 6 格精裁后装入日本无酸档案保护袋，并附防弯瓦楞夹板与温湿度卡顺丰回寄，建议存放于 18°C / 40% RH 避光环境中。',
  },
];

const STYLES = `
.k20-acc-root,
.k20-acc-root *,
.k20-acc-root *::before,
.k20-acc-root *::after {
  box-sizing: border-box;
}
.k20-acc-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 14px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
}
.k20-acc-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k20-text, #f3e9dc); }
.k20-acc-ref {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k20-accent, #e89c4a);
  flex-shrink: 0;
}
.k20-acc-list {
  padding: 12px;
  background: var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k20-acc-row {
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  border-radius: var(--k20-radius-sm, 4px);
  transition: border-color 200ms ease;
  overflow: hidden;
}
.k20-acc-row[data-open="true"] { border-color: rgba(232, 156, 74, 0.45); }
.k20-acc-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  color: var(--k20-text, #f3e9dc);
  cursor: pointer;
}
.k20-acc-btn-main { display: inline-flex; align-items: baseline; gap: 8px; min-width: 0; }
.k20-acc-idx {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k20-accent, #e89c4a);
  flex-shrink: 0;
}
.k20-acc-q { font-size: 12.5px; font-weight: 600; color: var(--k20-text, #f3e9dc); }
.k20-acc-reel {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--k20-sepia, #8f7965);
  transition: transform 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1)), color 200ms ease;
}
.k20-acc-row[data-open="true"] .k20-acc-reel { transform: rotate(90deg); color: var(--k20-accent, #e89c4a); }
.k20-acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k20-acc-panel[data-open="true"] { grid-template-rows: 1fr; }
.k20-acc-inner { overflow: hidden; }
.k20-acc-copy {
  margin: 0;
  padding: 0 12px 11px 32px;
  font-size: 12px;
  line-height: 1.62;
  color: var(--k20-text-muted, #b5a28f);
  opacity: 0;
  transition: opacity 200ms ease;
}
.k20-acc-panel[data-open="true"] .k20-acc-copy { opacity: 1; }
.k20-acc-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-acc-root *,
  .k20-acc-root *::before,
  .k20-acc-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultOpenId,
  allowMultiple = false,
  title = 'JOB SPEC · 暗房冲扫与工艺问答',
  className = '',
}: AccordionFaqProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const initialId = defaultOpenId ?? items[0]?.id;
  const [openIds, setOpenIds] = useState<string[]>(initialId ? [initialId] : []);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const open = prev.includes(id);
      if (allowMultiple) {
        return open ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return open ? [] : [id];
    });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btnRefs.current[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      btnRefs.current[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      btnRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      btnRefs.current[items.length - 1]?.focus();
    }
  };

  return (
    <div className={`k20-acc-root ${className}`.trim()} data-k20-accordion="">
      <style>{STYLES}</style>
      <div className="k20-acc-head">
        <h3 className="k20-acc-title">{title}</h3>
        <span className="k20-acc-ref">REF #ECN2-2026</span>
      </div>

      <div className="k20-acc-list">
        {items.map((item, idx) => {
          const isOpen = openIds.includes(item.id);
          const btnId = `k20-acc-btn-${uid}-${item.id}`;
          const panelId = `k20-acc-panel-${uid}-${item.id}`;
          return (
            <div key={item.id} className="k20-acc-row" data-open={isOpen ? 'true' : 'false'}>
              <button
                ref={(node) => {
                  btnRefs.current[idx] = node;
                }}
                type="button"
                id={btnId}
                className="k20-acc-btn"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                <span className="k20-acc-btn-main">
                  <span className="k20-acc-idx">{item.code}</span>
                  <span className="k20-acc-q">{item.question}</span>
                </span>
                <svg className="k20-acc-reel" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="10" cy="10" r="8" />
                  <circle cx="10" cy="10" r="2" />
                  <circle cx="10" cy="5" r="1.2" fill="currentColor" />
                  <circle cx="14.3" cy="7.5" r="1.2" fill="currentColor" />
                  <circle cx="14.3" cy="12.5" r="1.2" fill="currentColor" />
                  <circle cx="10" cy="15" r="1.2" fill="currentColor" />
                  <circle cx="5.7" cy="12.5" r="1.2" fill="currentColor" />
                  <circle cx="5.7" cy="7.5" r="1.2" fill="currentColor" />
                </svg>
              </button>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className="k20-acc-panel"
                data-open={isOpen ? 'true' : 'false'}
              >
                <div className="k20-acc-inner">
                  <p className="k20-acc-copy">{item.answer}</p>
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
