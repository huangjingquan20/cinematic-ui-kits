import React, { useId, useRef, useState } from 'react';

export interface SwissTabMetric {
  label: string;
  value: string;
}

export interface SwissTabItem {
  id: string;
  num: string;
  label: string;
  code: string;
  title: string;
  summary: string;
  metrics: SwissTabMetric[];
}

export interface InteractiveTabsProps {
  className?: string;
  tabs?: SwissTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
}

const DEFAULT_TABS: SwissTabItem[] = [
  {
    id: 'grid',
    num: '01',
    label: '网格',
    code: 'GRID-01',
    title: '8mm 国际主义建筑网格',
    summary: '以固定模数统领栏宽、基线与留白比例，消除装饰冗余并建立高度可预测的阅读路径。',
    metrics: [
      { label: '基线模数', value: '8.0mm' },
      { label: '栅格栏数', value: '12 COL' },
      { label: '版心比例', value: '1:1.414' },
    ],
  },
  {
    id: 'optics',
    num: '02',
    label: '光学',
    code: 'OPT-02',
    title: '精密游标光学对焦系统',
    summary: '借鉴瑞士测绘仪器分划板设计，通过 1px 十字准星与坐标数字实现亚像素级视觉锚定。',
    metrics: [
      { label: '游标分度', value: '0.02mm' },
      { label: '明暗对比', value: '16.4:1' },
      { label: '折射误差', value: '<0.1%' },
    ],
  },
  {
    id: 'acoustics',
    num: '03',
    label: '声学',
    code: 'ACO-03',
    title: '高阻尼机械触控声学',
    summary: '效仿博朗工业面板的微行程按键曲线，以克制阻尼替代弹性回弹，传递精密仪器级手感。',
    metrics: [
      { label: '触发行程', value: '1.2mm' },
      { label: '阻尼曲线', value: '0.2/0.85' },
      { label: '响应时延', value: '140ms' },
    ],
  },
  {
    id: 'archive',
    num: '04',
    label: '档案',
    code: 'ARC-04',
    title: '博物馆级双版本组件归档',
    summary: '原生 HTML 与 React TypeScript 同源封装，零外部依赖且严格遵守命名空间物理隔离。',
    metrics: [
      { label: '命名空间', value: '.k07-*' },
      { label: '外部依赖', value: '0 PKG' },
      { label: '无障碍规范', value: 'WCAG AA' },
    ],
  },
];

