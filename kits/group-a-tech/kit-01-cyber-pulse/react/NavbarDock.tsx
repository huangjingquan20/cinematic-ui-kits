import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface NavbarDockItem {
  id: string;
  label: string;
  latency: string;
}

export interface NavbarDockProps {
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  brand?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'core', label: '核心架构', latency: '12ms' },
  { id: 'matrix', label: '算力矩阵', latency: '0.42ms' },
  { id: 'pricing', label: '规格定价', latency: '8ms' },
  { id: 'docs', label: '遥测文档', latency: '15ms' },
];

const STYLES = `
.k01-root[data-k01-r-navbar],
.k01-root[data-k01-r-navbar] *,
.k01-root[data-k01-r-navbar] *::before,
.k01-root[data-k01-r-navbar] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-navbar] {
  --k01-bg: #070b14;
  --k01-surface: #0f172a;
  --k01-accent: #22d3ee;
  --k01-accent-alt: #a855f7;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-success: #34d399;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --k01-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-nav-deck {
  position: relative;
  width: 100%;
  max-width: 540px;
  padding: 20px 16px 16px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(280px circle at 20% -15%, rgba(34, 211, 238, 0.16), transparent 62%),
    radial-gradient(240px circle at 85% 115%, rgba(168, 85, 247, 0.18), transparent 60%),
    linear-gradient(rgba(34, 211, 238, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(7, 11, 20, 0.99) 100%);
  background-size: auto, auto, 24px 24px, 24px 24px, auto;
  box-shadow: 0 20px 44px rgba(2, 6, 23, 0.65), inset 0 1px 0 rgba(34, 211, 238, 0.28);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  overflow: hidden;
}
.k01-nav-deck::before {
  content: "";
  position: absolute;
  top: 0;
  left: 16%;
  right: 16%;
  height: 1px;
  background: linear-gradient(90deg, transparent, #22d3ee, #a855f7, transparent);
  opacity: 0.85;
  pointer-events: none;
}
.k01-nav-hud {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k01-font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--k01-muted);
  padding: 0 4px;
}
.k01-nav-hud-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #bae6fd;
}
.k01-nav-dot {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--k01-success);
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.85);
}
.k01-nav-dot::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 999px;
  border: 1px solid rgba(52, 211, 153, 0.7);
  animation: k01-dock-ping 2.1s var(--k01-ease-out) infinite;
}
.k01-dock {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 6px 8px;
  border-radius: 999px;
  background: rgba(7, 11, 20, 0.86);
  border: 1px solid rgba(34, 211, 238, 0.34);
  box-shadow: 0 10px 30px rgba(2, 6, 23, 0.72), 0 0 22px rgba(34, 211, 238, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: padding 0.28s var(--k01-ease-out), gap 0.28s var(--k01-ease-out), border-color 0.24s ease;
}
.k01-dock--compact {
  padding: 4px 6px;
  gap: 4px;
  border-color: rgba(168, 85, 247, 0.48);
  box-shadow: 0 8px 24px rgba(2, 6, 23, 0.76), 0 0 20px rgba(168, 85, 247, 0.2);
}
.k01-dock-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0 8px 0 6px;
  flex-shrink: 0;
}
.k01-dock-core {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.24), rgba(168, 85, 247, 0.28));
  border: 1px solid rgba(34, 211, 238, 0.45);
  color: var(--k01-accent);
}
.k01-dock-wordmark {
  font-family: var(--k01-font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--k01-text);
  white-space: nowrap;
  max-width: 68px;
  opacity: 1;
  overflow: hidden;
  transition: max-width 0.26s var(--k01-ease-out), opacity 0.2s ease, margin 0.26s ease;
}
.k01-dock--compact .k01-dock-wordmark {
  max-width: 0;
  opacity: 0;
  margin-left: -4px;
}
.k01-dock-list {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.12);
}
.k01-dock-pill {
  position: absolute;
  top: 2px;
  left: 0;
  height: calc(100% - 4px);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.26), rgba(168, 85, 247, 0.3));
  border: 1px solid rgba(34, 211, 238, 0.62);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transition: transform 0.34s var(--k01-ease-spring), width 0.3s var(--k01-ease-out);
  pointer-events: none;
  z-index: 0;
}
.k01-dock-pill::after {
  content: "";
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, #22d3ee, #a855f7, transparent);
}
.k01-dock-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k01-muted);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  padding: 8px 11px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.2s ease, padding 0.26s var(--k01-ease-out);
}
.k01-dock--compact .k01-dock-item {
  padding: 7px 8px;
  font-size: 12px;
}
.k01-dock-item:hover {
  color: var(--k01-text);
}
.k01-dock-item[aria-current="page"] {
  color: #ffffff;
  text-shadow: 0 0 12px rgba(34, 211, 238, 0.55);
}
.k01-dock-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.32);
  background: rgba(15, 23, 42, 0.9);
  color: #bae6fd;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s var(--k01-ease-spring);
}
.k01-dock-toggle:hover {
  background: rgba(34, 211, 238, 0.14);
  border-color: rgba(34, 211, 238, 0.65);
}
.k01-dock-toggle:active {
  transform: scale(0.95);
}
.k01-dock-status {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 13px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(30, 41, 59, 0.95);
  font-size: 12px;
  color: var(--k01-muted);
}
.k01-dock-status strong {
  color: var(--k01-accent);
  font-weight: 600;
}
.k01-dock-latency {
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 11px;
  color: var(--k01-success);
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.28);
  white-space: nowrap;
}
.k01-root[data-k01-r-navbar] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-dock-ping {
  0% { transform: scale(0.9); opacity: 0.85; }
  70% { transform: scale(2.1); opacity: 0; }
  100% { transform: scale(2.1); opacity: 0; }
}
@media (max-width: 560px) {
  .k01-root[data-k01-r-navbar] { padding: 12px; }
  .k01-nav-deck { padding: 16px 10px 14px; }
  .k01-dock { padding: 5px 6px; gap: 5px; }
  .k01-dock-brand { padding: 0 2px; }
  .k01-dock-wordmark { display: none; }
  .k01-dock-item { padding: 7px 8px; font-size: 12px; }
  .k01-dock-toggle { padding: 6px 8px; }
  .k01-dock-toggle-label { display: none; }
}
@media (max-width: 420px) {
  .k01-root[data-k01-r-navbar] { padding: 10px 8px; }
  .k01-nav-deck { padding: 14px 8px 12px; gap: 10px; }
  .k01-dock { padding: 4px 5px; gap: 4px; }
  .k01-dock-brand { padding: 0; }
  .k01-dock-core { width: 20px; height: 20px; }
  .k01-dock-list { gap: 1px; }
  .k01-dock-item,
  .k01-dock--compact .k01-dock-item { padding: 6px 5px; font-size: 11px; }
  .k01-dock-toggle { padding: 5px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .k01-nav-dot::after { animation: none; opacity: 0; }
  .k01-dock, .k01-dock-pill, .k01-dock-wordmark, .k01-dock-item, .k01-dock-toggle { transition: none; }
}
`;

