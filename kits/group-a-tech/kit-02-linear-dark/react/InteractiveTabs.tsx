import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface LinearTabItem {
  id: string;
  label: string;
  shortcut: string;
}

export interface InteractiveTabsProps {
  tabs?: LinearTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: LinearTabItem[] = [
  { id: 'spec', label: '规格参数', shortcut: '1' },
  { id: 'diff', label: '变更差异', shortcut: '2' },
  { id: 'activity', label: '提交动态', shortcut: '3' },
];

const STYLES = `
.k02-root[data-k02-r-tabs],
.k02-root[data-k02-r-tabs] *,
.k02-root[data-k02-r-tabs] *::before,
.k02-root[data-k02-r-tabs] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-tabs] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-tabs-frame {
  width: 100%;
  max-width: 520px;
  border-radius: 10px;
  background: var(--k02-surface);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-tabs-rail {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 10px;
  background: var(--k02-bg);
  border-bottom: 1px solid var(--k02-hairline);
}
.k02-tabs-bar {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 1.5px;
  background: linear-gradient(90deg, var(--k02-accent), var(--k02-accent-soft));
  transition: transform 0.22s var(--k02-ease), width 0.22s var(--k02-ease);
  pointer-events: none;
}
.k02-tabs-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  padding: 12px 10px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: color 0.16s ease;
}
.k02-tabs-btn:hover { color: var(--k02-text); }
.k02-tabs-btn[aria-selected="true"] { color: var(--k02-text); }
.k02-tabs-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  border-radius: 4px;
  font-family: var(--k02-font-mono);
  font-size: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.11);
  color: var(--k02-text-3);
}
.k02-tabs-btn[aria-selected="true"] .k02-tabs-kbd { border-color: rgba(129, 140, 248, 0.45); color: var(--k02-accent-soft); }
.k02-tabs-panel { padding: 14px; }
.k02-tabs-panel[hidden] { display: none; }
.k02-kv-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background: var(--k02-hairline); border: 1px solid var(--k02-hairline); border-radius: 8px; overflow: hidden; }
.k02-kv-cell { padding: 10px 12px; background: var(--k02-bg); display: flex; flex-direction: column; gap: 3px; }
.k02-kv-k { font-size: 11px; color: var(--k02-text-3); }
.k02-kv-v { font-family: var(--k02-font-mono); font-size: 12.5px; color: var(--k02-text); }
.k02-diff-box { border-radius: 8px; border: 1px solid var(--k02-hairline); background: var(--k02-bg); font-family: var(--k02-font-mono); font-size: 11.5px; line-height: 1.65; overflow: hidden; }
.k02-diff-line { padding: 5px 12px; }
.k02-diff-del { background: rgba(248, 113, 113, 0.1); color: #fca5a5; }
.k02-diff-add { background: rgba(52, 211, 153, 0.1); color: #a7f3d0; }
.k02-timeline { display: flex; flex-direction: column; border: 1px solid var(--k02-hairline); border-radius: 8px; background: var(--k02-hairline); gap: 1px; overflow: hidden; }
.k02-tl-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; background: var(--k02-bg); font-size: 12px; color: var(--k02-text); }
.k02-tl-time { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-text-3); }
.k02-root[data-k02-r-tabs] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) { .k02-tabs-bar { transition: none; } }
`;

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultTabId,
  onChange,
  className = '',
}: InteractiveTabsProps) {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId();
  const [activeId, setActiveId] = useState(defaultTabId ?? safeTabs[0].id);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const railRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === activeId)
  );
  const current = safeTabs[activeIdx] ?? safeTabs[0];

  const syncBar = useCallback(() => {
    const el = btnRefs.current[activeIdx];
    if (!el) return;
    setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  useLayoutEffect(() => {
    syncBar();
  }, [syncBar]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncBar());
    ro.observe(rail);
    return () => ro.disconnect();
  }, [syncBar]);

  const selectIdx = (idx: number, focusTarget: boolean) => {
    const nextIdx = (idx + safeTabs.length) % safeTabs.length;
    const next = safeTabs[nextIdx];
    if (!next) return;
    setActiveId(next.id);
    onChange?.(next.id);
    if (focusTarget) btnRefs.current[nextIdx]?.focus();
  };

  const handleRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < safeTabs.length) {
        e.preventDefault();
        selectIdx(idx, true);
      }
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIdx(activeIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIdx(activeIdx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIdx(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIdx(safeTabs.length - 1, true);
    }
  };

  return (
    <div
      className={`k02-root k02-stage ${className}`.trim()}
      data-k02-r-tabs=""
      onKeyDown={handleRootKeyDown}
    >
      <style>{STYLES}</style>
      <div className="k02-tabs-frame">
        <div className="k02-tabs-rail" role="tablist" aria-label="工程参数与提交视图" ref={railRef}>
          <span
            className="k02-tabs-bar"
            aria-hidden="true"
            style={{ width: `${bar.width}px`, transform: `translate3d(${bar.left}px, 0, 0)` }}
          />
          {safeTabs.map((tab, idx) => {
            const selected = tab.id === current.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k02-tabs-btn"
                role="tab"
                id={`${uid}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${uid}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectIdx(idx, false)}
                onKeyDown={handleTabKeyDown}
              >
                <span>{tab.label}</span>
                <kbd className="k02-tabs-kbd">{tab.shortcut}</kbd>
              </button>
            );
          })}
        </div>

        {safeTabs.map((tab) => {
          const isSelected = tab.id === current.id;
          return (
            <div
              key={tab.id}
              className="k02-tabs-panel"
              role="tabpanel"
              id={`${uid}-panel-${tab.id}`}
              aria-labelledby={`${uid}-tab-${tab.id}`}
              hidden={!isSelected}
            >
              {tab.id === 'diff' ? (
                <div className="k02-diff-box">
                  <div className="k02-diff-line k02-diff-del">- syncMode: &quot;poll-5000ms&quot;</div>
                  <div className="k02-diff-line k02-diff-add">+ syncMode: &quot;delta-stream&quot;</div>
                  <div className="k02-diff-line k02-diff-add">+ retryBudget: 3, backoffMs: 120</div>
                </div>
              ) : tab.id === 'activity' ? (
                <div className="k02-timeline">
                  <div className="k02-tl-row">
                    <span>LIN-408 合并至 main 分支</span>
                    <span className="k02-tl-time">2m 前</span>
                  </div>
                  <div className="k02-tl-row">
                    <span>LIN-405 基准回归测试通过</span>
                    <span className="k02-tl-time">14m 前</span>
                  </div>
                  <div className="k02-tl-row">
                    <span>v2.4.0 边缘节点预热完成</span>
                    <span className="k02-tl-time">1h 前</span>
                  </div>
                </div>
              ) : (
                <div className="k02-kv-grid">
                  <div className="k02-kv-cell">
                    <span className="k02-kv-k">协议版本</span>
                    <span className="k02-kv-v">GraphQL v3</span>
                  </div>
                  <div className="k02-kv-cell">
                    <span className="k02-kv-k">增量同步</span>
                    <span className="k02-kv-v">&lt; 18ms</span>
                  </div>
                  <div className="k02-kv-cell">
                    <span className="k02-kv-k">端到端加密</span>
                    <span className="k02-kv-v">AES-256-GCM</span>
                  </div>
                  <div className="k02-kv-cell">
                    <span className="k02-kv-k">节点区域</span>
                    <span className="k02-kv-v">CN-East / US-West</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InteractiveTabs;
