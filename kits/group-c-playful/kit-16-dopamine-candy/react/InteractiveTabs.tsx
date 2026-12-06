import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CandyTabItem {
  label: string;
  title: string;
  body: string;
  badges: Array<{ text: string; tone: 'lemon' | 'mint' | 'grape' }>;
}

export interface InteractiveTabsProps {
  items?: CandyTabItem[];
  initialIndex?: number;
  className?: string;
}

const DEFAULT_TABS: CandyTabItem[] = [
  {
    label: '营养成分',
    title: '0 蔗糖 · 0 脂肪 · 真果汁维 C 配方',
    body: '使用赤藓糖醇搭配真实草莓与青柠浓缩果汁，每罐仅 18 千卡，同时补充每日所需 60% 维生素 C，解馋轻负担。',
    badges: [
      { text: '0 蔗糖 0 脂', tone: 'lemon' },
      { text: '维 C +60%', tone: 'mint' },
      { text: '真果汁 ≥12%', tone: 'grape' },
    ],
  },
  {
    label: '冰饮玩法',
    title: '4°C 冰镇直饮 · 30 秒居家特调',
    body: '杯中加满冰球与 2 片鲜青柠，缓缓倒入草莓爆珠气泡水，再点缀薄荷叶即可复刻快闪店同款果味气泡特饮。',
    badges: [
      { text: '4°C 最佳冰度', tone: 'mint' },
      { text: '3.8x 强气泡', tone: 'lemon' },
      { text: '百搭特调基底', tone: 'grape' },
    ],
  },
  {
    label: '冷链时效',
    title: '六大云仓冰袋现发 · 破损极速赔',
    body: '华东、华南、华北等六大冷链仓就近派单，双层加厚珍珠棉抗压托盘直达，签收漏气或凹罐拍照立即补发。',
    badges: [
      { text: '18h 平均直达', tone: 'grape' },
      { text: '生物冰袋锁鲜', tone: 'mint' },
      { text: '漏气秒赔付', tone: 'lemon' },
    ],
  },
];

const STYLES = `
.k16-tab-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 490px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k16-tab-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-tab-stage *, .k16-tab-stage *::before, .k16-tab-stage *::after { box-sizing: border-box; }
.k16-tab-tray {
  position: relative;
  display: grid;
  padding: 4px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
  border: 1.5px solid var(--k16-border, #f5b8d9);
}
.k16-tab-jelly {
  position: absolute;
  top: 4px;
  left: 4px;
  bottom: 4px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  box-shadow: 0 3px 0 #7b0741, inset 0 4px 5px rgba(255, 255, 255, 0.36);
  transition: transform 360ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
  pointer-events: none;
}
.k16-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  padding: 8px 6px;
  border-radius: 999px;
  background: transparent;
  color: var(--k16-muted, #6d4764);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 180ms ease;
}
.k16-tab-btn[aria-selected="true"] { color: #ffffff; }
.k16-tab-btn:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-tab-panel {
  padding: 14px;
  border-radius: 18px;
  background: var(--k16-surface, #fffbfd);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: k16-tab-pop 280ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
.k16-tab-panel[hidden] { display: none; }
@keyframes k16-tab-pop {
  0% { opacity: 0; transform: scale(0.97); }
  100% { opacity: 1; transform: scale(1); }
}
.k16-tab-ptitle { margin: 0; font-size: 14.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-tab-pbody { margin: 0; font-size: 12px; line-height: 1.55; color: var(--k16-muted, #6d4764); }
.k16-tab-badges { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k16-tab-badge { padding: 7px 6px; border-radius: 12px; text-align: center; font-size: 11px; font-weight: 900; }
.k16-tab-b-lemon { background: var(--k16-lemon, #ffe047); color: var(--k16-text, #2a0f24); }
.k16-tab-b-mint { background: var(--k16-mint, #6ef2c4); color: var(--k16-text, #2a0f24); }
.k16-tab-b-grape { background: var(--k16-grape, #7c2ae8); color: #ffffff; }
@media (max-width: 420px) {
  .k16-tab-stage { padding: 13px; border-radius: 20px; }
  .k16-tab-btn { font-size: 12px; }
  .k16-tab-badges { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-tab-stage, .k16-tab-stage *, .k16-tab-stage *::before, .k16-tab-stage *::after {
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
    <div className={`k16-tab-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div
        className="k16-tab-tray"
        role="tablist"
        aria-label="气泡水产品详情"
        style={{ gridTemplateColumns: `repeat(${safeItems.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k16-tab-jelly"
          aria-hidden="true"
          style={{
            width: `calc((100% - 8px) / ${safeItems.length})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
        {safeItems.map((item, idx) => (
          <button
            key={`${item.label}-${idx}`}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`k16-tab-${uid}-t-${idx}`}
            type="button"
            className="k16-tab-btn"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-controls={`k16-tab-${uid}-p-${idx}`}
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
          id={`k16-tab-${uid}-p-${idx}`}
          className="k16-tab-panel"
          role="tabpanel"
          aria-labelledby={`k16-tab-${uid}-t-${idx}`}
          tabIndex={0}
          hidden={idx !== activeIndex}
        >
          <h4 className="k16-tab-ptitle">{panel.title}</h4>
          <p className="k16-tab-pbody">{panel.body}</p>
          <div className="k16-tab-badges">
            {panel.badges.map((badge, bIdx) => (
              <span
                key={`${badge.text}-${bIdx}`}
                className={
                  badge.tone === 'lemon'
                    ? 'k16-tab-badge k16-tab-b-lemon'
                    : badge.tone === 'mint'
                      ? 'k16-tab-badge k16-tab-b-mint'
                      : 'k16-tab-badge k16-tab-b-grape'
                }
              >
                {badge.text}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default InteractiveTabs;
