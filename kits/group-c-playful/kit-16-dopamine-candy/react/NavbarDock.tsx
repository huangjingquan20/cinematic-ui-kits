import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CandyNavItem {
  label: string;
  title: string;
  sub: string;
  tag: string;
}

export interface NavbarDockProps {
  brand?: string;
  items?: CandyNavItem[];
  initialIndex?: number;
  className?: string;
  onSelect?: (index: number, item: CandyNavItem) => void;
}

const DEFAULT_ITEMS: CandyNavItem[] = [
  { label: '爆款', title: '爆款闪购 · 爆珠草莓气泡箱', sub: '3.8 倍强气泡充气，限时下单冰袋直发。', tag: '热卖 TOP1' },
  { label: '口味', title: '三味齐发 · 草莓/青柠/百香芒芒', sub: '真果汁含量 ≥ 12%，0 蔗糖畅饮无负担。', tag: '3 种果味' },
  { label: '拼箱', title: '囤货拼箱 · 12 罐任选折合 ¥9/罐', sub: '双层防撞糖果礼箱，满 99 元再立减 10 元。', tag: '拼箱省 ¥30' },
  { label: '券包', title: '糖波券包 · 满 99 减 10 叠加买 2 送 1', sub: '一键领券自动抵扣，快闪活动今晚 24 点截单。', tag: '限时券包' },
];

