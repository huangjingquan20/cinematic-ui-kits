import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface SalonNavItem {
  id: string;
  label: string;
  caption: string;
}

export interface ScentPreludeNote {
  tier: string;
  value: string;
}

export interface NavbarDockProps {
  brand?: string;
  items?: SalonNavItem[];
  notes?: ScentPreludeNote[];
  defaultActiveIndex?: number;
  defaultNotesOpen?: boolean;
  onSelect?: (item: SalonNavItem, index: number) => void;
}

const DEFAULT_ITEMS: SalonNavItem[] = [
  { id: 'salon', label: '沙龙', caption: '格拉斯私享沙龙 · 预约品香' },
  { id: 'extrait', label: '香精', caption: '32% 高浓度纯香精 · 静置陈酿' },
  { id: 'coffret', label: '礼匣', caption: '梅紫丝绒手裱礼匣 · 定制内衬' },
  { id: 'gilding', label: '烫金', caption: '24K 香槟金箔私印 · 蜡封落款' },
];

const DEFAULT_NOTES: ScentPreludeNote[] = [
  { tier: 'TOP · 前调', value: '佛手柑与白桃香槟' },
  { tier: 'HEART · 中调', value: '五月玫瑰与鸢尾脂' },
  { tier: 'BASE · 尾调', value: '丝绒檀香与安息香' },
];

