import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface NavbarDockItem {
  id: string;
  label: string;
  shortcut: string;
  meta: string;
}

export interface NavbarDockProps {
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  workspaceName?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'inbox', label: '收件箱', shortcut: 'G I', meta: '4 条未读提及' },
  { id: 'issues', label: '议题', shortcut: 'G T', meta: '12 项待处理' },
  { id: 'cycles', label: '周期', shortcut: 'G C', meta: '迭代 #18 · 74%' },
  { id: 'roadmap', label: '路线图', shortcut: 'G R', meta: 'Q3 里程碑同步' },
];

const STYLES = `
.k02-root[data-k02-r-nav],
.k02-root[data-k02-r-nav] *,
.k02-root[data-k02-r-nav] *::before,
.k02-root[data-k02-r-nav] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-nav] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-nav-frame {
  width: 100%;
  max-width: 556px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 10px;
  min-height: 46px;
  background: var(--k02-surface);
  border-bottom: 1px solid var(--k02-hairline);
}
.k02-nav-ws {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 7px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline);
  background: rgba(255, 255, 255, 0.03);
  flex-shrink: 0;
}
.k02-nav-ws-name { font-size: 12px; font-weight: 600; color: var(--k02-text); white-space: nowrap; }
.k02-nav-frame[data-k02-compact="1"] .k02-nav-ws-name { display: none; }
.k02-nav-rail { position: relative; display: inline-flex; align-items: stretch; height: 46px; gap: 2px; }
.k02-nav-indicator {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 1.5px;
  background: linear-gradient(90deg, var(--k02-accent), var(--k02-accent-soft));
  transition: transform 0.22s var(--k02-ease), width 0.22s var(--k02-ease);
  pointer-events: none;
}
.k02-nav-tab {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  padding: 0 9px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.16s ease, background 0.16s ease;
}
.k02-nav-frame[data-k02-compact="1"] .k02-nav-tab { padding: 0 7px; font-size: 12px; }
.k02-nav-tab:hover { color: var(--k02-text); background: rgba(255, 255, 255, 0.03); }
.k02-nav-tab[aria-current="page"] { color: var(--k02-text); background: rgba(255, 255, 255, 0.045); }
.k02-nav-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 17px;
  padding: 0 4px;
  border-radius: 4px;
  font-family: var(--k02-font-mono);
  font-size: 9.5px;
  color: var(--k02-text-3);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.k02-nav-frame[data-k02-compact="1"] .k02-nav-kbd { display: none; }
.k02-nav-utils { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k02-nav-util-btn {
  appearance: none;
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface-2);
  color: var(--k02-text-2);
  font-family: var(--k02-font-mono);
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
}
.k02-nav-util-btn:hover { color: var(--k02-text); border-color: rgba(129, 140, 248, 0.45); }
.k02-nav-util-btn[aria-expanded="true"],
.k02-nav-util-btn[aria-pressed="true"] {
  color: var(--k02-accent-soft);
  border-color: rgba(129, 140, 248, 0.45);
  background: rgba(129, 140, 248, 0.12);
}
.k02-nav-cmdstrip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 9px 12px;
  background: #101015;
  border-bottom: 1px solid var(--k02-hairline);
}
.k02-nav-cmdlist { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.k02-nav-cmditem {
  appearance: none;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline);
  background: var(--k02-surface);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
}
.k02-nav-cmditem:hover { color: var(--k02-text); border-color: rgba(129, 140, 248, 0.4); }
.k02-nav-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  font-size: 11.5px;
  color: var(--k02-text-2);
}
.k02-nav-footer strong { color: var(--k02-text); font-weight: 600; }
.k02-nav-ver { font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); }
.k02-root[data-k02-r-nav] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@media (max-width: 560px) {
  .k02-nav-bar { padding: 0 8px; gap: 6px; }
  .k02-nav-ws { padding: 4px 6px; }
  .k02-nav-tab .k02-nav-kbd { display: none; }
  .k02-nav-ws-name { display: none; }
  .k02-nav-tab { padding: 0 8px; font-size: 12px; }
  .k02-nav-utils { gap: 5px; }
}
@media (max-width: 410px) {
  .k02-root[data-k02-r-nav] { padding: 10px 8px; }
  .k02-nav-bar { padding: 0 6px; gap: 4px; }
  .k02-nav-ws { padding: 4px 5px; }
  .k02-nav-tab,
  .k02-nav-frame[data-k02-compact="1"] .k02-nav-tab { padding: 0 6px; font-size: 11.5px; }
  .k02-nav-utils { gap: 4px; }
  .k02-nav-util-btn { padding: 0 6px; font-size: 10.5px; }
}
@media (prefers-reduced-motion: reduce) { .k02-nav-indicator, .k02-nav-tab, .k02-nav-util-btn { transition: none; } }
`;

