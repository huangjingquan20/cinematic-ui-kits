import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CraftChapterTab {
  id: string;
  label: string;
  chapter: string;
  heading: string;
  essay: string;
  chips: string[];
}

export interface InteractiveTabsProps {
  tabs?: CraftChapterTab[];
  defaultActiveIndex?: number;
  onChange?: (tab: CraftChapterTab, index: number) => void;
}

const DEFAULT_TABS: CraftChapterTab[] = [
  {
    id: 'extraction',
    label: '原料萃香',
    chapter: 'CHAPITRE I · 冷脂吸香',
    heading: '格拉斯清晨采撷与 360 天暗窖陈酿',
    essay: '仅在五月清晨露水未干前手工采摘百叶玫瑰花瓣，经超临界低温萃取后入紫晶玻璃坛静置十二月，保留最柔润的蜜桃与丝绒花韵。',
    chips: ['香精浓度 32%', '天然花原精 94.6%'],
  },
  {
    id: 'velvet',
    label: '丝绒裱匣',
    chapter: 'CHAPITRE II · 手工裱匣',
    heading: '深梅紫桑蚕丝绒与香槟双股缝线',
    essay: '每一只榉木内胆均由里昂织坊高密丝绒手工包覆，盒缘采用香槟色蜡线细密回针锁边，开启阻尼经三次手工调校，如掀开珠宝匣般柔和沉稳。',
    chips: ['420g/m² 桑蚕丝绒', '阻尼开合 1.8s'],
  },
  {
    id: 'waxseal',
    label: '烫金封缄',
    chapter: 'CHAPITRE III · 私印蜡封',
    heading: '24K 香槟金箔压印与椭圆火漆落款',
    essay: '工坊铜模以 118°C 恒温将礼赠姓名缩写烫印于丝绒内盖，并在香槟真丝缎带交汇处手滴珠光火漆，为每一份赠礼留下不可复制的仪式落款。',
    chips: ['最多 6 位字母私印', '手工香槟珠光蜡'],
  },
];

const STYLES = `
.k11-tab-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 50% 100%, rgba(231, 207, 164, 0.1), transparent 62%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.48), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-tab-root *, .k11-tab-root *::before, .k11-tab-root *::after {
  box-sizing: border-box;
}
.k11-tab-list {
  position: relative;
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background-color: var(--k11-surface, #261c22);
  border: 1px solid var(--k11-border, #45333d);
  margin-bottom: 12px;
}
.k11-tab-cushion {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 10px 10px 6px 6px;
  background: linear-gradient(180deg, rgba(231, 207, 164, 0.24) 0%, rgba(51, 37, 45, 0.96) 100%);
  border: 1px solid rgba(231, 207, 164, 0.56);
  pointer-events: none;
  transition: transform 0.36s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    width 0.36s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    opacity 0.22s ease;
}
.k11-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  border: none;
  background-color: transparent;
  color: var(--k11-muted, #c2adb4);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  padding: 9px 6px;
  border-radius: 10px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.28s ease, transform 0.2s ease;
}
.k11-tab-btn:hover {
  color: var(--k11-text, #f8f1e9);
}
.k11-tab-btn:active {
  transform: scale(0.97);
}
.k11-tab-btn[aria-selected='true'] {
  color: var(--k11-accent-bright, #f6e7c8);
  font-weight: 600;
}
.k11-tab-btn:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-tab-panel {
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  border: 1px dashed rgba(231, 207, 164, 0.28);
  padding: 14px;
  animation: k11-tab-fade 0.34s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-tab-panel[hidden] {
  display: none;
}
@keyframes k11-tab-fade {
  from { opacity: 0; transform: translate3d(0, 6px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
.k11-tab-chapter {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
  margin-bottom: 5px;
}
.k11-tab-heading {
  margin: 0 0 6px;
  font-family: var(--k11-serif, 'Baskerville', 'Songti SC', Georgia, serif);
  font-size: 15px;
  font-weight: 500;
  color: var(--k11-text, #f8f1e9);
}
.k11-tab-essay {
  margin: 0 0 11px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--k11-muted, #c2adb4);
}
.k11-tab-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.k11-tab-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid var(--k11-border, #45333d);
  font-size: 11px;
  color: var(--k11-accent, #e7cfa4);
}
@media (max-width: 440px) {
  .k11-tab-root { padding: 10px; }
  .k11-tab-panel { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-tab-root *, .k11-tab-root *::before, .k11-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k11-tab-panel { animation: none !important; }
}
`;

function clampTabIndex(raw: number | undefined, len: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function InteractiveTabs({
  tabs,
  defaultActiveIndex = 0,
  onChange,
}: InteractiveTabsProps = {}) {
  const safeTabs = tabs && tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [activeIdx, setActiveIdx] = useState(() =>
    clampTabIndex(defaultActiveIndex, safeTabs.length),
  );
  const [cushion, setCushion] = useState({ left: 0, width: 0, ready: false });

  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const boundedIdx = Math.min(Math.max(0, activeIdx), safeTabs.length - 1);

  const measure = useCallback(() => {
    const btn = tabRefs.current[boundedIdx];
    if (!btn) return;
    setCushion({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [boundedIdx]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measure();
    });
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [measure, safeTabs.length]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        measure();
      });
    });
    ro.observe(listEl);
    return () => {
      ro.disconnect();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [measure]);

  const activate = (nextIdx: number, moveFocus: boolean) => {
    const wrapped = ((nextIdx % safeTabs.length) + safeTabs.length) % safeTabs.length;
    setActiveIdx(wrapped);
    const chosen = safeTabs[wrapped];
    if (chosen) onChange?.(chosen, wrapped);
    if (moveFocus) {
      tabRefs.current[wrapped]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      activate(boundedIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      activate(boundedIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      activate(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      activate(safeTabs.length - 1, true);
    }
  };

  return (
    <div className="k11-tab-root">
      <style>{STYLES}</style>
      <div className="k11-tab-list" role="tablist" aria-label="调香工坊工艺篇章" ref={listRef}>
        <span
          className="k11-tab-cushion"
          aria-hidden="true"
          style={{
            width: `${cushion.width}px`,
            transform: `translate3d(${cushion.left}px, 0, 0)`,
            opacity: cushion.ready ? 1 : 0,
          }}
        />
        {safeTabs.map((tab, idx) => {
          const selected = idx === boundedIdx;
          const tabId = `k11-t-${uid}-${idx}`;
          const panelId = `k11-p-${uid}-${idx}`;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={tabId}
              className="k11-tab-btn"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => activate(idx, false)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {safeTabs.map((tab, idx) => {
        const tabId = `k11-t-${uid}-${idx}`;
        const panelId = `k11-p-${uid}-${idx}`;
        return (
          <div
            key={tab.id}
            className="k11-tab-panel"
            role="tabpanel"
            id={panelId}
            aria-labelledby={tabId}
            hidden={idx !== boundedIdx}
          >
            <div className="k11-tab-chapter">{tab.chapter}</div>
            <h3 className="k11-tab-heading">{tab.heading}</h3>
            <p className="k11-tab-essay">{tab.essay}</p>
            <div className="k11-tab-chips">
              {tab.chips.map((chip) => (
                <span className="k11-tab-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
