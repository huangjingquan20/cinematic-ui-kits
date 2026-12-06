import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface TabChapter {
  id: string;
  label: string;
  title: string;
  seal: string;
  copy: string;
  stats: Array<{ label: string; value: string }>;
}

export interface InteractiveTabsProps {
  tabs?: TabChapter[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: TabChapter[] = [
  {
    id: 'paper',
    label: '宣纸',
    title: '泾县净皮 · 润墨五色',
    seal: '纸寿千年',
    copy: '青檀皮含量达六成以上，自然滩晒三年退火，吸墨缓而有骨，适合山水泼墨与大字行草。',
    stats: [
      { label: '陈放年限', value: '3 年' },
      { label: '酸碱平衡', value: 'pH 7.4' },
    ],
  },
  {
    id: 'ink',
    label: '徽墨',
    title: '古法松烟 · 十万杵',
    seal: '轻胶十万',
    copy: '采黄山古松烧烟，配天然牛皮轻胶与冰片反复锤炼，乌而不浮，干后呈现深沉哑光墨韵。',
    stats: [
      { label: '捣杵次数', value: '10 万次' },
      { label: '留香配伍', value: '冰片龙脑' },
    ],
  },
  {
    id: 'brush',
    label: '湖笔',
    title: '善琏兼毫 · 尖齐圆健',
    seal: '七十二道',
    copy: '以山羊细光锋包覆健韧紫毫，经水盆齐毫择锋，蓄墨充沛且提按弹力绵密不散锋。',
    stats: [
      { label: '选毫工序', value: '72 道' },
      { label: '出锋规格', value: '3.2 cm' },
    ],
  },
  {
    id: 'stone',
    label: '端砚',
    title: '老坑青花 · 发墨如油',
    seal: '端溪名石',
    copy: '石质温润细腻如婴肤，微粒锋芒隐于石理，研墨细滑不损毫锋，冬日储墨亦不易凝滞。',
    stats: [
      { label: '名贵石品', value: '蕉叶白' },
      { label: '采石坑口', value: '端溪老坑' },
    ],
  },
];

const STYLES = `
.k19-tabs-root,
.k19-tabs-root *,
.k19-tabs-root *::before,
.k19-tabs-root *::after {
  box-sizing: border-box;
}
.k19-tabs-root {
  position: relative;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-tabs-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-tabs-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k19-tabs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k19-tabs-heading {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k19-text, #1c1917);
}
.k19-tabs-sub {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-muted, #625950);
}
.k19-tabs-list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 4px;
  background: var(--k19-surface-deep, #efe7d8);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-md, 4px);
}
.k19-tabs-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  background: var(--k19-surface, #fbf8f2);
  border-radius: var(--k19-radius-sm, 2px);
  border-bottom: 2px solid var(--k19-accent, #b83227);
  box-shadow: 0 3px 10px -6px rgba(28, 25, 23, 0.35);
  transition: transform 300ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    width 300ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
  pointer-events: none;
}
.k19-tabs-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  padding: 8px 4px;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--k19-muted, #625950);
  cursor: pointer;
  border-radius: var(--k19-radius-sm, 2px);
  transition: color 200ms ease;
}
.k19-tabs-btn:hover,
.k19-tabs-btn[aria-selected="true"] {
  color: var(--k19-text, #1c1917);
}
.k19-tabs-panel {
  position: relative;
  padding: 14px 16px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-md, 4px);
  animation: k19-tab-rise 280ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
@keyframes k19-tab-rise {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.k19-tabs-panel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.k19-tabs-panel-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 15.5px;
  font-weight: 700;
  color: var(--k19-text, #1c1917);
  letter-spacing: 0.06em;
}
.k19-tabs-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 6px;
  border: 1px solid var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  border-radius: 2px;
  flex-shrink: 0;
}
.k19-tabs-panel-copy {
  margin: 0 0 12px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k19-muted, #625950);
}
.k19-tabs-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-tabs-stat {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 6px 8px;
  background: var(--k19-bg, #f6f1e7);
  border-radius: var(--k19-radius-sm, 2px);
  font-size: 11.5px;
}
.k19-tabs-stat-k {
  color: var(--k19-muted, #625950);
}
.k19-tabs-stat-v {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-weight: 700;
  color: var(--k19-text, #1c1917);
}
.k19-tabs-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-tabs-root *,
  .k19-tabs-root *::before,
  .k19-tabs-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultTabId,
  onChange,
  className = '',
}: InteractiveTabsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-tabs-${uid}`;
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? tabs[0]?.id ?? '');
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 4, width: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = tabs[activeIdx] ?? tabs[0];

  const syncIndicator = useCallback(() => {
    const el = tabRefs.current[activeIdx];
    if (!el) return;
    setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncIndicator);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && listRef.current) {
      ro = new ResizeObserver(syncIndicator);
      ro.observe(listRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [syncIndicator, tabs]);

  const selectTab = (id: string, focusIdx?: number) => {
    setActiveId(id);
    onChange?.(id);
    if (typeof focusIdx === 'number') {
      tabRefs.current[focusIdx]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (tabs.length === 0) return;
    let targetIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetIdx = (idx + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetIdx = (idx - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      targetIdx = tabs.length - 1;
    }
    if (targetIdx !== null) {
      const target = tabs[targetIdx];
      if (target) selectTab(target.id, targetIdx);
    }
  };

  return (
    <div className={`k19-tabs-root ${className}`.trim()} data-k19-tabs="">
      <style>{STYLES}</style>
      <svg className="k19-tabs-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-tabs-wrap">
        <div className="k19-tabs-head">
          <h3 className="k19-tabs-heading">文房四宝 · 择物要诀</h3>
          <span className="k19-tabs-sub">左右键可切换</span>
        </div>

        <div
          className="k19-tabs-list"
          role="tablist"
          aria-label="文房四宝分类"
          ref={listRef}
          style={{ gridTemplateColumns: `repeat(${Math.max(1, tabs.length)}, minmax(0, 1fr))` }}
        >
          <span
            className="k19-tabs-indicator"
            aria-hidden="true"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left}px, 0, 0)`,
            }}
          />
          {tabs.map((tab, idx) => {
            const isSelected = tab.id === activeTab?.id;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[idx] = node;
                }}
                type="button"
                role="tab"
                id={`k19-tab-${uid}-${tab.id}`}
                aria-controls={`k19-panel-${uid}-${tab.id}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className="k19-tabs-btn"
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab && (
          <div
            key={activeTab.id}
            role="tabpanel"
            id={`k19-panel-${uid}-${activeTab.id}`}
            aria-labelledby={`k19-tab-${uid}-${activeTab.id}`}
            tabIndex={0}
            className="k19-tabs-panel"
          >
            <div className="k19-tabs-panel-top">
              <h4 className="k19-tabs-panel-title">{activeTab.title}</h4>
              <span className="k19-tabs-seal">{activeTab.seal}</span>
            </div>
            <p className="k19-tabs-panel-copy">{activeTab.copy}</p>
            <div className="k19-tabs-meta">
              {activeTab.stats.map((stat) => (
                <div key={stat.label} className="k19-tabs-stat">
                  <span className="k19-tabs-stat-k">{stat.label}</span>
                  <span className="k19-tabs-stat-v">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InteractiveTabs;
