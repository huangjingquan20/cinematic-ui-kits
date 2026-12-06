import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface NavbarItem {
  id: string;
  label: string;
  glyph: string;
  title: string;
  description: string;
  verticalTag: string;
  code: string;
}

export interface NavbarDockProps {
  brand?: string;
  sealChar?: string;
  items?: NavbarItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavbarItem[] = [
  {
    id: 'vessels',
    label: '雅器',
    glyph: '壹',
    title: '雅器 · 龙泉粉青手拉坯茶器',
    description: '七十二道修坯施釉，柴窑龙泉粉青釉色温润如玉，适合慢泡岩茶与工夫单丛。',
    verticalTag: '龙泉器谱',
    code: 'FOLIO · 01',
  },
  {
    id: 'paper',
    label: '宣笺',
    glyph: '贰',
    title: '宣笺 · 泾县三年陈檀皮净皮宣',
    description: '取青檀树皮与沙田稻草古法捞制，纸面纤维交错柔韧，润墨五色分明不洇。',
    verticalTag: '泾县净皮',
    code: 'FOLIO · 02',
  },
  {
    id: 'ink',
    label: '墨谱',
    glyph: '叁',
    title: '墨谱 · 黄山古法十万杵松烟墨',
    description: '黄山老松取烟入胶，十万次木杵捣炼成型，研之如漆，落纸生淡雅松烟清香。',
    verticalTag: '徽州松烟',
    code: 'FOLIO · 03',
  },
  {
    id: 'exhibition',
    label: '展讯',
    glyph: '肆',
    title: '展讯 · 丙午仲春江南雅集特展',
    description: '苏州平江旧宅限时开放，陈列手工宣纸、孤品青瓷茶器与篆刻朱砂原拓。',
    verticalTag: '仲春雅集',
    code: 'FOLIO · 04',
  },
];

const STYLES = `
.k19-nav-root,
.k19-nav-root *,
.k19-nav-root *::before,
.k19-nav-root *::after {
  box-sizing: border-box;
}
.k19-nav-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 18px 16px 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.75), transparent 56%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px),
    repeating-linear-gradient(24deg, rgba(75, 99, 88, 0.014) 0 1px, transparent 1px 17px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-nav-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-nav-shell {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k19-nav-dock {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-md, 4px);
  box-shadow:
    inset 0 0 0 2px rgba(246, 241, 231, 0.8),
    inset 0 0 0 3px rgba(28, 25, 23, 0.06),
    0 6px 18px -12px rgba(28, 25, 23, 0.28);
  transition: padding 280ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    max-width 280ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
  width: 100%;
  margin: 0 auto;
}
.k19-nav-root[data-compact="true"] .k19-nav-dock {
  padding: 6px 8px;
  max-width: 390px;
}
.k19-nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
  padding-right: 6px;
  border-right: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-nav-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 13px;
  font-weight: 700;
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.42);
  transform: rotate(-2.5deg);
  user-select: none;
}
.k19-nav-brand-name {
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--k19-text, #1c1917);
  white-space: nowrap;
  transition: opacity 200ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    max-width 240ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
  max-width: 72px;
  overflow: hidden;
}
.k19-nav-root[data-compact="true"] .k19-nav-brand-name {
  opacity: 0;
  max-width: 0;
  margin-left: -7px;
}
.k19-nav-track {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
  justify-content: center;
}
.k19-nav-indicator {
  position: absolute;
  left: 0;
  top: 2px;
  bottom: 2px;
  border-radius: var(--k19-radius-sm, 2px);
  background: linear-gradient(180deg, rgba(28, 25, 23, 0.055), rgba(28, 25, 23, 0.1));
  border-bottom: 1.5px solid var(--k19-text, #1c1917);
  pointer-events: none;
  transition: transform 320ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    width 320ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity 180ms ease;
}
.k19-nav-indicator::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -3px;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  background: var(--k19-accent, #b83227);
  border-radius: 1px;
  transform: rotate(45deg);
}
.k19-nav-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k19-muted, #625950);
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  padding: 7px 10px;
  border-radius: var(--k19-radius-sm, 2px);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  transition: color 220ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    padding 240ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
.k19-nav-root[data-compact="true"] .k19-nav-item {
  padding: 6px 8px;
  font-size: 12px;
}
.k19-nav-item:hover,
.k19-nav-item[aria-current="page"] {
  color: var(--k19-text, #1c1917);
}
.k19-nav-glyph {
  font-size: 10px;
  color: var(--k19-celadon, #4b6358);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  opacity: 0.72;
  transition: opacity 200ms ease, color 200ms ease;
}
.k19-nav-item[aria-current="page"] .k19-nav-glyph {
  color: var(--k19-accent, #b83227);
  opacity: 1;
}
.k19-nav-root[data-compact="true"] .k19-nav-glyph {
  display: none;
}
.k19-nav-toggle {
  appearance: none;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 9px;
  background: var(--k19-surface-deep, #efe7d8);
  color: var(--k19-ink-mid, #3b3530);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease;
}
.k19-nav-toggle:hover {
  background: var(--k19-bg, #f6f1e7);
  border-color: var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
}
.k19-nav-toggle[aria-pressed="true"] {
  background: var(--k19-accent, #b83227);
  border-color: var(--k19-accent-deep, #94251c);
  color: var(--k19-surface, #fbf8f2);
}
.k19-nav-toggle:active {
  transform: translateY(1px);
}
.k19-nav-folio {
  position: relative;
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-md, 4px);
}
.k19-nav-folio-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.k19-nav-folio-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--k19-celadon, #4b6358);
  letter-spacing: 0.12em;
  font-family: var(--k19-font-serif, "Songti SC", serif);
}
.k19-nav-folio-dot {
  width: 5px;
  height: 5px;
  background: var(--k19-accent, #b83227);
  transform: rotate(45deg);
  flex-shrink: 0;
}
.k19-nav-folio-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 16px;
  font-weight: 700;
  color: var(--k19-text, #1c1917);
  letter-spacing: 0.06em;
}
.k19-nav-folio-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--k19-muted, #625950);
}
.k19-nav-folio-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px dashed var(--k19-border, rgba(28, 25, 23, 0.16));
  font-size: 11px;
  color: var(--k19-muted, #625950);
  font-family: var(--k19-font-mono, ui-monospace, monospace);
}
.k19-nav-vtag {
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 0.18em;
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-muted, #625950);
  padding: 4px 0 4px 10px;
  border-left: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.k19-nav-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (max-width: 420px) {
  .k19-nav-root { padding: 12px 10px; }
  .k19-nav-brand-name { display: none; }
  .k19-nav-item { padding: 6px 7px; font-size: 12px; }
  .k19-nav-glyph { display: none; }
  .k19-nav-toggle { padding: 5px 7px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k19-nav-root *,
  .k19-nav-root *::before,
  .k19-nav-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function NavbarDock({
  brand = '松烟斋',
  sealChar = '墨',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  onSelect,
  className = '',
}: NavbarDockProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-nav-${uid}`;
  const [activeId, setActiveId] = useState<string>(defaultActiveId ?? items[0]?.id ?? '');
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );
  const activeItem = items[activeIndex] ?? items[0];

  const syncIndicator = useCallback(() => {
    const el = btnRefs.current[activeIndex];
    if (!el) return;
    setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [activeIndex]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncIndicator);
    const timer = window.setTimeout(syncIndicator, 290);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      ro = new ResizeObserver(syncIndicator);
      ro.observe(trackRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      if (ro) ro.disconnect();
    };
  }, [syncIndicator, compact, items]);

  const handleSelect = (id: string, focusIdx?: number) => {
    setActiveId(id);
    onSelect?.(id);
    if (typeof focusIdx === 'number') {
      btnRefs.current[focusIdx]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (items.length === 0) return;
    let targetIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetIdx = (idx + 1) % items.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      targetIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      targetIdx = items.length - 1;
    }
    if (targetIdx !== null) {
      const target = items[targetIdx];
      if (target) handleSelect(target.id, targetIdx);
    }
  };

  return (
    <div
      className={`k19-nav-root ${className}`.trim()}
      data-k19-navbar=""
      data-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <svg className="k19-nav-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-nav-shell">
        <nav className="k19-nav-dock" aria-label="松烟斋主导航">
          <div className="k19-nav-brand">
            <span className="k19-nav-seal" aria-hidden="true">
              {sealChar}
            </span>
            <span className="k19-nav-brand-name">{brand}</span>
          </div>

          <div className="k19-nav-track" ref={trackRef}>
            <span
              className="k19-nav-indicator"
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                opacity: indicator.ready ? 1 : 0,
              }}
            />
            {items.map((item, idx) => {
              const isCurrent = item.id === activeItem?.id;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    btnRefs.current[idx] = node;
                  }}
                  type="button"
                  className="k19-nav-item"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => handleSelect(item.id)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k19-nav-glyph" aria-hidden="true">
                    {item.glyph}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="k19-nav-toggle"
            aria-pressed={compact}
            aria-label="切换导航卷轴收展态"
            onClick={() => setCompact((prev) => !prev)}
          >
            <span>{compact ? '展卷' : '收卷'}</span>
          </button>
        </nav>

        {activeItem && (
          <div className="k19-nav-folio" role="status" aria-live="polite">
            <div className="k19-nav-folio-main">
              <span className="k19-nav-folio-kicker">
                <span className="k19-nav-folio-dot" aria-hidden="true" />
                <span>当前展卷</span>
              </span>
              <h3 className="k19-nav-folio-title">{activeItem.title}</h3>
              <p className="k19-nav-folio-desc">{activeItem.description}</p>
              <div className="k19-nav-folio-meta">
                <span>{activeItem.code}</span>
                <span>{compact ? '卷态：袖珍收卷' : '卷态：舒展'}</span>
              </div>
            </div>
            <span className="k19-nav-vtag">{activeItem.verticalTag}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default NavbarDock;