const STYLES = `
.k11-nav-root {
  position: relative;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 50% 0%, rgba(231, 207, 164, 0.12), transparent 64%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.45), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-nav-root *, .k11-nav-root *::before, .k11-nav-root *::after {
  box-sizing: border-box;
}
.k11-nav-frame {
  border: 1px dashed rgba(231, 207, 164, 0.28);
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k11-nav-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.k11-nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k11-nav-bow {
  width: 22px;
  height: 16px;
  flex-shrink: 0;
  color: var(--k11-accent, #e7cfa4);
}
.k11-nav-title {
  font-family: var(--k11-serif, 'Baskerville', 'Palatino Linotype', 'Songti SC', Georgia, serif);
  font-size: 13px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
  white-space: nowrap;
}
.k11-nav-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(231, 207, 164, 0.34);
  background-color: var(--k11-surface-elevated, #33252d);
  color: var(--k11-text, #f8f1e9);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: border-color 0.32s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.32s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    transform 0.24s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-nav-toggle:hover {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: #3d2c36;
}
.k11-nav-toggle:active {
  transform: scale(0.97);
}
.k11-nav-toggle:focus-visible,
.k11-nav-item:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-nav-caret {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid var(--k11-accent, #e7cfa4);
  border-bottom: 1.5px solid var(--k11-accent, #e7cfa4);
  transform: translateY(-1px) rotate(45deg);
  transition: transform 0.34s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-nav-toggle[aria-expanded='true'] .k11-nav-caret {
  transform: translateY(2px) rotate(225deg);
}
.k11-nav-rail {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid var(--k11-border, #45333d);
  width: 100%;
  min-width: 0;
}
.k11-nav-capsule {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(231, 207, 164, 0.24), rgba(246, 231, 200, 0.12));
  border: 1px solid rgba(231, 207, 164, 0.56);
  box-shadow: 0 4px 14px rgba(231, 207, 164, 0.14), inset 0 1px 0 rgba(248, 241, 233, 0.2);
  pointer-events: none;
  transition: transform 0.38s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    width 0.38s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    opacity 0.24s ease;
}
.k11-nav-item {
  position: relative;
  z-index: 1;
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  border: none;
  background-color: transparent;
  color: var(--k11-muted, #c2adb4);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.06em;
  padding: 8px 6px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    transform 0.22s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-nav-item:hover {
  color: var(--k11-text, #f8f1e9);
}
.k11-nav-item:active {
  transform: scale(0.97);
}
.k11-nav-item[aria-current='page'] {
  color: var(--k11-accent-bright, #f6e7c8);
  font-weight: 600;
}
.k11-nav-notes-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.38s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-nav-notes-wrap[data-open='true'] {
  grid-template-rows: 1fr;
}
.k11-nav-notes-inner {
  overflow: hidden;
  min-height: 0;
}
.k11-nav-notes-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(231, 207, 164, 0.16);
}
.k11-nav-note-pill {
  padding: 7px 9px;
  border-radius: 10px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid var(--k11-border, #45333d);
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.k11-nav-note-tier {
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-nav-note-val {
  font-size: 12px;
  color: var(--k11-text, #f8f1e9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k11-nav-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
}
.k11-nav-status {
  color: var(--k11-accent, #e7cfa4);
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
}
@media (max-width: 440px) {
  .k11-nav-root { padding: 10px; }
  .k11-nav-frame { padding: 10px; }
  .k11-nav-item { font-size: 12px; padding: 7px 4px; }
  .k11-nav-notes-bar { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-nav-root *, .k11-nav-root *::before, .k11-nav-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function normalizeIndex(raw: number | undefined, length: number, fallback: number): number {
  if (length <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return Math.min(Math.max(0, fallback), length - 1);
  }
  return Math.min(Math.max(0, Math.trunc(raw)), length - 1);
}

export function NavbarDock({
  brand = 'MAISON SOLÉA · GRASSE',
  items,
  notes,
  defaultActiveIndex = 0,
  defaultNotesOpen = false,
  onSelect,
}: NavbarDockProps = {}) {
  const safeItems = items && items.length > 0 ? items : DEFAULT_ITEMS;
  const safeNotes = notes && notes.length > 0 ? notes : DEFAULT_NOTES;

  const [activeIndex, setActiveIndex] = useState(() =>
    normalizeIndex(defaultActiveIndex, safeItems.length, 0),
  );
  const [notesOpen, setNotesOpen] = useState(Boolean(defaultNotesOpen));
  const [capsuleStyle, setCapsuleStyle] = useState({ left: 0, width: 0, ready: false });

  const panelId = useId();
  const railRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const boundedIndex = Math.min(Math.max(0, activeIndex), safeItems.length - 1);
  const activeItem = safeItems[boundedIndex] ?? safeItems[0];

  const measureCapsule = useCallback(() => {
    const btn = itemRefs.current[boundedIndex];
    if (!btn) return;
    setCapsuleStyle({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
  }, [boundedIndex]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measureCapsule();
    });
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [measureCapsule, safeItems.length, notesOpen]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        measureCapsule();
      });
    });
    ro.observe(rail);
    return () => {
      ro.disconnect();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [measureCapsule]);

  const selectIndex = (nextIdx: number, moveFocus: boolean) => {
    const wrapped = ((nextIdx % safeItems.length) + safeItems.length) % safeItems.length;
    setActiveIndex(wrapped);
    const targetItem = safeItems[wrapped];
    if (targetItem) onSelect?.(targetItem, wrapped);
    if (moveFocus) {
      itemRefs.current[wrapped]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      selectIndex(boundedIndex + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      selectIndex(boundedIndex - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      selectIndex(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      selectIndex(safeItems.length - 1, true);
    }
  };

  return (
    <div className="k11-nav-root">
      <style>{STYLES}</style>
      <div className="k11-nav-frame">
        <div className="k11-nav-top">
          <div className="k11-nav-brand">
            <svg className="k11-nav-bow" viewBox="0 0 28 20" fill="none" aria-hidden="true">
              <path d="M14 10C10.5 5 4.2 3.6 2.8 7.4C1.6 10.8 6.4 13.6 14 10Z" stroke="currentColor" strokeWidth="1.35" />
              <path d="M14 10C17.5 5 23.8 3.6 25.2 7.4C26.4 10.8 21.6 13.6 14 10Z" stroke="currentColor" strokeWidth="1.35" />
              <path d="M14 10L9.8 18M14 10L18.2 18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="14" cy="10" r="2.1" fill="currentColor" />
            </svg>
            <span className="k11-nav-title">{brand}</span>
          </div>
          <button
            type="button"
            className="k11-nav-toggle"
            aria-expanded={notesOpen}
            aria-controls={panelId}
            onClick={() => setNotesOpen((prev) => !prev)}
          >
            <span>香调序幕</span>
            <span className="k11-nav-caret" aria-hidden="true" />
          </button>
        </div>

        <nav className="k11-nav-rail" aria-label="香氛沙龙导航" ref={railRef}>
          <span
            className="k11-nav-capsule"
            aria-hidden="true"
            style={{
              width: `${capsuleStyle.width}px`,
              transform: `translate3d(${capsuleStyle.left}px, 0, 0)`,
              opacity: capsuleStyle.ready ? 1 : 0,
            }}
          />
          {safeItems.map((item, idx) => {
            const isCurrent = idx === boundedIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                className="k11-nav-item"
                aria-current={isCurrent ? 'page' : undefined}
                tabIndex={isCurrent ? 0 : -1}
                onClick={() => selectIndex(idx, false)}
                onKeyDown={handleKeyDown}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="k11-nav-notes-wrap" id={panelId} data-open={String(notesOpen)}>
          <div className="k11-nav-notes-inner">
            <div className="k11-nav-notes-bar">
              {safeNotes.map((note) => (
                <div className="k11-nav-note-pill" key={note.tier}>
                  <span className="k11-nav-note-tier">{note.tier}</span>
                  <span className="k11-nav-note-val">{note.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="k11-nav-footer">
          <span>当前篇章</span>
          <span className="k11-nav-status" aria-live="polite">
            {activeItem ? activeItem.caption : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

export default NavbarDock;