export function NavbarDock({
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  brand = 'AETHER',
  onSelect,
  className = '',
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = useState<string>(defaultActiveId ?? safeItems[0].id);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    safeItems.findIndex((item) => item.id === activeId)
  );
  const activeItem = safeItems[activeIdx] ?? safeItems[0];

  const syncPill = useCallback(() => {
    const target = btnRefs.current[activeIdx];
    if (!target) return;
    setPillStyle({ left: target.offsetLeft, width: target.offsetWidth });
  }, [activeIdx]);

  useLayoutEffect(() => {
    syncPill();
  }, [syncPill, compact]);

  useEffect(() => {
    const id = window.setTimeout(() => syncPill(), 280);
    return () => window.clearTimeout(id);
  }, [compact, syncPill]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncPill());
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [syncPill]);

  const selectIndex = (idx: number, focusTarget: boolean) => {
    const nextIdx = (idx + safeItems.length) % safeItems.length;
    const nextItem = safeItems[nextIdx];
    if (!nextItem) return;
    setActiveId(nextItem.id);
    onSelect?.(nextItem.id);
    if (focusTarget) btnRefs.current[nextIdx]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex(activeIdx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex(activeIdx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(safeItems.length - 1, true);
    }
  };

  const handleToggleCompact = () => {
    setCompact((prev) => !prev);
  };

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-navbar="">
      <style>{STYLES}</style>
      <div className="k01-nav-deck">
        <div className="k01-nav-hud">
          <span className="k01-nav-hud-tag">
            <span className="k01-nav-dot" aria-hidden="true" />
            AETHER-X1 · PLASMA DOCK
          </span>
          <span>{compact ? '紧凑灵动岛' : '展开模式'}</span>
        </div>

        <nav className={`k01-dock${compact ? ' k01-dock--compact' : ''}`} aria-label="赛博灵动主导航">
          <div className="k01-dock-brand">
            <span className="k01-dock-core" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="8" cy="8" r="2.2" fill="currentColor" />
              </svg>
            </span>
            <span className="k01-dock-wordmark">{brand}</span>
          </div>

          <div className="k01-dock-list" ref={listRef}>
            <span
              className="k01-dock-pill"
              aria-hidden="true"
              style={{
                width: `${pillStyle.width}px`,
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
              }}
            />
            {safeItems.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k01-dock-item"
                aria-current={item.id === activeItem.id ? 'page' : undefined}
                onClick={() => selectIndex(idx, false)}
                onKeyDown={handleKeyDown}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="k01-dock-toggle"
            aria-expanded={!compact}
            aria-label="切换灵动岛展开或紧凑模式"
            onClick={handleToggleCompact}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M5.5 3.5L2.5 8L5.5 12.5M10.5 3.5L13.5 8L10.5 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="k01-dock-toggle-label">{compact ? '展开' : '紧凑'}</span>
          </button>
        </nav>

        <div className="k01-dock-status" role="status" aria-live="polite">
          <span>
            当前通道：<strong>{activeItem.label}</strong> · 状态：同步正常
          </span>
          <span className="k01-dock-latency">延迟 {activeItem.latency}</span>
        </div>
      </div>
    </div>
  );
}

export default NavbarDock;
