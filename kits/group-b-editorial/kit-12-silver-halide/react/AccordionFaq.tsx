import { useId, useState } from 'react';

export interface DarkroomFaqEntry {
  id: string;
  code: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  title?: string;
  rangeMeta?: string;
  entries?: DarkroomFaqEntry[];
  defaultOpenIndex?: number | null;
}

const DEFAULT_ENTRIES: DarkroomFaqEntry[] = [
  {
    id: 'baryta',
    code: 'F-01',
    question: '硫酸钡纤维纸基与普通 RC 涂塑相纸有何区别？',
    answer: '315g 硫酸钡（Baryta）纤维纸基不含塑料夹层，高光呈自然冷白光泽，暗部最大反射密度可达 2.28 D-max，满足博物馆百年恒温馆藏规范。',
  },
  {
    id: 'selenium',
    code: 'F-02',
    question: 'KRST 硒调色工序是否会改变黑白中性色调？',
    answer: '采用 1+19 低浓度短时硒调色仅把银离子转化为稳定的硒化银，在保持纯正冷灰阶的前提下显著加深 Zone I–II 极黑层次并防止氧化泛黄。',
  },
  {
    id: 'border',
    code: 'F-03',
    question: '为什么每张展览版都保留 12mm 手工黑色毛边？',
    answer: '黑色边缘源自暗房手动锉磨的金属片夹，证明画面未经二次裁切且为全画幅原始底片直接放大印相，也是收藏级原作的重要防伪印记。',
  },
  {
    id: 'glazing',
    code: 'F-04',
    question: '装裱选用何种玻璃与背板以防止紫外线损伤？',
    answer: '标配 4 层纯棉无酸卡纸与 99% UV 阻隔低反射博物馆玻璃，背部配可逆式日本宣纸胶带装裱，确保数十年后仍可无损拆框检查。',
  },
];

const STYLES = `
.k12-ledger-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-ledger-root *, .k12-ledger-root *::before, .k12-ledger-root *::after {
  box-sizing: border-box;
}
.k12-ledger-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  flex-wrap: wrap;
}
.k12-ledger-title {
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-ledger-meta { color: var(--k12-muted, #52524e); }
.k12-ledger-table {
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
}
.k12-ledger-row { border-bottom: 1px solid var(--k12-accent, #111111); }
.k12-ledger-row:last-child { border-bottom: none; }
.k12-ledger-btn {
  appearance: none;
  width: 100%;
  border: none;
  border-radius: 0;
  padding: 10px 12px;
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-text, #151514);
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.16s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    color 0.16s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-ledger-btn:hover { background-color: var(--k12-surface-recessed, #e7e7e2); }
.k12-ledger-row[data-open='true'] .k12-ledger-btn {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-ledger-btn:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: -2px;
}
.k12-ledger-row[data-open='true'] .k12-ledger-btn:focus-visible {
  outline-color: var(--k12-surface, #fbfbf9);
}
.k12-ledger-qgroup {
  display: inline-flex;
  align-items: baseline;
  gap: 9px;
  min-width: 0;
}
.k12-ledger-code {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  opacity: 0.72;
  flex-shrink: 0;
}
.k12-ledger-q {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}
.k12-ledger-sign {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.k12-ledger-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-ledger-row[data-open='true'] .k12-ledger-panel {
  grid-template-rows: 1fr;
}
.k12-ledger-clip {
  overflow: hidden;
  min-height: 0;
}
.k12-ledger-body {
  margin: 0;
  padding: 10px 12px 12px 46px;
  font-size: 12px;
  line-height: 1.62;
  color: var(--k12-muted, #52524e);
  background-color: var(--k12-surface, #fbfbf9);
  border-top: 1px solid var(--k12-border, #d0d0ca);
}
@media (max-width: 440px) {
  .k12-ledger-root { padding: 10px; }
  .k12-ledger-body { padding: 10px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-ledger-root *, .k12-ledger-root *::before, .k12-ledger-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampOpen(raw: number | null | undefined, len: number): number | null {
  if (raw === null || len <= 0) return null;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function AccordionFaq({
  title = 'DARKROOM SPEC LEDGER',
  rangeMeta = 'F-01 — F-04',
  entries,
  defaultOpenIndex = 0,
}: AccordionFaqProps = {}) {
  const safeEntries = entries && entries.length > 0 ? entries : DEFAULT_ENTRIES;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [openIdx, setOpenIdx] = useState<number | null>(() =>
    clampOpen(defaultOpenIndex, safeEntries.length),
  );

  return (
    <section className="k12-ledger-root" aria-label="暗房印相工艺规格问答">
      <style>{STYLES}</style>
      <div className="k12-ledger-head">
        <span className="k12-ledger-title">{title}</span>
        <span className="k12-ledger-meta">{rangeMeta}</span>
      </div>

      <div className="k12-ledger-table">
        {safeEntries.map((entry, idx) => {
          const isOpen = openIdx === idx;
          const qid = `k12-lq-${uid}-${idx}`;
          const aid = `k12-la-${uid}-${idx}`;
          return (
            <div className="k12-ledger-row" key={entry.id} data-open={String(isOpen)}>
              <button
                type="button"
                className="k12-ledger-btn"
                id={qid}
                aria-expanded={isOpen}
                aria-controls={aid}
                onClick={() => setOpenIdx((prev) => (prev === idx ? null : idx))}
              >
                <span className="k12-ledger-qgroup">
                  <span className="k12-ledger-code">{entry.code}</span>
                  <span className="k12-ledger-q">{entry.question}</span>
                </span>
                <span className="k12-ledger-sign" aria-hidden="true">
                  {isOpen ? '[−]' : '[+]'}
                </span>
              </button>
              <div className="k12-ledger-panel" id={aid} role="region" aria-labelledby={qid}>
                <div className="k12-ledger-clip">
                  <p className="k12-ledger-body">{entry.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AccordionFaq;
