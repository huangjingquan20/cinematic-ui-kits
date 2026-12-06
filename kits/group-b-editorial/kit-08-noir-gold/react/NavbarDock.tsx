import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface NavbarDockItem {
  id: string;
  numeral: string;
  label: string;
  subtitle: string;
  chapter: string;
}

export interface NavbarDockProps {
  brand?: string;
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  onSelect?: (id: string) => void;
  className?: string;
}

type K08CssVars = React.CSSProperties & Record<`--k08-${string}`, string | number>;

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'atelier', numeral: 'I', label: '高定典藏', subtitle: 'I · 高定典藏 — 1894 日内瓦手工雕花与曜石珐琅系列', chapter: 'ATELIER' },
  { id: 'caliber', numeral: 'II', label: '机芯工艺', subtitle: 'II · 机芯工艺 — Calibre AU-08 双发条盒飞行陀飞轮', chapter: 'CALIBER' },
  { id: 'salon', numeral: 'III', label: '私人沙龙', subtitle: 'III · 私人沙龙 — 芳登广场与外滩私密藏家鉴赏预约', chapter: 'SALON' },
  { id: 'heritage', numeral: 'IV', label: '百年传承', subtitle: 'IV · 百年传承 — 日内瓦金箔溯源典籍与终身礼宾', chapter: 'HERITAGE' },
];

