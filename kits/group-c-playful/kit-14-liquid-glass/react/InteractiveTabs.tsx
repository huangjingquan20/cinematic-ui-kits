import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface LiquidTabItem {
  id: string;
  label: string;
  heading: string;
  summary: string;
  highlights: { label: string; value: string }[];
}

export interface InteractiveTabsProps {
  className?: string;
  tabs?: LiquidTabItem[];
  defaultTabId?: string;
  onTabChange?: (id: string) => void;
}

const DEFAULT_TABS: LiquidTabItem[] = [
  {
    id: 'coating',
    label: '光学镀膜',
    heading: '纳米级 AR 抗反射蓝宝石玻璃层',
    summary: '七层真空磁控溅射增透膜结合疏油防指纹工艺，强光下依旧保持 99.4% 清澈透光率，视觉如水波般通透。',
    highlights: [
      { label: '透光率', value: '99.4%' },
      { label: '莫氏硬度', value: '9H 蓝宝石' },
    ],
  },
  {
    id: 'spatial',
    label: '空间声场',
    heading: '360° 全景相位校准与头部追踪',
    summary: '六轴陀螺仪以 0.8ms 极速实时重算声像方位，令乐器与人声如同悬浮于室内空气之中，多设备流转无缝衔接。',
    highlights: [
      { label: '声场延迟', value: '0.8 ms' },
      { label: '混合降噪', value: '48 dB' },
    ],
  },
  {
    id: 'chip',
    label: '液态芯能',
    heading: 'A-Glass 低功耗声学协处理器',
    summary: '4nm 定制音频核芯配合高密度液态电芯，开启空间音频仍可持续播放 42 小时，磁吸快充 10 分钟即可续航 8 小时。',
    highlights: [
      { label: '连续续航', value: '42 h' },
      { label: '原生解码', value: '32-bit DAC' },
    ],
  },
];

