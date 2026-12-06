import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface AtelierTabItem {
  id: string;
  roman: string;
  chapter: string;
  label: string;
  kicker: string;
  title: string;
  copy: string;
  highlights: string[];
}

export interface InteractiveTabsProps {
  tabs?: AtelierTabItem[];
  defaultTabId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

type K08CssVars = React.CSSProperties & Record<`--k08-${string}`, string | number>;

const DEFAULT_TABS: AtelierTabItem[] = [
  {
    id: 'craft',
    roman: 'I ·',
    chapter: 'CHAPITRE I',
    label: '工艺',
    kicker: 'CRAFT · 匠艺雕琢',
    title: '日内瓦玑镂机雕与冷珐琅烧制',
    copy: '沿用 19 世纪玫瑰引擎手工玑镂雕花机，于 780°C 窑炉中七次烧制曜石大明火珐琅，并以手工倒角打磨 45° 香槟金斜面。',
    highlights: ['手工倒角 · 45°', '窑烧次数 · 7 次'],
  },
  {
    id: 'caliber',
    roman: 'II ·',
    chapter: 'CHAPITRE II',
    label: '机芯',
    kicker: 'CALIBER · 自制机芯',
    title: 'Calibre AU-08 自制超薄陀飞轮',
    copy: '搭载每小时 21,600 次振频无卡度黄金摆轮与串联双发条盒，提供 72 小时稳定动储，全机芯 312 枚零件均经手工倒角抛光。',
    highlights: ['振频 · 3 Hz', '红宝石轴承 · 33 颗'],
  },
  {
    id: 'archive',
    roman: 'III ·',
    chapter: 'CHAPITRE III',
    label: '典藏',
    kicker: 'ARCHIVE · 传世典藏',
    title: '私享编号配额与终身礼宾养护',
    copy: '每枚作品于 18K 黄金底盖手工镌刻藏家专属铭文，附日内瓦金库溯源典籍证书，并享全球沙龙每两年一次免费精密养护。',
    highlights: ['年度配额 · 88 枚', '质保礼宾 · 终身'],
  },
];

const STYLES = `
.k08-tabs-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-gold-foil: linear-gradient(125deg, #9b7a24 0%, #f5e19a 36%, #d4af37 64%, #8b6919 100%);
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-tabs-stage, .k08-tabs-stage *, .k08-tabs-stage *::before, .k08-tabs-stage *::after { box-sizing: border-box; }
.k08-tabs-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: -2px; }
.k08-tabs { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.52), inset 0 0 0 1px rgba(212, 175, 55, 0.14); overflow: hidden; }
.k08-tabs-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px 8px; border-bottom: 1px solid rgba(212, 175, 55, 0.14); font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); }
.k08-tablist { position: relative; display: grid; border-bottom: 1px solid var(--k08-border); background: rgba(11, 10, 9, 0.45); }
.k08-tab-indicator { position: absolute; left: 0; top: 0; bottom: 0; width: var(--k08-tab-w, 33.333%); transform: translate3d(var(--k08-tab-x, 0px), 0, 0); background: linear-gradient(180deg, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0.03) 100%); pointer-events: none; transition: transform 420ms var(--k08-ease), width 420ms var(--k08-ease); }
.k08-tab-indicator::after { content: ""; position: absolute; left: 12%; right: 12%; bottom: 0; height: 2px; background: var(--k08-gold-foil); }
.k08-tab-gem { position: absolute; left: 50%; bottom: -2.5px; width: 6px; height: 6px; background: var(--k08-gold-soft); transform: translateX(-50%) rotate(45deg); box-shadow: 0 0 8px rgba(243, 223, 155, 0.6); }
.k08-tab-btn { position: relative; z-index: 1; appearance: none; border: 0; background: transparent; color: var(--k08-muted); padding: 11px 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-family: var(--k08-font-serif); font-size: 13px; letter-spacing: 0.06em; transition: color 320ms var(--k08-ease); }
.k08-tab-btn:hover { color: var(--k08-text); }
.k08-tab-btn[aria-selected="true"] { color: var(--k08-gold-soft); }
.k08-tab-roman { font-size: 10.5px; color: var(--k08-accent); }
.k08-tabpanel { padding: 16px; animation: k08-fade-up 380ms var(--k08-ease); }
.k08-tabpanel[hidden] { display: none; }
@keyframes k08-fade-up { from { opacity: 0; transform: translate3d(0, 8px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
.k08-panel-kicker { display: block; font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); margin-bottom: 5px; }
.k08-panel-title { margin: 0 0 8px; font-family: var(--k08-font-serif); font-size: 16px; font-weight: 600; color: var(--k08-text); letter-spacing: 0.03em; }
.k08-panel-copy { margin: 0 0 13px; font-size: 12.5px; line-height: 1.65; color: var(--k08-muted); }
.k08-panel-highlights { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.k08-panel-pill { padding: 8px 10px; background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.22); border-radius: 2px; font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 11.5px; color: var(--k08-gold-soft); display: flex; align-items: center; gap: 6px; }
.k08-panel-dot { color: var(--k08-accent); font-size: 8px; }
@media (prefers-reduced-motion: reduce) {
  .k08-tabs-stage, .k08-tabs-stage *, .k08-tabs-stage *::before, .k08-tabs-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  defaultTabId,
  onChange,
  className = '',
}: InteractiveTabsProps): React.ReactElement {
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const uid = useId();
  const initIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === defaultTabId)
  );
  const [activeIdx, setActiveIdx] = useState<number>(initIdx);
  const [ind, setInd] = useState<{ x: number; w: number }>({ x: 0, w: 150 });

  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncIndicator = useCallback(() => {
    const list = listRef.current;
    const btn = btnRefs.current[activeIdx];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nextX = btnRect.left - listRect.left;
    const nextW = btnRect.width;
    setInd((prev) =>
      Math.abs(prev.x - nextX) < 0.05 && Math.abs(prev.w - nextW) < 0.05
        ? prev
        : { x: nextX, w: nextW }
    );
  }, [activeIdx]);

  useEffect(() => {
    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncIndicator();
      });
    };
    scheduleSync();
    const list = listRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && list) {
      ro = new ResizeObserver(scheduleSync);
      ro.observe(list);
    } else {
      window.addEventListener('resize', scheduleSync);
    }
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener('resize', scheduleSync);
      }
    };
  }, [syncIndicator, safeTabs.length]);

  const activate = (nextIdx: number, moveFocus: boolean) => {
    const total = safeTabs.length;
    const bounded = ((nextIdx % total) + total) % total;
    setActiveIdx(bounded);
    onChange?.(safeTabs[bounded].id);
    if (moveFocus) btnRefs.current[bounded]?.focus();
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

  const activeTab = safeTabs[activeIdx] || safeTabs[0];
  const indStyle: K08CssVars = {
    '--k08-tab-x': `${ind.x.toFixed(1)}px`,
    '--k08-tab-w': `${ind.w.toFixed(1)}px`,
  };

  return (
    <div className={['k08-stage', 'k08-tabs-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-tabs" aria-label="Maison Aurelia 工坊典藏档案分段">
        <header className="k08-tabs-head">
          <span>ATELIER DOSSIER · GENÈVE</span>
          <span>{activeTab.chapter}</span>
        </header>

        <div
          ref={listRef}
          className="k08-tablist"
          role="tablist"
          aria-label="工坊典藏章节"
          style={{ gridTemplateColumns: `repeat(${safeTabs.length}, minmax(0, 1fr))` }}
        >
          <span className="k08-tab-indicator" style={indStyle} aria-hidden="true">
            <span className="k08-tab-gem" />
          </span>
          {safeTabs.map((tab, idx) => {
            const on = idx === activeIdx;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                id={`${uid}-tab-${tab.id}`}
                type="button"
                role="tab"
                className="k08-tab-btn"
                aria-selected={on}
                aria-controls={`${uid}-panel-${tab.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => activate(idx, false)}
                onKeyDown={handleKeyDown}
              >
                <span className="k08-tab-roman">{tab.roman}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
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
              className="k08-tabpanel"
            >
              <span className="k08-panel-kicker">{tab.kicker}</span>
              <h3 className="k08-panel-title">{tab.title}</h3>
              <p className="k08-panel-copy">{tab.copy}</p>
              <div className="k08-panel-highlights">
                {tab.highlights.map((hl) => (
                  <div key={hl} className="k08-panel-pill">
                    <span className="k08-panel-dot" aria-hidden="true">
                      ◆
                    </span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default InteractiveTabs;
