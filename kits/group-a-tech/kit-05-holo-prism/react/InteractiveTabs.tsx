import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';

export interface SpectralBandTab {
  id: string;
  label: string;
  heading: string;
  description: string;
  wavelength: string;
  metricLabel: string;
  metricValue: string;
  color: string;
  needlePos: string;
}

export interface InteractiveTabsProps {
  tabs?: readonly SpectralBandTab[];
  defaultIndex?: number;
  className?: string;
  onTabChange?: (tab: SpectralBandTab, index: number) => void;
}

const DEFAULT_TABS: readonly SpectralBandTab[] = [
  {
    id: 'grating',
    label: '衍射光栅',
    heading: '纳米压印表面浮雕光栅',
    description: '以 450nm 蓝紫相干入射光在 410nm 周期微槽内实现高一级衍射效率，兼顾宽视场与边缘亮度均匀。',
    wavelength: '450 nm',
    metricLabel: '光栅周期',
    metricValue: '410 nm',
    color: '#c084fc',
    needlePos: '18%'
  },
  {
    id: 'waveguide',
    label: '空间波导',
    heading: '高折射率全内反射波导',
    description: '采用 nD 1.92 稀土光学基底，在 0.7mm 超薄镜片中实现全反射无损耗扩瞳输出与 532nm 绿光锁定。',
    wavelength: '532 nm',
    metricLabel: '透过率',
    metricValue: '94.8%',
    color: '#38f2e6',
    needlePos: '44%'
  },
  {
    id: 'interferometry',
    label: '干涉校准',
    heading: '迈克尔逊激光干涉校准',
    description: '以 589nm 钠 D 线双参考光束实时解算波前相位差，自动补偿微米级热漂移与压电微动误差。',
    wavelength: '589 nm',
    metricLabel: '波前精度',
    metricValue: 'λ / 25',
    color: '#f6cf57',
    needlePos: '68%'
  },
  {
    id: 'achromatic',
    label: '色散补偿',
    heading: '双胶合棱镜消色差补偿',
    description: '组合冕牌与重火石棱镜对 638nm 红光边缘色散进行二次折返抑制，消除全息像面彩色镶边。',
    wavelength: '638 nm',
    metricLabel: '色差残余',
    metricValue: '< 0.6 px',
    color: '#f26bb8',
    needlePos: '88%'
  }
];

const FALLBACK_TAB: SpectralBandTab = {
  id: 'grating',
  label: '衍射光栅',
  heading: '纳米压印表面浮雕光栅',
  description: '以 450nm 蓝紫相干入射光在 410nm 周期微槽内实现高一级衍射效率。',
  wavelength: '450 nm',
  metricLabel: '光栅周期',
  metricValue: '410 nm',
  color: '#c084fc',
  needlePos: '18%'
};