const STYLES = `
.k14-tab-stage,
.k14-tab-stage *,
.k14-tab-stage *::before,
.k14-tab-stage *::after {
  box-sizing: border-box;
}
.k14-tab-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 20px 18px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k14-tab-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-tab-orb { position: absolute; border-radius: 999px; }
.k14-tab-orb-1 {
  width: 220px; height: 220px; top: -60px; left: -30px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.5) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-tab-orb-2 {
  width: 210px; height: 210px; bottom: -65px; right: -35px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.5) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-tab-well {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.44);
  -webkit-backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  border: 1px solid rgba(255, 255, 255, 0.78);
  box-shadow: inset 0 1px 4px rgba(15, 42, 86, 0.08), 0 4px 12px -4px rgba(15, 42, 86, 0.08);
}
.k14-tab-capsule {
  position: absolute;
  top: 4px;
  left: 0;
  height: calc(100% - 8px);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(244, 249, 255, 0.84) 100%);
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 113, 227, 0.12),
    0 6px 16px -4px rgba(0, 113, 227, 0.2);
  pointer-events: none;
  z-index: 1;
  transition: transform 400ms var(--k14-ease-pill, cubic-bezier(0.32, 0.72, 0, 1)),
    width 400ms var(--k14-ease-pill, cubic-bezier(0.32, 0.72, 0, 1));
}
.k14-tab-btn {
  position: relative;
  z-index: 2;
  padding: 8px 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k14-text-secondary, #515158);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: color 240ms ease;
}
.k14-tab-btn[aria-selected="true"] { color: var(--k14-accent, #0071e3); }
.k14-tab-pane {
  position: relative;
  z-index: 2;
  padding: 16px;
  border-radius: 22px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(244, 249, 255, 0.58)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 14px 34px -10px rgba(15, 42, 86, 0.14));
  animation: k14-pane-in 320ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-tab-pane[hidden] { display: none; }
@keyframes k14-pane-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.k14-tab-body-row { display: flex; align-items: flex-start; gap: 14px; }
.k14-tab-medallion {
  flex-shrink: 0;
  width: 56px; height: 56px; border-radius: 18px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.92), rgba(226, 240, 255, 0.58));
  border: 1px solid rgba(255, 255, 255, 0.94);
  box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, 1), 0 8px 18px -6px rgba(0, 113, 227, 0.18);
  display: flex; align-items: center; justify-content: center;
}
.k14-tab-heading { margin: 0 0 5px; font-size: 15.5px; font-weight: 700; letter-spacing: -0.02em; }
.k14-tab-summary { margin: 0 0 11px; font-size: 12.5px; color: var(--k14-text-secondary, #515158); line-height: 1.5; }
.k14-tab-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.k14-tab-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 11px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.72); border: 1px solid rgba(255, 255, 255, 0.92);
  font-size: 11.5px; color: var(--k14-text-secondary, #515158);
}
.k14-tab-chip strong { color: var(--k14-accent, #0071e3); font-weight: 700; font-variant-numeric: tabular-nums; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-tab-well, .k14-tab-pane { background: rgba(255, 255, 255, 0.92); }
}
.k14-tab-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-tab-stage *,
  .k14-tab-stage *::before,
  .k14-tab-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

function TabIcon({ index }: { index: number }) {
  const mod = index % 3;
  if (mod === 0) {
    return (
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="13" stroke="#60a5fa" strokeWidth="1.5" strokeOpacity="0.5" />
        <path d="M8 18C12 11 24 11 28 18C24 25 12 25 8 18Z" fill="#0071e3" fillOpacity="0.16" stroke="#0071e3" strokeWidth="1.6" />
        <circle cx="18" cy="18" r="3.5" fill="#0071e3" />
      </svg>
    );
  }
  if (mod === 1) {
    return (
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="4" fill="#0071e3" />
        <path d="M11 11C7.2 14.8 7.2 21.2 11 25M25 11C28.8 14.8 28.8 21.2 25 25" stroke="#0071e3" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M7.5 7.5C2 13 2 23 7.5 28.5M28.5 7.5C34 13 34 23 28.5 28.5" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
      <rect x="9" y="9" width="18" height="18" rx="5" fill="#0071e3" fillOpacity="0.14" stroke="#0071e3" strokeWidth="1.7" />
      <path d="M14 5V9M22 5V9M14 27V31M22 27V31M5 14H9M5 22H9M27 14H31M27 22H31" stroke="#60a5fa" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="18" cy="18" r="3" fill="#0071e3" />
    </svg>
  );
}

export function InteractiveTabs({
  className = '',
  tabs = DEFAULT_TABS,
  defaultTabId,
  onTabChange,
}: InteractiveTabsProps) {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? safeTabs[0].id);
  const [capsule, setCapsule] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const baseId = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = safeTabs[activeIdx] ?? safeTabs[0];

  const syncCapsule = useCallback(() => {
    const btn = tabRefs.current[activeIdx];
    if (!btn) return;
    setCapsule({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeIdx]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncCapsule);
    window.addEventListener('resize', syncCapsule);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && listRef.current) {
      ro = new ResizeObserver(syncCapsule);
      ro.observe(listRef.current);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncCapsule);
      if (ro) ro.disconnect();
    };
  }, [syncCapsule]);

  const selectIndex = (idx: number, focus: boolean) => {
    const wrapped = (idx + safeTabs.length) % safeTabs.length;
    const next = safeTabs[wrapped];
    setActiveId(next.id);
    onTabChange?.(next.id);
    if (focus) tabRefs.current[wrapped]?.focus({ preventScroll: true });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex(idx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={`k14-stage k14-tab-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-tab-mesh" aria-hidden="true">
        <span className="k14-tab-orb k14-tab-orb-1" />
        <span className="k14-tab-orb k14-tab-orb-2" />
      </div>

      <div
        ref={listRef}
        className="k14-tab-well"
        role="tablist"
        aria-label="清漪声学技术特性"
        style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k14-tab-capsule"
          aria-hidden="true"
          style={{
            width: `${capsule.width}px`,
            transform: `translate3d(${capsule.left}px, 0, 0)`,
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
              className="k14-tab-btn"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectIndex(idx, false)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab, idx) => (
        <section
          key={tab.id}
          id={`${baseId}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          className="k14-tab-pane"
          hidden={tab.id !== activeTab.id}
        >
          <div className="k14-tab-body-row">
            <div className="k14-tab-medallion" aria-hidden="true">
              <TabIcon index={idx} />
            </div>
            <div>
              <h3 className="k14-tab-heading">{tab.heading}</h3>
              <p className="k14-tab-summary">{tab.summary}</p>
              <div className="k14-tab-chips">
                {tab.highlights.map((h) => (
                  <span key={h.label} className="k14-tab-chip">
                    {h.label} <strong>{h.value}</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export default InteractiveTabs;
