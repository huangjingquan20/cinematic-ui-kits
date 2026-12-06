import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export type AcousticFaqCategory = 'tube' | 'cabinet';
type DossierFilter = 'all' | AcousticFaqCategory;

export interface AcousticSpecCell {
  label: string;
  value: string;
}

export interface AcousticFaqItem {
  id: string;
  channel: string;
  question: string;
  answer: string;
  tags: readonly string[];
  category?: AcousticFaqCategory;
  specs?: readonly AcousticSpecCell[];
}

export interface AccordionFaqProps {
  items?: readonly AcousticFaqItem[];
  initialOpenIndex?: number | null;
  className?: string;
}

const FILTER_OPTIONS: readonly { readonly key: DossierFilter; readonly label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'tube', label: '胆管电路' },
  { key: 'cabinet', label: '箱体唱放' },
];

const DEFAULT_ITEMS: readonly AcousticFaqItem[] = [
  {
    id: 'warmup',
    channel: 'CH-01',
    category: 'tube',
    question: '300B 真空管需要开机预热多久？',
    answer: '内置 45 秒高压延时软启动保护电路，开机 15 分钟后灯丝热平衡，中频厚度与空间密度进入最佳状态。',
    tags: ['45s 软启动', '寿命 8,000+ 小时'],
    specs: [
      { label: '软启动保护', value: '45s 高压延时' },
      { label: '配对管寿命', value: '8,000+ 小时' },
    ],
  },
  {
    id: 'walnut',
    channel: 'CH-02',
    category: 'cabinet',
    question: '实木黑胡桃箱体是否会受湿度开裂？',
    answer: '选用含水率控干至 9% 的北美黑胡桃板材，经三遍开放式木蜡油渗透封孔，南北方四季均稳固无变形。',
    tags: ['9% 含水率窑干', '天然木蜡油'],
    specs: [
      { label: '板材含水率', value: '9% 窑干控湿' },
      { label: '箱体涂装', value: '三遍木蜡油' },
    ],
  },
  {
    id: 'phono',
    channel: 'CH-03',
    category: 'cabinet',
    question: '如何为黑胶唱头匹配 MM / MC 阻抗？',
    answer: '背板设有实心黄铜拨档：MM 唱头直选 47kΩ，MC 动圈唱头支持 100Ω / 220Ω / 470Ω 三段无感切换。',
    tags: ['RIAA ±0.2dB', '独立升压牛'],
    specs: [
      { label: 'RIAA 曲线', value: '±0.2 dB 精度' },
      { label: 'MC 阻抗档', value: '100/220/470Ω' },
    ],
  },
  {
    id: 'audition',
    channel: 'CH-04',
    category: 'tube',
    question: '支持携自带黑胶预约试听室体验吗？',
    answer: '上海与苏州工坊开放每日三场 90 分钟一对一私人试听，提供超声波洗碟与现场房间声学摆位咨询。',
    tags: ['90 分钟私享', '上门调音服务'],
    specs: [
      { label: '私享试听', value: '90 分钟/场' },
      { label: '工坊服务', value: '洗碟与摆位' },
    ],
  },
];

function getInitialOpenIds(
  list: readonly AcousticFaqItem[],
  initialOpenIndex: number | null
): readonly string[] {
  if (initialOpenIndex === null || !Number.isFinite(initialOpenIndex)) return [];
  const idx = Math.trunc(initialOpenIndex);
  const target = list[idx];
  return target ? [target.id] : [];
}