const STYLES = `
.k07-tabs-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-tabs-stage, .k07-tabs-stage *, .k07-tabs-stage *::before, .k07-tabs-stage *::after { box-sizing: border-box; }
.k07-tabs-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: -2px; }
.k07-tabs-box { background: var(--k07-surface); border: 1px solid var(--k07-border); }
.k07-tabs-meta { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-bottom: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-tabs-counter { color: var(--k07-accent); font-weight: 700; }
.k07-tablist { position: relative; display: grid; border-bottom: 1px solid var(--k07-border); background: var(--k07-bg); }
.k07-tab { appearance: none; border: 0; border-right: 1px solid var(--k07-border); background: transparent; color: var(--k07-muted); padding: 10px 6px; font-family: var(--k07-font-sans); font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; transition: color 180ms var(--k07-ease), background-color 180ms var(--k07-ease); }
.k07-tab:last-of-type { border-right: 0; }
.k07-tab:hover { color: var(--k07-text); background: var(--k07-surface-alt); }
.k07-tab[aria-selected="true"] { color: var(--k07-text); background: var(--k07-surface); }
.k07-tab-num { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); }
.k07-tab[aria-selected="true"] .k07-tab-num { color: var(--k07-accent); font-weight: 700; }
.k07-tab-rail { position: absolute; left: 0; bottom: -1px; height: 2px; background: var(--k07-accent); pointer-events: none; transition: transform 220ms var(--k07-ease); }
.k07-tabpanel { padding: 14px; animation: k07-tab-enter 220ms var(--k07-ease); }
.k07-tabpanel[hidden] { display: none; }
@keyframes k07-tab-enter { from { opacity: 0; transform: translate3d(0, 5px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
.k07-panel-grid { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }
.k07-panel-num { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 30px; font-weight: 700; line-height: 1; color: var(--k07-text); border-right: 1px solid var(--k07-border); padding-right: 10px; display: flex; flex-direction: column; justify-content: space-between; }
.k07-panel-code { font-size: 9px; letter-spacing: 0.08em; color: var(--k07-accent); margin-top: 6px; }
.k07-panel-title { margin: 0 0 5px; font-size: 15px; font-weight: 700; color: var(--k07-text); }
.k07-panel-summary { margin: 0; font-size: 12px; color: var(--k07-muted); line-height: 1.55; }
.k07-panel-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--k07-border); border-left: 1px solid var(--k07-border); }
.k07-panel-metric { padding: 7px 9px; border-right: 1px solid var(--k07-border); border-bottom: 1px solid var(--k07-border); background: var(--k07-bg); }
.k07-panel-mk { display: block; font-size: 10px; color: var(--k07-muted); }
.k07-panel-mv { display: block; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; color: var(--k07-text); margin-top: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k07-tabs-stage, .k07-tabs-stage *, .k07-tabs-stage *::before, .k07-tabs-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function InteractiveTabs({
  className = '',
  tabs = DEFAULT_TABS,
  defaultTabId,
  onChange,
}: InteractiveTabsProps): React.ReactElement {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId();
  const initialIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === defaultTabId)
  );
  const [activeIdx, setActiveIdx] = useState<number>(initialIdx);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activate = (nextIdx: number, moveFocus: boolean) => {
    const total = safeTabs.length;
    const bounded = ((nextIdx % total) + total) % total;
    setActiveIdx(bounded);
    onChange?.(safeTabs[bounded].id);
    if (moveFocus) tabRefs.current[bounded]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activate(activeIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activate(activeIdx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activate(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={['k07-root', 'k07-tabs-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <div className="k07-tabs-box">
        <div className="k07-tabs-meta">
          <span>MODULAR ARCHIVE · SPECIFICATION</span>
          <span className="k07-tabs-counter">
            {String(activeIdx + 1).padStart(2, '0')} / {String(safeTabs.length).padStart(2, '0')}
          </span>
        </div>

        <div
          className="k07-tablist"
          role="tablist"
          aria-label="精密建筑规格分段"
          style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
        >
          {safeTabs.map((tab, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`${uid}-tab-${tab.id}`}
                type="button"
                role="tab"
                className="k07-tab"
                aria-selected={isSelected}
                aria-controls={`${uid}-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => activate(idx, false)}
                onKeyDown={handleKeyDown}
              >
                <span className="k07-tab-num">{tab.num}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
          <span
            className="k07-tab-rail"
            aria-hidden="true"
            style={{
              width: `${100 / safeTabs.length}%`,
              transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
            }}
          />
        </div>

        {safeTabs.map((tab, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <div
              key={tab.id}
              id={`${uid}-panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${tab.id}`}
              hidden={!isSelected}
              className="k07-tabpanel"
            >
              <div className="k07-panel-grid">
                <div className="k07-panel-num">
                  <span>{tab.num}</span>
                  <span className="k07-panel-code">{tab.code}</span>
                </div>
                <div>
                  <h3 className="k07-panel-title">{tab.title}</h3>
                  <p className="k07-panel-summary">{tab.summary}</p>
                </div>
              </div>
              <div className="k07-panel-metrics">
                {tab.metrics.map((metric) => (
                  <div key={metric.label} className="k07-panel-metric">
                    <span className="k07-panel-mk">{metric.label}</span>
                    <span className="k07-panel-mv">{metric.value}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InteractiveTabs;
