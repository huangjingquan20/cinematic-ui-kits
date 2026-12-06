import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ClayNavItem {
  label: string;
  title: string;
  desc: string;
  chip: string;
}

export interface NavbarDockProps {
  brand?: string;
  items?: ClayNavItem[];
  initialIndex?: number;
  className?: string;
  onSelect?: (index: number, item: ClayNavItem) => void;
}

const DEFAULT_ITEMS: ClayNavItem[] = [
  {
    label: '工坊',
    title: '云陶工坊 · 当季手作展厅',
    desc: '低温柔釉软泥器皿，每一件都保留指尖捏塑的暖润弧度。',
    chip: '01 / 展厅',
  },
  {
    label: '扩香',
    title: '云朵扩香 · 无水柔雾系列',
    desc: '24dB 轻音微雾扩散，搭配白茶与雪松植物精油更治愈。',
    chip: '02 / 扩香',
  },
  {
    label: '釉色',
    title: '窑变釉色 · 奶杏珊瑚青苔',
    desc: '1180°C 慢烧温润亚光釉面，不留指纹且触感如奶油软泥。',
    chip: '03 / 釉色',
  },
  {
    label: '礼盒',
    title: '手作礼盒 · 专属泥塑贺卡',
    desc: '定制手绘软泥吊牌与防震陶托礼箱，支持心意赠言包装。',
    chip: '04 / 礼盒',
  },
];