const STYLES = `
.k22-dos-root,
.k22-dos-root *,
.k22-dos-root *::before,
.k22-dos-root *::after { box-sizing: border-box; }
.k22-dos-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(90deg, rgba(212, 168, 83, 0.028) 0, rgba(212, 168, 83, 0.028) 2px, transparent 2px, transparent 14px),
    linear-gradient(162deg, #2d2018 0%, #1d140f 62%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52);
  overflow: hidden;
  overflow: clip;
}
.k22-dos-deck {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
}
.k22-dos-masthead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k22-dos-brand { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.k22-dos-screw {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #f3d796, #a87b29);
  border: 1px solid rgba(25, 16, 8, 0.65);
  flex-shrink: 0;
}
.k22-dos-title {
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  white-space: nowrap;
}
.k22-dos-count {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  color: var(--k22-text-muted, #c2ab8f);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k22-dos-all {
  appearance: none;
  padding: 4px 9px;
  border-radius: 5px;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.44));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-accent-bright, #efd08d);
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
}
.k22-dos-all:hover { border-color: var(--k22-accent-bright, #efd08d); }
.k22-dos-all[aria-pressed="true"] {
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  border-color: #f5dfa6;
  color: #1b1109;
}
.k22-dos-filters { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.k22-dos-pill {
  appearance: none;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28));
  background: rgba(21, 14, 10, 0.84);
  color: var(--k22-text-muted, #c2ab8f);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 150ms ease, color 150ms ease, border-color 150ms ease;
}
.k22-dos-pill:hover { color: var(--k22-text, #f5ecdf); border-color: var(--k22-border, rgba(212, 168, 83, 0.45)); }
.k22-dos-pill[aria-checked="true"] {
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  border-color: #f5dfa6;
  color: #1b1109;
  font-weight: 700;
}
.k22-dos-all:focus-visible,
.k22-dos-pill:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-dos-stack { display: flex; flex-direction: column; gap: 7px; }
.k22-dos-sheet {
  border-radius: 8px;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.26));
  background: var(--k22-surface-deep, #150e0a);
  transition: border-color 160ms ease, background-color 160ms ease;
}
.k22-dos-sheet[data-open="true"] {
  border-color: var(--k22-border, rgba(212, 168, 83, 0.5));
  background: #231811;
}
.k22-dos-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k22-text, #f5ecdf);
  padding: 9px 10px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  font-weight: 700;
}
.k22-dos-btn:hover { color: var(--k22-accent-bright, #efd08d); }
.k22-dos-btn:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: -2px; }
.k22-dos-meta { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.k22-dos-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  border-radius: 4px;
  background: linear-gradient(180deg, rgba(212, 168, 83, 0.2), rgba(150, 108, 35, 0.12));
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36));
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  flex-shrink: 0;
}
.k22-dos-lamp {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(212, 168, 83, 0.4);
  transition: background-color 180ms ease, box-shadow 180ms ease;
}
.k22-dos-sheet[data-open="true"] .k22-dos-lamp {
  background: var(--k22-amber, #f59e0b);
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.72);
}
.k22-dos-q { min-width: 0; white-space: normal; line-height: 1.35; }
.k22-dos-dial {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  transform: rotate(-45deg);
  transition: transform 240ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k22-dos-sheet[data-open="true"] .k22-dos-dial { transform: rotate(45deg); }
.k22-dos-drawer {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k22-dos-sheet[data-open="true"] .k22-dos-drawer { grid-template-rows: 1fr; }
.k22-dos-clip { overflow: hidden; min-height: 0; }
.k22-dos-body { padding: 8px 11px 10px; border-top: 1px solid rgba(212, 168, 83, 0.18); }
.k22-dos-prose {
  margin: 0 0 8px;
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--k22-text-muted, #c2ab8f);
}
.k22-dos-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.k22-dos-tile {
  min-width: 0;
  padding: 5px 8px;
  border-radius: 5px;
  background: #17100c;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k22-dos-k {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  color: var(--k22-text-muted, #c2ab8f);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-dos-v {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-dos-empty {
  padding: 16px 12px;
  border-radius: 8px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px dashed var(--k22-border-soft, rgba(212, 168, 83, 0.26));
  text-align: center;
  font-size: 12px;
  color: var(--k22-text-muted, #c2ab8f);
}
@media (prefers-reduced-motion: reduce) {
  .k22-dos-root *,
  .k22-dos-root *::before,
  .k22-dos-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-dos-drawer, .k22-dos-dial { transition: none !important; }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  initialOpenIndex = 0,
  className = '',
}: AccordionFaqProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [filter, setFilter] = useState<DossierFilter>('all');
  const [openIds, setOpenIds] = useState<readonly string[]>(() =>
    getInitialOpenIds(items, initialOpenIndex)
  );
  const filterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visibleItems = items.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const openSet = new Set(openIds);
  const visibleOpenCount = visibleItems.filter((item) => openSet.has(item.id)).length;
  const allVisibleOpen = visibleItems.length > 0 && visibleOpenCount === visibleItems.length;

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((existing) => existing !== id) : [...prev, id]
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = visibleItems.map((item) => item.id);
    if (allVisibleOpen) {
      setOpenIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setOpenIds((prev) => {
        const next = new Set(prev);
        for (const id of visibleIds) next.add(id);
        return Array.from(next);
      });
    }
  };

  const handleFilterKeyDown = (evt: KeyboardEvent<HTMLDivElement>) => {
    const curIdx = FILTER_OPTIONS.findIndex((opt) => opt.key === filter);
    const safeIdx = curIdx >= 0 ? curIdx : 0;
    let nextIdx = safeIdx;
    if (evt.key === 'ArrowRight') nextIdx = (safeIdx + 1) % FILTER_OPTIONS.length;
    else if (evt.key === 'ArrowLeft')
      nextIdx = (safeIdx - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    else if (evt.key === 'Home') nextIdx = 0;
    else if (evt.key === 'End') nextIdx = FILTER_OPTIONS.length - 1;
    else return;

    evt.preventDefault();
    const target = FILTER_OPTIONS[nextIdx];
    if (!target) return;
    setFilter(target.key);
    filterRefs.current[nextIdx]?.focus({ preventScroll: true });
  };

  return (
    <div className={`k22-dos-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>

      <div className="k22-dos-deck">
        <div className="k22-dos-masthead">
          <div className="k22-dos-brand">
            <span className="k22-dos-screw" aria-hidden="true" />
            <span className="k22-dos-title">声学参数档案</span>
            <span className="k22-dos-count">
              已展开 {visibleOpenCount}/{visibleItems.length}
            </span>
          </div>
          <button
            type="button"
            className="k22-dos-all"
            aria-pressed={allVisibleOpen}
            disabled={visibleItems.length === 0}
            onClick={toggleAllVisible}
          >
            {allVisibleOpen ? '全部收起' : '全部展开'}
          </button>
        </div>

        <div
          className="k22-dos-filters"
          role="radiogroup"
          aria-label="声学分类筛选"
          onKeyDown={handleFilterKeyDown}
        >
          {FILTER_OPTIONS.map((opt, idx) => {
            const checked = filter === opt.key;
            return (
              <button
                key={opt.key}
                ref={(el) => {
                  filterRefs.current[idx] = el;
                }}
                type="button"
                className="k22-dos-pill"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setFilter(opt.key)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="k22-dos-stack">
        {visibleItems.length === 0 ? (
          <div className="k22-dos-empty">该分类暂无参数条目</div>
        ) : (
          visibleItems.map((item, idx) => {
            const isOpen = openSet.has(item.id);
            const btnId = `k22-dos-hdr-${uid}-${idx}`;
            const secId = `k22-dos-sec-${uid}-${idx}`;
            const cells: readonly AcousticSpecCell[] =
              item.specs && item.specs.length > 0
                ? item.specs
                : item.tags.map((tag, tagIdx) => ({
                    label: `SPEC 0${tagIdx + 1}`,
                    value: tag,
                  }));

            return (
              <article
                key={item.id}
                className="k22-dos-sheet"
                data-open={isOpen ? 'true' : 'false'}
              >
                <button
                  id={btnId}
                  type="button"
                  className="k22-dos-btn"
                  aria-expanded={isOpen}
                  aria-controls={secId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="k22-dos-meta">
                    <span className="k22-dos-badge">
                      <span className="k22-dos-lamp" aria-hidden="true" />
                      {item.channel}
                    </span>
                    <span className="k22-dos-q">{item.question}</span>
                  </span>
                  <span className="k22-dos-dial" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <circle
                        cx="12"
                        cy="12"
                        r="10.2"
                        stroke="#d4a853"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                        strokeDasharray="1.5 3.2"
                      />
                      <circle cx="12" cy="12" r="7.4" fill="#231811" stroke="#d4a853" strokeWidth="1.2" />
                      <line
                        x1="12"
                        y1="6.4"
                        x2="12"
                        y2="11"
                        stroke="#f59e0b"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>
                <div id={secId} className="k22-dos-drawer" role="region" aria-labelledby={btnId}>
                  <div className="k22-dos-clip">
                    <div className="k22-dos-body">
                      <p className="k22-dos-prose">{item.answer}</p>
                      {cells.length > 0 && (
                        <div className="k22-dos-grid">
                          {cells.map((cell) => (
                            <div key={`${item.id}-${cell.label}-${cell.value}`} className="k22-dos-tile">
                              <span className="k22-dos-k">{cell.label}</span>
                              <span className="k22-dos-v">{cell.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AccordionFaq;