const STYLES = `
.k16-nav-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 530px;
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
[data-canvas-theme="dark"] .k16-nav-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-nav-stage *, .k16-nav-stage *::before, .k16-nav-stage *::after { box-sizing: border-box; }
.k16-nav-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 999px;
  background: var(--k16-surface, #fffbfd);
  border: 2px solid var(--k16-border, #f5b8d9);
  box-shadow: 0 4px 0 #f6c2df, inset 0 6px 10px rgba(255, 255, 255, 0.9);
}
.k16-nav-logo {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 900;
  letter-spacing: 0.04em;
  flex-shrink: 0;
  box-shadow: 0 3px 0 #7a0841;
  overflow: hidden;
  overflow: clip;
}
.k16-nav-logo::before {
  content: '';
  position: absolute;
  z-index: 0;
  left: 12%;
  right: 12%;
  top: 2px;
  height: 28%;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0));
  pointer-events: none;
}
.k16-nav-logo-txt {
  position: relative;
  z-index: 1;
}
.k16-nav-track {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: grid;
  padding: 3px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
}
.k16-nav-jelly {
  position: absolute;
  top: 3px;
  left: 3px;
  bottom: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, #9246ff 0%, var(--k16-grape, #7c2ae8) 100%);
  box-shadow: 0 3px 0 var(--k16-grape-lip, #5516ad), inset 0 4px 6px rgba(255, 255, 255, 0.32);
  transition:
    transform 360ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)),
    width 360ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
  pointer-events: none;
}
.k16-nav-link {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k16-muted, #6d4764);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 800;
  padding: 7px 4px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 180ms ease, transform 220ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
.k16-nav-link:hover { color: var(--k16-text, #2a0f24); transform: scale(1.04); }
.k16-nav-link[aria-current="page"] { color: #ffffff; }
.k16-nav-link:focus-visible, .k16-nav-flash:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-nav-flash {
  position: relative;
  appearance: none;
  border: 1.5px solid #e6c300;
  padding: 7px 11px;
  border-radius: 999px;
  background: var(--k16-lemon, #ffe047);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  white-space: nowrap;
  box-shadow: 0 3px 0 var(--k16-lemon-lip, #d4b000), inset 0 4px 5px rgba(255, 255, 255, 0.65);
  transition: transform 240ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
.k16-nav-flash:hover { transform: translateY(-2px) scale(1.04); }
.k16-nav-flash:active { transform: translateY(1px) scale(0.95); }
.k16-nav-flash[aria-pressed="true"] {
  background: var(--k16-mint, #6ef2c4);
  border-color: #1db987;
  box-shadow: 0 3px 0 var(--k16-mint-lip, #1db987), inset 0 4px 5px rgba(255, 255, 255, 0.65);
}
.k16-nav-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 18px;
  background: var(--k16-tray, #ffe9f4);
  border: 1.5px solid var(--k16-border, #f5b8d9);
}
.k16-nav-bcopy { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.k16-nav-btitle { font-size: 13px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-nav-bsub { font-size: 11.5px; font-weight: 600; color: var(--k16-muted, #6d4764); }
.k16-nav-btag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--k16-accent, #ff3d9a);
  color: var(--k16-accent-ink, #2a0f24);
  font-size: 11px;
  font-weight: 900;
  flex-shrink: 0;
  box-shadow: 0 2px 0 #c4126b;
}
@media (max-width: 420px) {
  .k16-nav-stage { padding: 12px; border-radius: 20px; gap: 9px; }
  .k16-nav-shell { flex-wrap: wrap; border-radius: 20px; padding: 7px; }
  .k16-nav-track { order: 3; flex: 1 0 100%; }
  .k16-nav-link { font-size: 12px; padding: 6px 2px; }
  .k16-nav-banner { padding: 9px 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-nav-stage, .k16-nav-stage *, .k16-nav-stage *::before, .k16-nav-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function NavbarDock({
  brand = 'FIZZPOP',
  items = DEFAULT_ITEMS,
  initialIndex = 0,
  className = '',
  onSelect,
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const safeInit = Number.isFinite(initialIndex)
    ? Math.max(0, Math.min(safeItems.length - 1, Math.trunc(initialIndex)))
    : 0;
  const [active, setActive] = useState(safeInit);
  const [flashOn, setFlashOn] = useState(false);
  const [pillPos, setPillPos] = useState<{ x: number; w: number } | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentIdx = active < safeItems.length ? active : 0;

  useEffect(() => {
    const sync = () => {
      const btn = linkRefs.current[currentIdx];
      if (!btn || btn.offsetWidth <= 0) return;
      setPillPos({ x: btn.offsetLeft - 3, w: btn.offsetWidth });
    };
    const raf = window.requestAnimationFrame(sync);
    const track = trackRef.current;
    if (typeof ResizeObserver !== 'undefined' && track) {
      const ro = new ResizeObserver(sync);
      ro.observe(track);
      return () => {
        window.cancelAnimationFrame(raf);
        ro.disconnect();
      };
    }
    window.addEventListener('resize', sync);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', sync);
    };
  }, [currentIdx, safeItems.length]);

  const select = (idx: number, shouldFocus: boolean) => {
    const next = (idx + safeItems.length) % safeItems.length;
    setActive(next);
    const chosen = safeItems[next];
    if (chosen && onSelect) onSelect(next, chosen);
    if (shouldFocus) {
      linkRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      select(currentIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      select(currentIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      select(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      select(safeItems.length - 1, true);
    }
  };

  const current = safeItems[currentIdx] ?? safeItems[0];

  return (
    <div className={`k16-nav-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <nav className="k16-nav-shell" aria-label="糖波快闪店导航">
        <span className="k16-nav-logo">
          <span className="k16-nav-logo-txt">{brand}</span>
        </span>
        <div
          className="k16-nav-track"
          ref={trackRef}
          style={{ gridTemplateColumns: `repeat(${safeItems.length}, minmax(0, 1fr))` }}
        >
          <span
            className="k16-nav-jelly"
            aria-hidden="true"
            style={
              pillPos
                ? { width: `${pillPos.w}px`, transform: `translateX(${pillPos.x}px)` }
                : {
                    width: `calc((100% - 6px) / ${safeItems.length})`,
                    transform: `translateX(${currentIdx * 100}%)`,
                  }
            }
          />
          {safeItems.map((item, idx) => (
            <button
              key={`${item.label}-${idx}`}
              ref={(el) => {
                linkRefs.current[idx] = el;
              }}
              type="button"
              className="k16-nav-link"
              aria-current={idx === currentIdx ? 'page' : undefined}
              onClick={() => select(idx, false)}
              onKeyDown={handleKeyDown}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="k16-nav-flash"
          aria-pressed={flashOn}
          onClick={() => setFlashOn((prev) => !prev)}
        >
          {flashOn ? '已享加赠' : '买2送1'}
        </button>
      </nav>

      {current ? (
        <div className="k16-nav-banner" aria-live="polite">
          <div className="k16-nav-bcopy">
            <span className="k16-nav-btitle">
              {flashOn ? `已解锁买 2 送 1 · ${current.title}` : current.title}
            </span>
            <span className="k16-nav-bsub">{current.sub}</span>
          </div>
          <span className="k16-nav-btag">{flashOn ? '加赠已激活' : current.tag}</span>
        </div>
      ) : null}
    </div>
  );
}

export default NavbarDock;