export function NavbarDock({
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  workspaceName = '棱线',
  onSelect,
  className = '',
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = useState(defaultActiveId ?? safeItems[0].id);
  const [compact, setCompact] = useState(defaultCompact);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [line, setLine] = useState({ left: 0, width: 0 });
  const railRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdx = Math.max(
    0,
    safeItems.findIndex((item) => item.id === activeId)
  );
  const activeItem = safeItems[activeIdx] ?? safeItems[0];

  const syncLine = useCallback(() => {
    const el = tabRefs.current[activeIdx];
    if (!el) return;
    setLine({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeIdx]);

  useLayoutEffect(() => {
    syncLine();
  }, [syncLine, compact]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncLine());
    ro.observe(rail);
    return () => ro.disconnect();
  }, [syncLine]);

  useEffect(() => {
    if (!cmdOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setCmdOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cmdOpen]);

  const selectIdx = (idx: number, focusTarget: boolean) => {
    const nextIdx = (idx + safeItems.length) % safeItems.length;
    const nextItem = safeItems[nextIdx];
    if (!nextItem) return;
    setActiveId(nextItem.id);
    onSelect?.(nextItem.id);
    if (focusTarget) tabRefs.current[nextIdx]?.focus();
  };

  const jumpToRoute = (targetId: string) => {
    const idx = safeItems.findIndex((item) => item.id === targetId);
    if (idx >= 0) {
      selectIdx(idx, false);
    } else {
      setActiveId(targetId);
      onSelect?.(targetId);
    }
    setCmdOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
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

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-nav="">
      <style>{STYLES}</style>
      <div className="k02-nav-frame" data-k02-compact={compact ? '1' : '0'}>
        <nav className="k02-nav-bar" aria-label="棱线工作台极细指令栏">
          <div className="k02-nav-ws">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="12" height="12" rx="3" stroke="#c7d2fe" strokeWidth="1.3" />
              <path d="M5 11L11 5M5 7.5L7.5 5M8.5 11L11 8.5" stroke="#818cf8" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <span className="k02-nav-ws-name">{workspaceName}</span>
          </div>

          <div className="k02-nav-rail" ref={railRef}>
            <span
              className="k02-nav-indicator"
              aria-hidden="true"
              style={{ width: `${line.width}px`, transform: `translate3d(${line.left}px, 0, 0)` }}
            />
            {safeItems.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                className="k02-nav-tab"
                aria-current={item.id === activeItem.id ? 'page' : undefined}
                onClick={() => selectIdx(idx, false)}
                onKeyDown={handleKeyDown}
              >
                <span>{item.label}</span>
                <kbd className="k02-nav-kbd">{item.shortcut}</kbd>
              </button>
            ))}
          </div>

          <div className="k02-nav-utils">
            <button
              type="button"
              className="k02-nav-util-btn"
              aria-expanded={cmdOpen}
              aria-label="展开或收起快捷指令面板"
              onClick={() => setCmdOpen((o) => !o)}
            >
              ⌘K
            </button>
            <button
              type="button"
              className="k02-nav-util-btn"
              aria-pressed={compact}
              aria-label="切换导航栏精简密度"
              onClick={() => setCompact((c) => !c)}
            >
              {compact ? '展开' : '精简'}
            </button>
          </div>
        </nav>

        {cmdOpen && (
          <div className="k02-nav-cmdstrip">
            <div className="k02-nav-cmdlist" role="group" aria-label="快捷跳转指令">
              <button
                type="button"
                className="k02-nav-cmditem"
                onClick={() => jumpToRoute('issues')}
              >
                新建议题 LIN-409
              </button>
              <button
                type="button"
                className="k02-nav-cmditem"
                onClick={() => jumpToRoute('cycles')}
              >
                切换当前周期
              </button>
              <button
                type="button"
                className="k02-nav-cmditem"
                onClick={() => jumpToRoute('roadmap')}
              >
                查看发布路线
              </button>
            </div>
            <span className="k02-nav-ver">按 Esc 关闭</span>
          </div>
        )}

        <div className="k02-nav-footer" role="status" aria-live="polite">
          <span>
            当前视图：<strong>{activeItem.label}</strong> · {activeItem.meta}
          </span>
          <span className="k02-nav-ver">LIN-WS · v2.4.0</span>
        </div>
      </div>
    </div>
  );
}

export default NavbarDock;