const STYLES = `
.k08-nav-stage {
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
  max-width: 560px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-nav-stage, .k08-nav-stage *, .k08-nav-stage *::before, .k08-nav-stage *::after { box-sizing: border-box; }
.k08-nav-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-dock { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 7px 8px; background: linear-gradient(165deg, #171411 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.48), inset 0 0 0 1px rgba(212, 175, 55, 0.14); transition: padding 420ms var(--k08-ease); margin: 0 auto; }
.k08-dock::before { content: ""; position: absolute; left: 12%; right: 12%; top: -1px; height: 1px; background: linear-gradient(90deg, transparent, rgba(243, 223, 155, 0.52), transparent); pointer-events: none; }
.k08-dock-crest { display: inline-flex; align-items: center; gap: 6px; padding: 3px 7px 3px 2px; border-right: 1px solid rgba(212, 175, 55, 0.18); flex-shrink: 0; }
.k08-dock-star { width: 19px; height: 19px; color: var(--k08-gold-soft); flex-shrink: 0; }
.k08-dock-wordmark { font-family: var(--k08-font-serif); font-size: 10.5px; letter-spacing: 0.14em; color: var(--k08-gold-soft); text-transform: uppercase; overflow: hidden; max-width: 78px; opacity: 1; transition: max-width 420ms var(--k08-ease), opacity 300ms var(--k08-ease); }
.k08-nav-stage.k08-is-compact .k08-dock-wordmark { max-width: 0; opacity: 0; }
.k08-dock-track { position: relative; display: flex; align-items: center; gap: 2px; flex: 1 1 auto; justify-content: center; min-width: 0; overflow: hidden; }
.k08-dock-indicator { position: absolute; left: 0; top: 0; bottom: 0; width: var(--k08-ind-w, 64px); transform: translate3d(var(--k08-ind-x, 0px), 0, 0); background: linear-gradient(180deg, rgba(212, 175, 55, 0.13) 0%, rgba(212, 175, 55, 0.04) 100%); border-radius: 2px; pointer-events: none; transition: transform 420ms var(--k08-ease), width 420ms var(--k08-ease); }
.k08-dock-indicator::after { content: ""; position: absolute; left: 10%; right: 10%; bottom: 0; height: 1.5px; background: var(--k08-gold-foil); }
.k08-dock-diamond { position: absolute; left: 50%; bottom: -2.5px; width: 6px; height: 6px; background: var(--k08-gold-soft); transform: translateX(-50%) rotate(45deg); box-shadow: 0 0 8px rgba(243, 223, 155, 0.65); }
.k08-dock-item { position: relative; z-index: 1; appearance: none; border: 0; background: transparent; color: var(--k08-muted); padding: 7px 6px; display: inline-flex; align-items: center; gap: 3px; cursor: pointer; font-family: var(--k08-font-sans); font-size: 11.5px; white-space: nowrap; flex-shrink: 0; transition: color 340ms var(--k08-ease); }
.k08-dock-item:hover { color: var(--k08-text); }
.k08-dock-item.k08-is-active { color: var(--k08-gold-soft); }
.k08-dock-roman { font-family: var(--k08-font-serif); font-size: 10.5px; letter-spacing: 0.06em; color: var(--k08-accent); }
.k08-dock-label { letter-spacing: 0.02em; }
.k08-nav-stage.k08-is-compact .k08-dock-label { display: none; }
.k08-nav-stage.k08-is-compact .k08-dock-item { padding: 7px 12px; }
.k08-dock-toggle { position: relative; z-index: 2; appearance: none; border: 1px solid rgba(212, 175, 55, 0.34); background: #141210; color: var(--k08-gold-soft); padding: 5px 7px; border-radius: 2px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-size: 10px; letter-spacing: 0.08em; flex-shrink: 0; transition: background-color 320ms var(--k08-ease), border-color 320ms var(--k08-ease); }
.k08-dock-toggle:hover { background: rgba(212, 175, 55, 0.14); border-color: var(--k08-gold-soft); }
.k08-dock-toggle-svg { width: 11px; height: 11px; transition: transform 460ms var(--k08-ease); }
.k08-nav-stage.k08-is-compact .k08-dock-toggle-svg { transform: rotate(180deg); }
.k08-dock-epigraph { margin-top: 10px; padding: 10px 14px; background: linear-gradient(165deg, #161411 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(212, 175, 55, 0.1); display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k08-dock-epi-text { margin: 0; font-family: var(--k08-font-serif); font-size: 12px; color: var(--k08-text); letter-spacing: 0.03em; }
.k08-dock-epi-tag { font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); flex-shrink: 0; }
@media (max-width: 500px) {
  .k08-dock-wordmark { display: none; }
  .k08-dock-crest { padding: 2px 5px 2px 2px; }
}
@media (max-width: 440px) {
  .k08-dock-roman { display: none; }
  .k08-nav-stage.k08-is-compact .k08-dock-roman { display: inline; }
  .k08-dock-item { padding: 6px 5px; font-size: 11px; }
  .k08-nav-stage.k08-is-compact .k08-dock-item { padding: 7px 12px; }
  .k08-dock-toggle-text { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .k08-nav-stage, .k08-nav-stage *, .k08-nav-stage *::before, .k08-nav-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function NavbarDock({
  brand = 'AURELIA',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  onSelect,
  className = '',
}: NavbarDockProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const initIdx = Math.max(
    0,
    safeItems.findIndex((item) => item.id === defaultActiveId)
  );
  const [activeIdx, setActiveIdx] = useState<number>(initIdx);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [ind, setInd] = useState<{ x: number; w: number }>({ x: 0, w: 72 });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncIndicator = useCallback(() => {
    const track = trackRef.current;
    const btn = btnRefs.current[activeIdx];
    if (!track || !btn) return;
    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const nextX = btnRect.left - trackRect.left;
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
    const track = trackRef.current;
    const wordmark = wordmarkRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && track) {
      ro = new ResizeObserver(scheduleSync);
      ro.observe(track);
      btnRefs.current.forEach((btn) => {
        if (btn) ro?.observe(btn);
      });
      if (wordmark) ro.observe(wordmark);
    } else {
      window.addEventListener('resize', scheduleSync);
    }
    if (wordmark) {
      wordmark.addEventListener('transitionend', scheduleSync);
    }
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (wordmark) {
        wordmark.removeEventListener('transitionend', scheduleSync);
      }
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener('resize', scheduleSync);
      }
    };
  }, [syncIndicator, compact, safeItems.length]);

  const selectIdx = (nextIdx: number, moveFocus: boolean) => {
    const total = safeItems.length;
    const bounded = ((nextIdx % total) + total) % total;
    setActiveIdx(bounded);
    onSelect?.(safeItems[bounded].id);
    if (moveFocus) btnRefs.current[bounded]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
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
      selectIdx(safeItems.length - 1, true);
    }
  };

  const currentItem = safeItems[activeIdx] || safeItems[0];
  const indStyle: K08CssVars = {
    '--k08-ind-x': `${ind.x.toFixed(2)}px`,
    '--k08-ind-w': `${ind.w.toFixed(2)}px`,
  };

  return (
    <div
      className={['k08-stage', 'k08-nav-stage', compact ? 'k08-is-compact' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      <style>{STYLES}</style>
      <nav className="k08-dock" aria-label="Maison Aurelia 沙龙导航">
        <div className="k08-dock-crest">
          <svg className="k08-dock-star" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polygon
              points="12,1.5 14.3,9.7 22.5,12 14.3,14.3 12,22.5 9.7,14.3 1.5,12 9.7,9.7"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="rgba(212,175,55,0.16)"
            />
            <circle cx="12" cy="12" r="2.2" fill="#f3df9b" />
          </svg>
          <span ref={wordmarkRef} className="k08-dock-wordmark">{brand}</span>
        </div>

        <div className="k08-dock-track" ref={trackRef}>
          <span className="k08-dock-indicator" style={indStyle} aria-hidden="true">
            <span className="k08-dock-diamond" />
          </span>
          {safeItems.map((item, idx) => {
            const on = idx === activeIdx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className={on ? 'k08-dock-item k08-is-active' : 'k08-dock-item'}
                aria-current={on ? 'page' : undefined}
                aria-label={`${item.numeral} ${item.label}`}
                title={`${item.numeral} · ${item.label}`}
                onClick={() => selectIdx(idx, false)}
                onKeyDown={handleKeyDown}
              >
                <span className="k08-dock-roman">{item.numeral}</span>
                <span className="k08-dock-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="k08-dock-toggle"
          aria-pressed={compact}
          aria-label="切换精简徽章模式"
          onClick={() => setCompact((v) => !v)}
        >
          <svg className="k08-dock-toggle-svg" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <polygon points="7,1 9,5 13,7 9,9 7,13 5,9 1,7 5,5" stroke="currentColor" strokeWidth="1.1" />
          </svg>
          <span className="k08-dock-toggle-text">{compact ? '展开' : '精简'}</span>
        </button>
      </nav>

      <div className="k08-dock-epigraph" aria-live="polite">
        <p className="k08-dock-epi-text">{currentItem.subtitle}</p>
        <span className="k08-dock-epi-tag">{currentItem.chapter}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