const STYLES = `
.k15-nav-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
[data-canvas-theme="dark"] .k15-nav-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-nav-stage *, .k15-nav-stage *::before, .k15-nav-stage *::after {
  box-sizing: border-box;
}
.k15-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 26px;
  background: var(--k15-surface, #fff9f1);
  border: 1px solid rgba(234, 215, 195, 0.9);
  box-shadow:
    0 10px 20px rgba(105, 62, 44, 0.11),
    inset 0 5px 8px rgba(255, 255, 255, 0.92),
    inset 0 -5px 9px rgba(206, 168, 137, 0.34);
  transition: padding 260ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-nav-stage[data-k15-compact="true"] .k15-nav-bar {
  padding: 6px 8px;
}
.k15-nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px 5px 7px;
  border-radius: 999px;
  background: var(--k15-butter, #fde4a2);
  color: var(--k15-butter-ink, #33201c);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  box-shadow:
    0 5px 10px rgba(150, 104, 42, 0.16),
    inset 0 3px 6px rgba(255, 255, 255, 0.78),
    inset 0 -4px 7px rgba(215, 164, 72, 0.36);
}
.k15-nav-pebble {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--k15-accent-deep, #b8382a);
  box-shadow: inset 0 3px 4px rgba(255, 200, 188, 0.65), inset 0 -3px 5px rgba(84, 18, 12, 0.45);
  display: inline-block;
  flex-shrink: 0;
}
.k15-nav-groove {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: grid;
  padding: 4px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 9px rgba(138, 97, 73, 0.19), inset 0 -3px 6px rgba(255, 255, 255, 0.82);
}
.k15-nav-thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  bottom: 4px;
  border-radius: 999px;
  background: var(--k15-accent, #ff7b6b);
  box-shadow:
    0 6px 12px rgba(184, 56, 42, 0.24),
    inset 0 4px 6px rgba(255, 224, 214, 0.8),
    inset 0 -4px 8px rgba(184, 56, 42, 0.32);
  transition:
    transform 320ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)),
    width 320ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
  pointer-events: none;
}
.k15-nav-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k15-muted, #6e554e);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  padding: 8px 4px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 200ms ease, transform 180ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-nav-item:hover { color: var(--k15-text, #33201c); }
.k15-nav-item:active { transform: scale(0.95); }
.k15-nav-item[aria-current="page"] { color: var(--k15-accent-ink, #2f1c19); }
.k15-nav-item:focus-visible, .k15-nav-modebtn:focus-visible {
  outline: 3px solid var(--k15-focus, #b8382a);
  outline-offset: 2px;
}
.k15-nav-modebtn {
  appearance: none;
  border: 0;
  padding: 8px 11px;
  border-radius: 999px;
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
  white-space: nowrap;
  box-shadow:
    0 6px 12px rgba(30, 70, 49, 0.14),
    inset 0 4px 6px rgba(255, 255, 255, 0.78),
    inset 0 -4px 7px rgba(84, 152, 112, 0.32);
  transition: transform 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), box-shadow 200ms ease;
}
.k15-nav-modebtn:active {
  transform: scale(0.95) translateY(1px);
  box-shadow: 0 2px 5px rgba(30, 70, 49, 0.12), inset 0 4px 7px rgba(72, 134, 98, 0.3);
}
.k15-nav-readout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 22px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 9px rgba(138, 97, 73, 0.15), inset 0 -3px 6px rgba(255, 255, 255, 0.8);
}
.k15-nav-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.k15-nav-title { font-size: 13.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-nav-desc { font-size: 12px; color: var(--k15-muted, #6e554e); line-height: 1.4; }
.k15-nav-chip {
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-accent-deep, #b8382a);
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
  box-shadow:
    0 4px 8px rgba(105, 62, 44, 0.1),
    inset 0 3px 5px rgba(255, 255, 255, 0.92),
    inset 0 -3px 5px rgba(212, 174, 142, 0.34);
}
@media (max-width: 420px) {
  .k15-nav-stage { padding: 12px; border-radius: 24px; gap: 10px; }
  .k15-nav-bar { flex-wrap: wrap; gap: 8px; padding: 8px; border-radius: 22px; }
  .k15-nav-groove { order: 3; flex: 1 0 100%; }
  .k15-nav-item { font-size: 12px; padding: 7px 2px; }
  .k15-nav-readout { padding: 10px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-nav-stage, .k15-nav-stage *, .k15-nav-stage *::before, .k15-nav-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function NavbarDock({
  brand = '云陶',
  items = DEFAULT_ITEMS,
  initialIndex = 0,
  className = '',
  onSelect,
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const clampedInit = Number.isFinite(initialIndex)
    ? Math.max(0, Math.min(safeItems.length - 1, Math.trunc(initialIndex)))
    : 0;
  const [activeIndex, setActiveIndex] = useState(clampedInit);
  const [compact, setCompact] = useState(false);
  const [thumbStyle, setThumbStyle] = useState<{ x: number; w: number } | null>(null);
  const grooveRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentIdx = activeIndex < safeItems.length ? activeIndex : 0;

  useEffect(() => {
    const sync = () => {
      const btn = btnRefs.current[currentIdx];
      if (!btn) return;
      if (btn.offsetWidth > 0) {
        setThumbStyle({ x: btn.offsetLeft - 4, w: btn.offsetWidth });
      }
    };
    const raf = window.requestAnimationFrame(sync);
    const groove = grooveRef.current;
    if (typeof ResizeObserver !== 'undefined' && groove) {
      const ro = new ResizeObserver(sync);
      ro.observe(groove);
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
  }, [currentIdx, compact, safeItems.length]);

  const selectIndex = (idx: number, shouldFocus: boolean) => {
    const next = (idx + safeItems.length) % safeItems.length;
    setActiveIndex(next);
    const chosen = safeItems[next];
    if (chosen && onSelect) onSelect(next, chosen);
    if (shouldFocus) {
      btnRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      selectIndex(currentIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      selectIndex(currentIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      selectIndex(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      selectIndex(safeItems.length - 1, true);
    }
  };

  const current = safeItems[currentIdx] ?? safeItems[0];

  return (
    <div
      className={`k15-nav-stage ${className}`.trim()}
      data-k15-compact={compact ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <nav className="k15-nav-bar" aria-label="云陶工坊导航">
        <span className="k15-nav-brand">
          <span className="k15-nav-pebble" aria-hidden="true" />
          <span>{brand}</span>
        </span>
        <div
          className="k15-nav-groove"
          ref={grooveRef}
          style={{ gridTemplateColumns: `repeat(${safeItems.length}, minmax(0, 1fr))` }}
        >
          <span
            className="k15-nav-thumb"
            aria-hidden="true"
            style={
              thumbStyle
                ? { width: `${thumbStyle.w}px`, transform: `translateX(${thumbStyle.x}px)` }
                : {
                    width: `calc((100% - 8px) / ${safeItems.length})`,
                    transform: `translateX(${currentIdx * 100}%)`,
                  }
            }
          />
          {safeItems.map((item, idx) => (
            <button
              key={`${item.label}-${idx}`}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className="k15-nav-item"
              aria-current={idx === currentIdx ? 'page' : undefined}
              onClick={() => selectIndex(idx, false)}
              onKeyDown={handleKeyDown}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="k15-nav-modebtn"
          aria-pressed={compact}
          onClick={() => setCompact((prev) => !prev)}
        >
          {compact ? '舒展态' : '轻巧态'}
        </button>
      </nav>

      {current ? (
        <div className="k15-nav-readout" aria-live="polite">
          <div className="k15-nav-info">
            <span className="k15-nav-title">{current.title}</span>
            <span className="k15-nav-desc">{current.desc}</span>
          </div>
          <span className="k15-nav-chip">{current.chip}</span>
        </div>
      ) : null}
    </div>
  );
}

export default NavbarDock;
