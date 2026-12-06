import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface CyberTabItem {
  id: string;
  label: string;
  title: string;
  description: string;
  metrics: Array<{ value: string; caption: string }>;
}

export interface InteractiveTabsProps {
  tabs?: CyberTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: CyberTabItem[] = [
  {
    id: 'arch',
    label: '算力架构',
    title: '异构张量算力矩阵',
    description: '原生支持 INT4 / FP8 混合精度推理，零拷贝统一内存带宽突破 800 GB/s。',
    metrics: [
      { value: '240 TOPS', caption: '连续脉冲峰值算力' },
      { value: 'INT4 / FP8', caption: '硬件级混合量化加速' },
    ],
  },
  {
    id: 'cooling',
    label: '液冷散热',
    title: '微流道等离子静音液冷',
    description: '磁悬浮陶瓷水泵与 0.2mm 铜鳍片阵列协同，满载持续压温且近乎无声。',
    metrics: [
      { value: '18 dBA', caption: '桌面满载静音分贝' },
      { value: 'ΔT -24°C', caption: '核心峰值温降幅度' },
    ],
  },
  {
    id: 'io',
    label: '高速互联',
    title: '双雷电 5 与 10GbE 集群总线',
    description: '双通道直连 RDMA 组网，支持 4 台主机一线串接形成分布式本地算力池。',
    metrics: [
      { value: '120 Gbps', caption: '双向峰值互联吞吐' },
      { value: '8K@120Hz', caption: '双屏无损光线直出' },
    ],
  },
  {
    id: 'security',
    label: '安全加密',
    title: '独立硬件可信加密飞地',
    description: '模型权重与企业私密知识库全程物理隔离于本地安全区，零云端外泄风险。',
    metrics: [
      { value: 'AES-256', caption: '硬件实时内存加密' },
      { value: '本地零上传', caption: '离线完全闭环推理' },
    ],
  },
];

const STYLES = `
.k01-root[data-k01-r-tabs],
.k01-root[data-k01-r-tabs] *,
.k01-root[data-k01-r-tabs] *::before,
.k01-root[data-k01-r-tabs] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-tabs] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --k01-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-tabs-shell {
  width: 100%;
  max-width: 520px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(240px circle at 10% 0%, rgba(34, 211, 238, 0.14), transparent 62%),
    radial-gradient(220px circle at 92% 105%, rgba(168, 85, 247, 0.16), transparent 62%),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k01-tabs-list {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 4px;
  border-radius: 999px;
  background: rgba(7, 11, 20, 0.85);
  border: 1px solid rgba(30, 41, 59, 0.95);
}
.k01-tab-pill {
  position: absolute;
  top: 4px;
  left: 0;
  height: calc(100% - 8px);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.24), rgba(168, 85, 247, 0.28));
  border: 1px solid rgba(34, 211, 238, 0.62);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.25);
  transition: transform 0.34s var(--k01-ease-spring), width 0.28s var(--k01-ease-out);
  pointer-events: none;
}
.k01-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k01-muted);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  padding: 8px 6px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s ease;
}
.k01-tab-btn:hover { color: var(--k01-text); }
.k01-tab-btn[aria-selected="true"] { color: #ffffff; text-shadow: 0 0 12px rgba(34, 211, 238, 0.5); }
.k01-tab-panel {
  padding: 15px 16px;
  border-radius: 14px;
  background:
    linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    rgba(7, 11, 20, 0.78);
  background-size: 24px 24px, 24px 24px, auto;
  border: 1px solid rgba(34, 211, 238, 0.2);
  animation: k01-panel-in 0.26s var(--k01-ease-out);
}
.k01-tab-panel[hidden] { display: none; }
.k01-tab-panel-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.k01-tab-glyph {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(168, 85, 247, 0.24));
  border: 1px solid rgba(34, 211, 238, 0.4);
  color: var(--k01-accent);
  flex-shrink: 0;
}
.k01-tab-title { margin: 0; font-size: 14.5px; font-weight: 700; color: #ffffff; }
.k01-tab-sub { margin: 2px 0 0; font-size: 12px; color: var(--k01-muted); }
.k01-tab-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
.k01-tab-metric {
  padding: 9px 11px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(30, 41, 59, 0.95);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k01-tab-metric strong { font-family: var(--k01-font-mono); font-size: 15px; color: var(--k01-accent); }
.k01-tab-metric span { font-size: 11px; color: var(--k01-muted); }
.k01-root[data-k01-r-tabs] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-panel-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) {
  .k01-tab-pill { transition: none; }
  .k01-tab-panel { animation: none; }
}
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
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === activeId)
  );
  const currentTab = safeTabs[activeIdx] ?? safeTabs[0];

  const syncPill = useCallback(() => {
    const el = btnRefs.current[activeIdx];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  useLayoutEffect(() => {
    syncPill();
  }, [syncPill]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncPill());
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [syncPill]);

  const activate = (idx: number, focusTarget: boolean) => {
    const nextIdx = (idx + safeTabs.length) % safeTabs.length;
    const next = safeTabs[nextIdx];
    if (!next) return;
    setActiveId(next.id);
    onChange?.(next.id);
    if (focusTarget) btnRefs.current[nextIdx]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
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

  const renderGlyph = (id: string) => {
    if (id === 'cooling') {
      return (
        <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
          <path d="M8 2V14M2.8 5L13.2 11M13.2 5L2.8 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="8" cy="8" r="2.2" fill="#070b14" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    }
    if (id === 'io') {
      return (
        <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
          <path d="M3 8H13M9.5 4.5L13 8L9.5 11.5M6.5 4.5L3 8L6.5 11.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (id === 'security') {
      return (
        <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
          <path d="M8 1.8L13 4V7.8C13 11 10.9 13.4 8 14.3C5.1 13.4 3 11 3 7.8V4L8 1.8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M6 8L7.5 9.5L10.3 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    return (
      <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
        <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6 1.5V4M10 1.5V4M6 12V14.5M10 12V14.5M1.5 6H4M1.5 10H4M12 6H14.5M12 10H14.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-tabs="">
      <style>{STYLES}</style>
      <div className="k01-tabs-shell">
        <div
          className="k01-tabs-list"
          role="tablist"
          aria-label="AETHER-X1 核心维度"
          ref={listRef}
          style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
        >
          <span
            className="k01-tab-pill"
            aria-hidden="true"
            style={{ width: `${pill.width}px`, transform: `translate3d(${pill.left}px, 0, 0)` }}
          />
          {safeTabs.map((tab, idx) => {
            const isSelected = tab.id === currentTab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k01-tab-btn"
                role="tab"
                id={`${uid}-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`${uid}-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => activate(idx, false)}
                onKeyDown={handleKeyDown}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {safeTabs.map((tab) => {
          const isSelected = tab.id === currentTab.id;
          return (
            <div
              key={tab.id}
              className="k01-tab-panel"
              role="tabpanel"
              id={`${uid}-panel-${tab.id}`}
              aria-labelledby={`${uid}-tab-${tab.id}`}
              hidden={!isSelected}
            >
              <div className="k01-tab-panel-head">
                <span className="k01-tab-glyph" aria-hidden="true">
                  {renderGlyph(tab.id)}
                </span>
                <div>
                  <h4 className="k01-tab-title">{tab.title}</h4>
                  <p className="k01-tab-sub">{tab.description}</p>
                </div>
              </div>
              <div className="k01-tab-metrics">
                {tab.metrics.map((m) => (
                  <div key={m.caption} className="k01-tab-metric">
                    <strong>{m.value}</strong>
                    <span>{m.caption}</span>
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
