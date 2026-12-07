import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ClayTabItem {
  label: string;
  title: string;
  body: string;
  chips: Array<{ text: string; tone?: 'warm' | 'sage' | 'neutral' }>;
}

export interface InteractiveTabsProps {
  items?: ClayTabItem[];
  initialIndex?: number;
  className?: string;
}

const DEFAULT_TABS: ClayTabItem[] = [
  {
    label: '泥料配方',
    title: '景德镇高白泥 × 软釉微孔配方',
    body: '甄选高岭土与细腻陶粉黄金配比，经 72 小时陈腐揉泥与 1180°C 慢烧定型，呈现奶油般柔和触感且兼具锁香微孔。',
    chips: [
      { text: '72h 陈腐揉泥', tone: 'warm' },
      { text: '食品级无铅釉', tone: 'neutral' },
      { text: '微孔缓释 14 天', tone: 'sage' },
    ],
  },
  {
    label: '扩香工艺',
    title: '冷雾微振扩香 · 24dB 枕边轻音',
    body: '无需加水加热，内置微型冷雾振片将植物精油雾化为 3 微米细腻香云，完整保留柑橘与白茶初榨时的清冽前调。',
    chips: [
      { text: '24dB 轻音', tone: 'sage' },
      { text: '36h 连续续航', tone: 'warm' },
      { text: 'Type-C 快充', tone: 'neutral' },
    ],
  },
  {
    label: '香调层次',
    title: '前中后调 · 云间白茶疗愈香谱',
    body: '前调以佛手柑与清甜白桃轻启，中调铺开温润银针白茶与鼠尾草，尾调落于温暖雪松和绒感麝香，睡前尤宜。',
    chips: [
      { text: '前调 · 佛手柑白桃', tone: 'warm' },
      { text: '中调 · 银针白茶', tone: 'sage' },
      { text: '尾调 · 暖雪松', tone: 'neutral' },
    ],
  },
];

const STYLES = `
.k15-tab-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 480px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
[data-canvas-theme="dark"] .k15-tab-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-tab-stage *, .k15-tab-stage *::before, .k15-tab-stage *::after { box-sizing: border-box; }
.k15-tab-rail {
  position: relative;
  display: grid;
  padding: 5px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 10px rgba(138, 97, 73, 0.18), inset 0 -3px 6px rgba(255, 255, 255, 0.84);
}
.k15-tab-pill {
  position: absolute;
  top: 5px;
  left: 5px;
  bottom: 5px;
  border-radius: 999px;
  background: var(--k15-surface, #fff9f1);
  box-shadow: 0 6px 12px rgba(105, 62, 44, 0.14), inset 0 4px 6px rgba(255, 255, 255, 0.94), inset 0 -4px 7px rgba(212, 174, 142, 0.36);
  transition: transform 300ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
  pointer-events: none;
}
.k15-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  padding: 9px 6px;
  border-radius: 999px;
  background: transparent;
  color: var(--k15-muted, #6e554e);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 200ms ease;
}
.k15-tab-btn[aria-selected="true"] { color: var(--k15-accent-deep, #b8382a); }
.k15-tab-btn:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-tab-panel {
  padding: 15px 16px;
  border-radius: 24px;
  background: var(--k15-surface, #fff9f1);
  border: 1px solid rgba(234, 215, 195, 0.85);
  box-shadow: 0 8px 18px rgba(105, 62, 44, 0.1), inset 0 4px 8px rgba(255, 255, 255, 0.92), inset 0 -5px 9px rgba(212, 174, 142, 0.3);
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: k15-tab-rise 260ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-tab-panel[hidden] { display: none; }
@keyframes k15-tab-rise {
  0% { opacity: 0; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
}
.k15-tab-ptitle { margin: 0; font-size: 15px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-tab-pbody { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--k15-muted, #6e554e); }
.k15-tab-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.k15-tab-chip { padding: 4px 10px; border-radius: 999px; background: var(--k15-well, #f4e6d6); color: var(--k15-text, #33201c); font-size: 11px; font-weight: 800; }
.k15-tab-chip-warm { background: var(--k15-butter, #fde4a2); color: var(--k15-butter-ink, #33201c); }
.k15-tab-chip-sage { background: var(--k15-sage, #b7e4c7); color: var(--k15-sage-ink, #1e4631); }
@media (max-width: 420px) {
  .k15-tab-stage { padding: 14px; border-radius: 24px; }
  .k15-tab-btn { font-size: 12px; padding: 8px 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-tab-stage, .k15-tab-stage *, .k15-tab-stage *::before, .k15-tab-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function InteractiveTabs({
  items = DEFAULT_TABS,
  initialIndex = 0,
  className = '',
}: InteractiveTabsProps) {
  const uid = useId().replace(/:/g, '');
  const safeItems = items.length > 0 ? items : DEFAULT_TABS;
  const safeInitial = Number.isFinite(initialIndex)
    ? Math.max(0, Math.min(safeItems.length - 1, Math.trunc(initialIndex)))
    : 0;
  const [active, setActive] = useState(safeInitial);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = active < safeItems.length ? active : 0;

  const activate = (idx: number, moveFocus: boolean) => {
    const next = (idx + safeItems.length) % safeItems.length;
    setActive(next);
    if (moveFocus) {
      tabRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      activate(activeIndex + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      activate(activeIndex - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      activate(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      activate(safeItems.length - 1, true);
    }
  };

  return (
    <div className={`k15-tab-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div
        className="k15-tab-rail"
        role="tablist"
        aria-label="云陶工艺介绍"
        style={{ gridTemplateColumns: `repeat(${safeItems.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k15-tab-pill"
          aria-hidden="true"
          style={{
            width: `calc((100% - 10px) / ${safeItems.length})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
        {safeItems.map((item, idx) => (
          <button
            key={`${item.label}-${idx}`}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`k15-tab-${uid}-t-${idx}`}
            type="button"
            className="k15-tab-btn"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-controls={`k15-tab-${uid}-p-${idx}`}
            tabIndex={idx === activeIndex ? 0 : -1}
            onClick={() => activate(idx, false)}
            onKeyDown={handleKeyDown}
          >
            {item.label}
          </button>
        ))}
      </div>

      {safeItems.map((panel, idx) => (
        <div
          key={`${panel.label}-${idx}`}
          id={`k15-tab-${uid}-p-${idx}`}
          className="k15-tab-panel"
          role="tabpanel"
          aria-labelledby={`k15-tab-${uid}-t-${idx}`}
          tabIndex={0}
          hidden={idx !== activeIndex}
        >
          <h4 className="k15-tab-ptitle">{panel.title}</h4>
          <p className="k15-tab-pbody">{panel.body}</p>
          <div className="k15-tab-chips">
            {panel.chips.map((chip, cIdx) => (
              <span
                key={`${chip.text}-${cIdx}`}
                className={
                  chip.tone === 'warm'
                    ? 'k15-tab-chip k15-tab-chip-warm'
                    : chip.tone === 'sage'
                      ? 'k15-tab-chip k15-tab-chip-sage'
                      : 'k15-tab-chip'
                }
              >
                {chip.text}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default InteractiveTabs;
