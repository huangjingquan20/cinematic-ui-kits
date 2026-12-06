import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface NavbarDockItem {
  id: string;
  label: string;
  note: string;
}

export interface NavbarDockProps {
  brand?: string;
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'drop', label: '快闪首发', note: 'DROP #09 · 荧光波普盲盒现货首发，剩 12 盒' },
  { id: 'toys', label: '限定盲盒', note: '限定搪胶潮玩 · 14cm 独立钢印编号 001-199' },
  { id: 'zine', label: '丝网画册', note: '4色孔版丝网画册 · 350g 特种美术纸套印' },
  { id: 'archive', label: '联名档案', note: '联名档案库 · 往季绝版海报与工艺手记' },
];

const STYLES = `
.k13-nav-root,
.k13-nav-root *,
.k13-nav-root *::before,
.k13-nav-root *::after {
  box-sizing: border-box;
}
.k13-nav-stage {
  position: relative;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 18px 14px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
[data-canvas-theme="dark"] .k13-nav-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-nav-dock {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  background: var(--k13-surface, #ffffff);
  border: 3px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: 5px 5px 0 var(--k13-border, #111111);
  transition: width 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)), padding 180ms ease;
}
.k13-nav-dock[data-k13-compact="true"] {
  width: auto;
  max-width: 100%;
  padding: 6px 10px;
  gap: 10px;
}
.k13-nav-brand {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.06em;
}
.k13-nav-rail {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: var(--k13-bg, #fffbeb);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  overflow: hidden;
}
.k13-nav-dock[data-k13-compact="true"] .k13-nav-rail {
  display: none;
}
.k13-nav-indicator {
  position: absolute;
  top: 3px;
  left: 0;
  height: calc(100% - 6px);
  background: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 3px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  pointer-events: none;
  transition: transform 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    width 220ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
  z-index: 1;
}
.k13-nav-btn {
  position: relative;
  z-index: 2;
  flex: 1 1 0;
  min-width: 0;
  padding: 6px;
  border: 0;
  background: transparent;
  color: var(--k13-text, #111111);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 3px;
  transition: transform 90ms ease;
}
.k13-nav-btn:hover { transform: translateY(-1px); }
.k13-nav-btn:active { transform: translateY(1px); }
.k13-nav-compact-chip {
  display: none;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: var(--k13-accent, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-size: 12px;
  font-weight: 900;
  white-space: nowrap;
}
.k13-nav-dock[data-k13-compact="true"] .k13-nav-compact-chip {
  display: inline-flex;
}
.k13-nav-actions {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.k13-nav-bag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  background: var(--k13-accent-mint, #00e599);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 140ms ease;
}
.k13-nav-bag:hover { transform: translate(-1px, -1px); box-shadow: 3px 3px 0 var(--k13-border, #111111); }
.k13-nav-bag:active { transform: translate(2px, 2px); box-shadow: 0 0 0 var(--k13-border, #111111); }
.k13-nav-bag[data-k13-flash="true"] { background: var(--k13-accent-alt, #ff2e93); }
.k13-nav-toggle {
  padding: 5px 8px;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 120ms ease;
}
.k13-nav-toggle:hover {
  background: var(--k13-accent, #ffde00);
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
}
.k13-nav-toggle:active { transform: translate(2px, 2px); box-shadow: 0 0 0 var(--k13-border, #111111); }
.k13-nav-ticker {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 11px;
  background: var(--k13-border, #111111);
  color: var(--k13-surface, #ffffff);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-accent-alt, #ff2e93);
  font-size: 12px;
  font-weight: 700;
}
.k13-nav-ticker-tag {
  flex-shrink: 0;
  padding: 2px 6px;
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  border-radius: 3px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 900;
}
.k13-nav-ticker-msg {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k13-nav-root :focus-visible {
  outline: 3px solid var(--k13-accent-blue, #2563eb);
  outline-offset: 2px;
}
@media (max-width: 520px) {
  .k13-nav-dock { flex-wrap: wrap; justify-content: space-between; }
  .k13-nav-rail { order: 3; flex: 1 0 100%; margin-top: 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .k13-nav-root *,
  .k13-nav-root *::before,
  .k13-nav-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function NavbarDock({
  brand = 'NP09',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  onSelect,
  className = '',
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = useState<string>(defaultActiveId ?? safeItems[0].id);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [bagCount, setBagCount] = useState<number>(2);
  const [bagFlash, setBagFlash] = useState<boolean>(false);
  const [tickerText, setTickerText] = useState<string>(
    (safeItems.find((i) => i.id === (defaultActiveId ?? safeItems[0].id)) ?? safeItems[0]).note
  );
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const railId = useId();
  const railRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const flashTimerRef = useRef<number | null>(null);

  const activeItem = safeItems.find((i) => i.id === activeId) ?? safeItems[0];

  const syncIndicator = useCallback(() => {
    if (compact) return;
    const btn = btnRefs.current[activeItem.id];
    if (!btn) return;
    setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeItem.id, compact]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncIndicator);
    window.addEventListener('resize', syncIndicator);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && railRef.current) {
      ro = new ResizeObserver(syncIndicator);
      ro.observe(railRef.current);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncIndicator);
      if (ro) ro.disconnect();
    };
  }, [syncIndicator]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const triggerBagFlash = () => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setBagFlash(true);
    flashTimerRef.current = window.setTimeout(() => {
      setBagFlash(false);
    }, 260);
  };

  const handleSelect = (item: NavbarDockItem) => {
    setActiveId(item.id);
    setTickerText(item.note);
    triggerBagFlash();
    onSelect?.(item.id);
  };

  const handleBagClick = () => {
    const next = bagCount >= 99 ? 1 : bagCount + 1;
    setBagCount(next);
    setTickerText(`已加购至快闪袋 · 当前共 ${next} 件限定单品`);
    triggerBagFlash();
  };

  return (
    <div className={`k13-root k13-nav-root k13-stage k13-nav-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k13-nav-dock" data-k13-compact={compact ? 'true' : 'false'}>
        <div className="k13-nav-brand">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M9.5 1L2.5 9.5H7.8L6.5 15L13.5 6.5H8.2L9.5 1Z"
              fill="#ffde00"
              stroke="#ffde00"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <span>{brand}</span>
        </div>

        <nav className="k13-nav-rail" id={railId} aria-label="噪点工坊主导航" ref={railRef}>
          <span
            className="k13-nav-indicator"
            aria-hidden="true"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left}px, 0, 0)`,
            }}
          />
          {safeItems.map((item) => {
            const isCurrent = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                type="button"
                className="k13-nav-btn"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleSelect(item)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <span className="k13-nav-compact-chip">{activeItem.label}</span>

        <div className="k13-nav-actions">
          <button
            type="button"
            className="k13-nav-bag"
            data-k13-flash={bagFlash ? 'true' : 'false'}
            aria-label="快闪购物袋数量，点击加一件"
            onClick={handleBagClick}
          >
            <span>袋</span>
            <span>{String(bagCount).padStart(2, '0')}</span>
          </button>
          <button
            type="button"
            className="k13-nav-toggle"
            aria-expanded={!compact}
            aria-controls={railId}
            onClick={() => setCompact((c) => !c)}
          >
            {compact ? '展开 +' : '收起 −'}
          </button>
        </div>
      </div>

      <div className="k13-nav-ticker" role="status" aria-live="polite">
        <span className="k13-nav-ticker-tag">当前通道</span>
        <span className="k13-nav-ticker-msg">{tickerText}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
