import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface InteractiveTabItem {
  id: string;
  label: string;
  accent: string;
  badge: string;
  title: string;
  body: string;
  tags: string[];
}

export interface InteractiveTabsProps {
  tabs?: InteractiveTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

const DEFAULT_TABS: InteractiveTabItem[] = [
  {
    id: 'print',
    label: '印刷工艺',
    accent: '#ffde00',
    badge: 'RISO 4C',
    title: '4色孔版丝网 · 荧光大豆油墨套印',
    body: '每页由独立滚筒分色套印，保留手工丝网微错位层次与粗粝网点颗粒，色彩在日光下具有极强波普荧光饱和度。',
    tags: ['套印精度 ±0.3mm', '350g 环保棉纸', '骑马钉荧光线装'],
  },
  {
    id: 'vinyl',
    label: '潮玩材质',
    accent: '#00e599',
    badge: 'VINYL 14CM',
    title: '实心搪胶软胶 · 双层手工喷涂',
    body: '14cm 高密度环保搪胶一体成型，头部与双臂可 360° 阻尼旋转，脚底镌刻 DROP #09 专属激光钢印编号。',
    tags: ['环保软胶 PVC', '哑光抗刮漆面', '001–199 独立编号'],
  },
  {
    id: 'ship',
    label: '发货保障',
    accent: '#ff2e93',
    badge: 'SF EXPRESS',
    title: '48 小时顺丰硬盒 · 破损极速补发',
    body: '现货联名盒全套内置定制 EVA 缓冲棉与 5 层加厚瓦楞硬箱，八角尖尖直达；签收如遇压痕免费补发全新外盒。',
    tags: ['满 ¥299 顺丰包邮', '防撞护角加固', '7 天无忧退换'],
  },
];

const STYLES = `
.k13-tab-root,
.k13-tab-root *,
.k13-tab-root *::before,
.k13-tab-root *::after {
  box-sizing: border-box;
}
.k13-tab-stage {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
}
[data-canvas-theme="dark"] .k13-tab-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-tab-rail {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  background: var(--k13-border, #111111);
  border: 3px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
}
.k13-tab-slider {
  position: absolute;
  top: 4px;
  left: 0;
  height: calc(100% - 8px);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  pointer-events: none;
  z-index: 1;
  transition: transform 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    width 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    background-color 180ms ease;
}
.k13-tab-btn {
  position: relative;
  z-index: 2;
  padding: 8px 6px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--k13-surface, #ffffff);
  font-family: inherit;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  transition: color 140ms ease;
}
.k13-tab-btn[aria-selected="true"] { color: var(--k13-text, #111111); }
.k13-tab-panel {
  margin-top: 12px;
  padding: 14px;
  background: var(--k13-surface, #ffffff);
  border: 3px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: 5px 5px 0 var(--k13-border, #111111);
  animation: k13-tab-enter 200ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
}
.k13-tab-panel[hidden] { display: none; }
@keyframes k13-tab-enter {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.k13-tab-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.k13-tab-title { margin: 0; font-size: 15.5px; font-weight: 900; }
.k13-tab-badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 900;
  color: var(--k13-text, #111111);
}
.k13-tab-body { margin: 0 0 11px; font-size: 13px; font-weight: 600; color: var(--k13-muted, #4b5563); }
.k13-tab-tags { display: flex; flex-wrap: wrap; gap: 7px; }
.k13-tab-tag {
  padding: 4px 9px;
  background: var(--k13-bg, #fffbeb);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
}
.k13-tab-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-tab-root *,
  .k13-tab-root *::before,
  .k13-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultTabId,
  onChange,
  className = '',
}: InteractiveTabsProps) {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? safeTabs[0].id);
  const [sliderStyle, setSliderStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const baseId = useId();
  const railRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = safeTabs[activeIndex] ?? safeTabs[0];

  const syncSlider = useCallback(() => {
    const btn = tabRefs.current[activeIndex];
    if (!btn) return;
    setSliderStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeIndex]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncSlider);
    window.addEventListener('resize', syncSlider);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && railRef.current) {
      ro = new ResizeObserver(syncSlider);
      ro.observe(railRef.current);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncSlider);
      if (ro) ro.disconnect();
    };
  }, [syncSlider]);

  const activateByIndex = (idx: number, focus: boolean) => {
    const wrapped = (idx + safeTabs.length) % safeTabs.length;
    const next = safeTabs[wrapped];
    setActiveId(next.id);
    onChange?.(next.id);
    if (focus) {
      tabRefs.current[wrapped]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activateByIndex(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activateByIndex(idx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activateByIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activateByIndex(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={`k13-root k13-tab-root k13-stage k13-tab-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div
        className="k13-tab-rail"
        role="tablist"
        aria-label="噪点工坊工艺参数切换"
        ref={railRef}
        style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k13-tab-slider"
          aria-hidden="true"
          style={{
            width: `${sliderStyle.width}px`,
            transform: `translate3d(${sliderStyle.left}px, 0, 0)`,
            backgroundColor: activeTab.accent,
          }}
        />
        {safeTabs.map((tab, idx) => {
          const isSelected = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              className="k13-tab-btn"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => activateByIndex(idx, false)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab) => {
        const isCurrent = tab.id === activeTab.id;
        return (
          <section
            key={tab.id}
            id={`${baseId}-panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            className="k13-tab-panel"
            hidden={!isCurrent}
          >
            <div className="k13-tab-head">
              <h3 className="k13-tab-title">{tab.title}</h3>
              <span className="k13-tab-badge" style={{ background: tab.accent }}>
                {tab.badge}
              </span>
            </div>
            <p className="k13-tab-body">{tab.body}</p>
            <div className="k13-tab-tags">
              {tab.tags.map((tag) => (
                <span key={tag} className="k13-tab-tag">
                  {tag}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
