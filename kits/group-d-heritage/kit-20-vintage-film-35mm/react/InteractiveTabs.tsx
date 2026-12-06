import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface FilmTabItem {
  id: string;
  code: string;
  label: string;
  title: string;
  bars: number[];
  specs: Array<{ label: string; value: string }>;
}

export interface InteractiveTabsProps {
  tabs?: FilmTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: FilmTabItem[] = [
  {
    id: 'ecn2',
    code: '01 · ECN-2',
    label: '药水工艺',
    title: '原厂 ECN-2 除碳显影流程',
    bars: [6, 10, 15, 12, 9],
    specs: [
      { label: '药浴恒温', value: '41.1°C ±0.1' },
      { label: '除碳工艺', value: 'REMJET OFF' },
      { label: '动态宽容度', value: '14 STOPS' },
      { label: '标准显影', value: '3m 00s' },
    ],
  },
  {
    id: 'scan',
    code: '02 · 6K',
    label: '光学扫描',
    title: '哈苏 Flextight 虚拟滚筒精扫',
    bars: [8, 13, 16, 15, 11],
    specs: [
      { label: '输出位深', value: '16-bit TIFF' },
      { label: '光学分辨率', value: '6048×4032' },
      { label: '色彩映射', value: 'KODAK 2383' },
      { label: '扫描镜头', value: 'HASSELBLAD' },
    ],
  },
  {
    id: 'print',
    code: '03 · ARCHIVE',
    label: '银盐印相',
    title: '暗房放大机手工银盐放相',
    bars: [5, 9, 12, 16, 14],
    specs: [
      { label: '博物馆相纸', value: '巴莱塔银盐' },
      { label: '手工倍率', value: '8×10 IN' },
      { label: '防酸保存', value: '100+ YEARS' },
      { label: '印相签章', value: 'LAB NUMBERED' },
    ],
  },
];

const STYLES = `
.k20-tabs-root,
.k20-tabs-root *,
.k20-tabs-root *::before,
.k20-tabs-root *::after {
  box-sizing: border-box;
}
.k20-tabs-root {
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
.k20-tabs-ruler {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 14px;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image: repeating-linear-gradient(90deg, rgba(143, 121, 101, 0.28) 0 1px, transparent 1px 10px);
  background-size: 100% 5px;
  background-position: bottom;
  background-repeat: no-repeat;
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.18));
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--k20-sepia, #8f7965);
}
.k20-tabs-body {
  padding: 14px;
  background: var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k20-tab-rail {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 4px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.22));
  border-radius: var(--k20-radius-sm, 4px);
}
.k20-tab-gate {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  background: linear-gradient(180deg, rgba(232, 156, 74, 0.24), rgba(201, 64, 48, 0.12));
  border: 1px solid var(--k20-accent, #e89c4a);
  border-radius: 3px;
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.22);
  transition: transform 260ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    width 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
  pointer-events: none;
}
.k20-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  padding: 8px 4px;
  color: var(--k20-text-muted, #b5a28f);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border-radius: 3px;
  transition: color 180ms ease;
}
.k20-tab-btn:hover,
.k20-tab-btn[aria-selected="true"] {
  color: var(--k20-text, #f3e9dc);
}
.k20-tab-code {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  color: var(--k20-accent, #e89c4a);
  letter-spacing: 0.08em;
}
.k20-tab-panel {
  padding: 13px 14px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.12));
  border-radius: var(--k20-radius-sm, 4px);
  animation: k20-panel-develop 240ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
}
@keyframes k20-panel-develop {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.k20-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k20-panel-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--k20-text, #f3e9dc);
}
.k20-density-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 16px;
}
.k20-density-bar {
  width: 4px;
  border-radius: 1px;
  background: var(--k20-accent, #e89c4a);
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.35);
}
.k20-tele-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.k20-tele-cell {
  padding: 7px 9px;
  background: var(--k20-surface, #211c18);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.08));
  border-radius: 3px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k20-tele-k { font-size: 10.5px; color: var(--k20-text-muted, #b5a28f); }
.k20-tele-v {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 12px;
  font-weight: 700;
  color: var(--k20-text, #f3e9dc);
  font-variant-numeric: tabular-nums;
}
.k20-tabs-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-tabs-root *,
  .k20-tabs-root *::before,
  .k20-tabs-root *::after {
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
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? tabs[0]?.id ?? '');
  const [gate, setGate] = useState<{ left: number; width: number }>({ left: 4, width: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = tabs[activeIdx] ?? tabs[0];

  const syncGate = useCallback(() => {
    const el = btnRefs.current[activeIdx];
    if (!el) return;
    setGate({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncGate);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && listRef.current) {
      ro = new ResizeObserver(syncGate);
      ro.observe(listRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [syncGate, tabs]);

  const selectTab = (id: string, focusIdx?: number) => {
    setActiveId(id);
    onChange?.(id);
    if (typeof focusIdx === 'number') btnRefs.current[focusIdx]?.focus();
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
    <div className={`k20-tabs-root ${className}`.trim()} data-k20-tabs="">
      <style>{STYLES}</style>
      <div className="k20-tabs-ruler" aria-hidden="true">
        <span>24mm</span>
        <span>35mm</span>
        <span>50mm</span>
        <span>85mm</span>
        <span>RANGEFINDER GATE</span>
      </div>

      <div className="k20-tabs-body">
        <div
          className="k20-tab-rail"
          role="tablist"
          aria-label="暗房冲洗与扫描工艺"
          ref={listRef}
          style={{ gridTemplateColumns: `repeat(${Math.max(1, tabs.length)}, minmax(0, 1fr))` }}
        >
          <span
            className="k20-tab-gate"
            aria-hidden="true"
            style={{
              width: `${gate.width}px`,
              transform: `translate3d(${gate.left}px, 0, 0)`,
            }}
          />
          {tabs.map((tab, idx) => {
            const selected = tab.id === activeTab?.id;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  btnRefs.current[idx] = node;
                }}
                type="button"
                role="tab"
                id={`k20-tab-${uid}-${tab.id}`}
                aria-controls={`k20-panel-${uid}-${tab.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className="k20-tab-btn"
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                <span className="k20-tab-code">{tab.code}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab && (
          <div
            key={activeTab.id}
            role="tabpanel"
            id={`k20-panel-${uid}-${activeTab.id}`}
            aria-labelledby={`k20-tab-${uid}-${activeTab.id}`}
            tabIndex={0}
            className="k20-tab-panel"
          >
            <div className="k20-panel-head">
              <h3 className="k20-panel-title">{activeTab.title}</h3>
              <div className="k20-density-bars" aria-hidden="true">
                {activeTab.bars.map((h, i) => (
                  <span
                    key={i}
                    className="k20-density-bar"
                    style={{ height: `${h}px`, opacity: 0.45 + i * 0.13 }}
                  />
                ))}
              </div>
            </div>
            <div className="k20-tele-grid">
              {activeTab.specs.map((spec) => (
                <div key={spec.label} className="k20-tele-cell">
                  <span className="k20-tele-k">{spec.label}</span>
                  <span className="k20-tele-v">{spec.value}</span>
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
