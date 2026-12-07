import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface FilmNavItem {
  id: string;
  num: string;
  label: string;
  frame: string;
  status: string;
  spec: string;
}

export interface NavbarDockProps {
  items?: FilmNavItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  brandCode?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: FilmNavItem[] = [
  {
    id: 'rolls',
    num: '01',
    label: '胶卷',
    frame: '01A',
    status: '正在预览：01 胶卷 · Kodak Vision3 5219 500T 电影卷',
    spec: 'ISO 500 · 36 EXP',
  },
  {
    id: 'lab',
    num: '02',
    label: '冲扫',
    frame: '02A',
    status: '正在预览：02 冲扫 · ECN-2 原厂除碳与 6K 哈苏精扫',
    spec: '41.1°C · ECN-2',
  },
  {
    id: 'darkroom',
    num: '03',
    label: '暗房',
    frame: '03A',
    status: '正在预览：03 暗房 · 巴莱塔相纸手工银盐放大',
    spec: '8×10 · SAFELIGHT',
  },
  {
    id: 'samples',
    num: '04',
    label: '样片',
    frame: '04A',
    status: '正在预览：04 样片 · Kodak 2383 暖调电影印相集',
    spec: '2383 LUT · 1.85:1',
  },
];

const STYLES = `
.k20-nav-root,
.k20-nav-root *,
.k20-nav-root *::before,
.k20-nav-root *::after {
  box-sizing: border-box;
}
.k20-nav-root {
  position: relative;
  width: 100%;
  max-width: 550px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.22));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-nav-sprocket {
  height: 13px;
  width: 100%;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(180deg, #0d0b0a 0 2.5px, transparent 2.5px 10.5px, #0d0b0a 10.5px 13px),
    repeating-linear-gradient(90deg, transparent 0 6px, #241e19 6px 14px, transparent 14px 22px);
  border-bottom: 1px solid rgba(232, 156, 74, 0.16);
}
.k20-nav-sprocket-bot {
  border-bottom: 0;
  border-top: 1px solid rgba(232, 156, 74, 0.16);
}
.k20-nav-rebate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-bottom: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  font-variant-numeric: tabular-nums;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.38);
}
.k20-nav-body {
  padding: 12px;
  background:
    radial-gradient(100% 100% at 50% 0%, rgba(245, 158, 11, 0.08), transparent 65%),
    var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k20-dock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-sm, 4px);
  width: 100%;
  margin: 0 auto;
  transition: max-width 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1)),
    padding 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k20-nav-root[data-compact="true"] .k20-dock {
  max-width: 340px;
  padding: 5px 6px;
}
.k20-nav-rail {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1 1 auto;
  min-width: 0;
}
.k20-nav-bracket {
  position: absolute;
  top: 1px;
  bottom: 1px;
  left: 0;
  background: linear-gradient(180deg, rgba(245, 158, 11, 0.18), rgba(201, 64, 48, 0.1));
  border-radius: 3px;
  pointer-events: none;
  transition: transform 260ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    width 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1)),
    opacity 160ms ease;
}
.k20-nav-bracket::before,
.k20-nav-bracket::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 3px;
  pointer-events: none;
}
.k20-nav-bracket::before {
  border-top: 1.5px solid var(--k20-halation, #f59e0b);
  border-bottom: 1.5px solid var(--k20-halation, #f59e0b);
  clip-path: polygon(0 0, 10px 0, 10px 100%, 0 100%, 0 0, calc(100% - 10px) 0, 100% 0, 100% 100%, calc(100% - 10px) 100%, calc(100% - 10px) 0);
}
.k20-nav-bracket::after {
  border: 1px solid rgba(232, 156, 74, 0.48);
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.25);
}
.k20-nav-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k20-text-muted, #b5a28f);
  padding: 7px 9px;
  border-radius: 3px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: 1 1 0;
  min-width: 0;
  white-space: nowrap;
  transition: color 180ms ease;
}
.k20-nav-item:hover,
.k20-nav-item[aria-current="page"] {
  color: var(--k20-text, #f3e9dc);
}
.k20-nav-num {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k20-accent, #e89c4a);
  font-variant-numeric: tabular-nums;
}
.k20-nav-text {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.k20-nav-root[data-compact="true"] .k20-nav-text {
  display: none;
}
.k20-nav-mode {
  appearance: none;
  flex-shrink: 0;
  padding: 6px 9px;
  background: var(--k20-surface, #211c18);
  color: var(--k20-accent, #e89c4a);
  border: 1px solid rgba(200, 155, 84, 0.45);
  border-radius: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k20-nav-mode:hover {
  background: var(--k20-surface-hi, #2a231e);
}
.k20-nav-mode[aria-pressed="true"] {
  background: var(--k20-safelight, #c94030);
  border-color: var(--k20-safelight, #c94030);
  color: var(--k20-text, #f3e9dc);
}
.k20-nav-mode:active {
  transform: translateY(1px) scale(0.97);
}
.k20-nav-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  border-left: 2px solid var(--k20-accent, #e89c4a);
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 12px;
  color: var(--k20-text, #f3e9dc);
}
.k20-nav-hud-tag {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k20-text-muted, #b5a28f);
  flex-shrink: 0;
}
.k20-nav-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (max-width: 400px) {
  .k20-nav-item { padding: 6px 5px; gap: 3px; }
  .k20-nav-text { font-size: 11.5px; }
  .k20-nav-mode { padding: 5px 7px; }
}
@media (prefers-reduced-motion: reduce) {
  .k20-nav-root *,
  .k20-nav-root *::before,
  .k20-nav-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function NavbarDock({
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  brandCode = 'ANFANG LAB · 35MM',
  onSelect,
  className = '',
}: NavbarDockProps) {
  const [activeId, setActiveId] = useState<string>(defaultActiveId ?? items[0]?.id ?? '');
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [bracket, setBracket] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const railRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIdx = Math.max(
    0,
    items.findIndex((i) => i.id === activeId)
  );
  const activeItem = items[activeIdx] ?? items[0];

  const syncBracket = useCallback(() => {
    const el = btnRefs.current[activeIdx];
    if (!el) return;
    setBracket({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [activeIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncBracket);
    const tid = window.setTimeout(syncBracket, 270);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && railRef.current) {
      ro = new ResizeObserver(syncBracket);
      ro.observe(railRef.current);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tid);
      if (ro) ro.disconnect();
    };
  }, [syncBracket, compact, items]);

  const choose = (id: string, focusIdx?: number) => {
    setActiveId(id);
    onSelect?.(id);
    if (typeof focusIdx === 'number') btnRefs.current[focusIdx]?.focus();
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
      if (target) choose(target.id, targetIdx);
    }
  };

  return (
    <div
      className={`k20-nav-root ${className}`.trim()}
      data-k20-navbar=""
      data-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k20-nav-sprocket" aria-hidden="true" />
      <div className="k20-nav-rebate">
        <span>{brandCode}</span>
        <span>
          FRAME {activeItem?.frame ?? '01A'} / {String(items.length).padStart(2, '0')} · 500T
        </span>
      </div>

      <div className="k20-nav-body">
        <nav className="k20-dock" aria-label="35mm 胶片观景导航">
          <div className="k20-nav-rail" ref={railRef}>
            <span
              className="k20-nav-bracket"
              aria-hidden="true"
              style={{
                width: `${bracket.width}px`,
                transform: `translate3d(${bracket.left}px, 0, 0)`,
                opacity: bracket.ready ? 1 : 0,
              }}
            />
            {items.map((item, idx) => (
              <button
                key={item.id}
                ref={(node) => {
                  btnRefs.current[idx] = node;
                }}
                type="button"
                className="k20-nav-item"
                aria-current={item.id === activeItem?.id ? 'page' : undefined}
                onClick={() => choose(item.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                <span className="k20-nav-num">{item.num}</span>
                <span className="k20-nav-text">{item.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="k20-nav-mode"
            aria-pressed={compact}
            aria-label="切换紧凑取景模式"
            onClick={() => setCompact((prev) => !prev)}
          >
            <span>{compact ? '标准' : '紧凑'}</span>
          </button>
        </nav>

        {activeItem && (
          <div className="k20-nav-hud" role="status" aria-live="polite">
            <span>{activeItem.status}</span>
            <span className="k20-nav-hud-tag">{activeItem.spec}</span>
          </div>
        )}
      </div>

      <div className="k20-nav-sprocket k20-nav-sprocket-bot" aria-hidden="true" />
    </div>
  );
}

export default NavbarDock;