const STYLES = `
.k05-flt-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(170deg, rgba(29, 23, 58, 0.9) 0%, var(--k05-bg, #0b0918) 100%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 18px 40px -16px rgba(5, 3, 18, 0.9), inset 0 1px 0 rgba(243, 238, 255, 0.18);
  overflow: hidden;
  overflow: clip;
}
.k05-flt-root, .k05-flt-root *, .k05-flt-root *::before, .k05-flt-root *::after { box-sizing: border-box; }
.k05-flt-tablist {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
}
.k05-flt-pill {
  position: absolute;
  top: 4px;
  left: 0;
  height: calc(100% - 8px);
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(192, 132, 252, 0.24), rgba(56, 242, 230, 0.18));
  border: 1px solid var(--k05-band-color, #c084fc);
  box-shadow: 0 0 14px -4px var(--k05-band-color, #c084fc), inset 0 1px 0 rgba(243, 238, 255, 0.28);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease;
  pointer-events: none;
}
.k05-flt-tab {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k05-muted, #b4a9d6);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 8px 4px;
  border-radius: 10px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k05-flt-tab:hover, .k05-flt-tab[aria-selected="true"] { color: var(--k05-text, #f3eeff); }
.k05-flt-tab:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; }
.k05-flt-panel {
  margin-top: 12px;
  padding: 13px;
  border-radius: 14px;
  background: var(--k05-surface-2, #1d173a);
  border: 1px solid var(--k05-border, #2c2452);
}
.k05-flt-panel[hidden] { display: none; }
.k05-flt-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr); gap: 12px; align-items: center; }
.k05-flt-heading { margin: 0 0 5px; font-size: 14px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-flt-desc { margin: 0; font-size: 12px; line-height: 1.5; color: var(--k05-muted, #b4a9d6); }
.k05-flt-stats { display: grid; grid-template-columns: 1fr; gap: 6px; }
.k05-flt-stat {
  padding: 7px 9px;
  border-radius: 10px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.k05-flt-stat-k { font-size: 11px; color: var(--k05-muted, #b4a9d6); }
.k05-flt-stat-v { font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 11.5px; font-weight: 700; color: var(--k05-band-color, #c084fc); }
.k05-flt-spectrum-wrap { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(44, 36, 82, 0.78); }
.k05-flt-spectrum-bar {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: linear-gradient(90deg, #c084fc 0%, #38f2e6 36%, #f6cf57 68%, #f26bb8 100%);
}
.k05-flt-needle {
  position: absolute;
  top: -4px;
  left: var(--k05-needle-pos, 18%);
  width: 14px;
  height: 16px;
  margin-left: -7px;
  border-radius: 4px;
  background: var(--k05-text, #f3eeff);
  border: 2px solid var(--k05-bg, #0b0918);
  box-shadow: 0 0 10px var(--k05-band-color, #c084fc);
  transition: left 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.k05-flt-scale {
  margin-top: 6px;
  display: flex;
  justify-content: space-between;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  color: var(--k05-muted, #b4a9d6);
}
@media (max-width: 440px) { .k05-flt-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) {
  .k05-flt-root, .k05-flt-root *, .k05-flt-root *::before, .k05-flt-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultIndex = 0,
  className = '',
  onTabChange
}: InteractiveTabsProps) {
  const uid = useId().replace(/:/g, '');
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const [activeIdx, setActiveIdx] = useState<number>(() => Math.max(0, Math.min(defaultIndex, safeTabs.length - 1)));
  const [pillGeom, setPillGeom] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.max(0, Math.min(activeIdx, safeTabs.length - 1));
  const currentTab = safeTabs[safeIdx] ?? FALLBACK_TAB;

  const syncPill = () => {
    const el = tabRefs.current[safeIdx];
    if (!el) return;
    setPillGeom({ left: el.offsetLeft, width: el.offsetWidth });
  };

  useLayoutEffect(() => {
    syncPill();
  }, [safeIdx, safeTabs.length]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncPill());
      ro.observe(list);
      return () => ro.disconnect();
    }
    const onResize = () => syncPill();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [safeIdx]);

  const selectIndex = (nextIdx: number, moveFocus: boolean) => {
    const clamped = Math.max(0, Math.min(nextIdx, safeTabs.length - 1));
    setActiveIdx(clamped);
    const chosen = safeTabs[clamped] ?? FALLBACK_TAB;
    onTabChange?.(chosen, clamped);
    if (moveFocus) {
      tabRefs.current[clamped]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex((idx + 1) % safeTabs.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex((idx + safeTabs.length - 1) % safeTabs.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(safeTabs.length - 1, true);
    }
  };

  const rootStyle = {
    '--k05-band-color': currentTab.color,
    '--k05-needle-pos': currentTab.needlePos
  } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-flt-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="光谱折射分层标签器">
        <div
          className="k05-flt-tablist"
          role="tablist"
          aria-label="光学通道标签"
          ref={listRef}
          style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
        >
          <span
            className="k05-flt-pill"
            aria-hidden="true"
            style={{ width: `${pillGeom.width}px`, transform: `translateX(${pillGeom.left}px)` }}
          />
          {safeTabs.map((tab, idx) => {
            const tabId = `k05-flt-${uid}-t-${idx}`;
            const panelId = `k05-flt-${uid}-p-${idx}`;
            return (
              <button
                key={tab.id}
                id={tabId}
                type="button"
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                className="k05-flt-tab"
                role="tab"
                aria-selected={idx === safeIdx}
                aria-controls={panelId}
                tabIndex={idx === safeIdx ? 0 : -1}
                onClick={() => selectIndex(idx, false)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {safeTabs.map((tab, idx) => {
          const tabId = `k05-flt-${uid}-t-${idx}`;
          const panelId = `k05-flt-${uid}-p-${idx}`;
          return (
            <div key={tab.id} id={panelId} className="k05-flt-panel" role="tabpanel" aria-labelledby={tabId} hidden={idx !== safeIdx}>
              <div className="k05-flt-grid">
                <div>
                  <h4 className="k05-flt-heading">{tab.heading}</h4>
                  <p className="k05-flt-desc">{tab.description}</p>
                </div>
                <div className="k05-flt-stats">
                  <div className="k05-flt-stat">
                    <span className="k05-flt-stat-k">峰值波长</span>
                    <span className="k05-flt-stat-v">{tab.wavelength}</span>
                  </div>
                  <div className="k05-flt-stat">
                    <span className="k05-flt-stat-k">{tab.metricLabel}</span>
                    <span className="k05-flt-stat-v">{tab.metricValue}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="k05-flt-spectrum-wrap" aria-hidden="true">
          <div className="k05-flt-spectrum-bar">
            <span className="k05-flt-needle" />
          </div>
          <div className="k05-flt-scale">
            <span>400 nm</span>
            <span>500 nm</span>
            <span>600 nm</span>
            <span>700 nm</span>
          </div>
        </div>
      </section>
    </>
  );
}

export default InteractiveTabs;
