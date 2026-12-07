import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface AcrylicNavChapter {
  id: string;
  index: string;
  label: string;
  chapter: string;
  spec: string;
}

export interface NavbarDockProps {
  brandTitle?: string;
  brandCode?: string;
  chapters?: AcrylicNavChapter[];
  defaultActiveIndex?: number;
  defaultDepth?: '4mm' | '8mm';
  onChapterChange?: (chapter: AcrylicNavChapter, index: number) => void;
  className?: string;
}

const DEFAULT_CHAPTERS: AcrylicNavChapter[] = [
  { id: 'swatch', index: '01', label: '试片', chapter: '试片档案', spec: 'Ra 0.8μm' },
  { id: 'guide', index: '02', label: '光导', chapter: '光导矩阵', spec: 'nD 1.49' },
  { id: 'relief', index: '03', label: '浮雕', chapter: '浮雕铣槽', spec: '±0.05mm' },
  { id: 'studio', index: '04', label: '工坊', chapter: '工坊定制', spec: 'CNC-5X' },
];

const STYLES = `
.k17-slab-dock-root,
.k17-slab-dock-root *,
.k17-slab-dock-root *::before,
.k17-slab-dock-root *::after {
  box-sizing: border-box;
}
.k17-slab-dock-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0 1px, transparent 1px 7px),
    linear-gradient(158deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    inset -1px -1px 0 rgba(182, 198, 217, 0.55),
    0 4px 0 var(--k17-edge, #c9d6e5),
    0 6px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1), padding 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-slab-dock-root[data-k17-depth="4mm"] {
  padding: 10px 12px;
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.96),
    inset -1px -1px 0 rgba(182, 198, 217, 0.45),
    0 2px 0 var(--k17-edge, #c9d6e5),
    0 3px 0 var(--k17-edge-shadow, #b6c6d9),
    0 8px 18px rgba(24, 34, 52, 0.09);
}
[data-canvas-theme="dark"] .k17-slab-dock-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-slab-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  min-width: 0;
}
.k17-slab-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k17-slab-pin {
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #ffffff 0%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-slab-pin-dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: var(--k17-accent, #4f46e5);
  transform: rotate(45deg);
}
.k17-slab-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-slab-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  color: var(--k17-cyan-etch, #0c627a);
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(12, 98, 122, 0.08);
  border: 1px solid rgba(12, 98, 122, 0.22);
  white-space: nowrap;
}
.k17-slab-depth-btn {
  appearance: none;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-text, #182234);
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-slab-depth-btn:hover {
  border-color: var(--k17-accent, #4f46e5);
}
.k17-slab-depth-btn:active {
  transform: translateY(2px);
  box-shadow: inset 0 1px 2px rgba(24, 34, 52, 0.14);
}
.k17-slab-depth-led {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  background: var(--k17-accent, #4f46e5);
}
.k17-slab-well {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  background: linear-gradient(180deg, #d6e0ec 0%, var(--k17-well, #dde6f0) 100%);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 5px rgba(24, 34, 52, 0.12), inset 0 -1px 0 rgba(255, 255, 255, 0.88);
}
.k17-slab-slider {
  position: absolute;
  top: 4px;
  left: 4px;
  height: calc(100% - 8px);
  border-radius: 8px;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, var(--k17-surface, #f5f8fc) 100%);
  border: 1px solid rgba(79, 70, 229, 0.34);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge, #c9d6e5), 0 3px 0 var(--k17-edge-shadow, #b6c6d9), 0 6px 12px rgba(79, 70, 229, 0.14);
  transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1), width 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-slab-dock-root[data-k17-depth="4mm"] .k17-slab-slider {
  box-shadow: inset 0 1px 0 #ffffff, 0 1px 0 var(--k17-edge-shadow, #b6c6d9), 0 3px 8px rgba(79, 70, 229, 0.12);
}
.k17-slab-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k17-muted, #4b5a73);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 8px 4px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-slab-item:hover {
  color: var(--k17-text, #182234);
}
.k17-slab-item[aria-current="page"] {
  color: var(--k17-accent-deep, #3730a3);
}
.k17-slab-item-idx {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 9px;
  letter-spacing: 0.06em;
}
.k17-slab-dock-root[data-k17-depth="4mm"] .k17-slab-item-idx {
  display: none;
}
.k17-slab-footer {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed var(--k17-edge-shadow, #b6c6d9);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
  min-width: 0;
}
.k17-slab-status {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-slab-status strong {
  color: var(--k17-text, #182234);
  font-weight: 700;
}
.k17-slab-spec-chip {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  color: var(--k17-accent, #4f46e5);
  background: rgba(79, 70, 229, 0.08);
  border: 1px solid rgba(79, 70, 229, 0.24);
  padding: 2px 7px;
  border-radius: 6px;
  white-space: nowrap;
}
.k17-slab-dock-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k17-slab-code { display: none; }
  .k17-slab-item { font-size: 11px; padding: 7px 2px; }
}
@media (prefers-reduced-motion: reduce) {
  .k17-slab-dock-root,
  .k17-slab-dock-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function clampIdx(value: number, len: number, fallback = 0): number {
  if (len <= 0) return 0;
  const safeFallback = Math.max(0, Math.min(Math.trunc(fallback), len - 1));
  return Number.isFinite(value)
    ? Math.max(0, Math.min(Math.trunc(value), len - 1))
    : safeFallback;
}

export function NavbarDock({
  brandTitle = '折光造物所 · K17',
  brandCode = 'PMMA-CAST',
  chapters = DEFAULT_CHAPTERS,
  defaultActiveIndex = 0,
  defaultDepth = '8mm',
  onChapterChange,
  className,
}: NavbarDockProps) {
  const safeChapters = chapters.length > 0 ? chapters : DEFAULT_CHAPTERS;
  const clampedInit = clampIdx(defaultActiveIndex, safeChapters.length, 0);
  const [activeIdx, setActiveIdx] = useState<number>(clampedInit);
  const [depth, setDepth] = useState<'4mm' | '8mm'>(defaultDepth);
  const [sliderGeom, setSliderGeom] = useState<{ x: number; w: number } | null>(null);

  const wellRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const measure = useCallback((idx: number) => {
    const well = wellRef.current;
    const btn = itemRefs.current[idx];
    if (!well || !btn) return;
    const wellRect = well.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    if (wellRect.width > 0 && btnRect.width > 0) {
      setSliderGeom({ x: btnRect.left - wellRect.left - well.clientLeft - 4, w: btnRect.width });
    }
  }, []);

  useLayoutEffect(() => {
    measure(activeIdx);
  }, [activeIdx, depth, safeChapters.length, measure]);

  useEffect(() => {
    const well = wellRef.current;
    if (!well) return;
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => measure(activeIdx));
      ro.observe(well);
      return () => ro.disconnect();
    }
    const onResize = () => measure(activeIdx);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIdx, measure]);

  const selectChapter = (nextIdx: number, shouldFocus: boolean) => {
    const normalized = (nextIdx + safeChapters.length) % safeChapters.length;
    setActiveIdx(normalized);
    const chosen = safeChapters[normalized];
    if (chosen && onChapterChange) {
      onChapterChange(chosen, normalized);
    }
    if (shouldFocus) {
      itemRefs.current[normalized]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectChapter(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectChapter(idx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectChapter(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectChapter(safeChapters.length - 1, true);
    }
  };

  const activeChapter = safeChapters[activeIdx] ?? safeChapters[0];

  return (
    <div
      className={className ? `k17-slab-dock-root ${className}` : 'k17-slab-dock-root'}
      data-k17-depth={depth}
    >
      <style>{STYLES}</style>
      <div className="k17-slab-head">
        <div className="k17-slab-brand">
          <span className="k17-slab-pin" aria-hidden="true">
            <span className="k17-slab-pin-dot" />
          </span>
          <span className="k17-slab-title">{brandTitle}</span>
          <span className="k17-slab-code">{brandCode}</span>
        </div>
        <button
          type="button"
          className="k17-slab-depth-btn"
          aria-pressed={depth === '4mm'}
          onClick={() => setDepth((prev) => (prev === '4mm' ? '8mm' : '4mm'))}
        >
          <span className="k17-slab-depth-led" aria-hidden="true" />
          <span>{depth === '4mm' ? '4mm 薄片' : '8mm 厚板'}</span>
        </button>
      </div>

      <nav
        ref={wellRef}
        className="k17-slab-well"
        aria-label="折光造物所浮雕导航"
        style={{ gridTemplateColumns: `repeat(${safeChapters.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k17-slab-slider"
          aria-hidden="true"
          style={
            sliderGeom
              ? { width: `${sliderGeom.w}px`, transform: `translateX(${sliderGeom.x}px)` }
              : {
                  width: `calc(${100 / safeChapters.length}% - 5px)`,
                  transform: `translateX(${activeIdx * 100}%)`,
                }
          }
        />
        {safeChapters.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            className="k17-slab-item"
            aria-current={idx === activeIdx ? 'page' : undefined}
            onClick={() => selectChapter(idx, false)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
          >
            <span className="k17-slab-item-idx">{item.index}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="k17-slab-footer" aria-live="polite">
        <span className="k17-slab-status">
          当前章节：<strong>{activeChapter?.chapter ?? ''}</strong> · 光学台锁定
        </span>
        <span className="k17-slab-spec-chip">{activeChapter?.spec ?? ''}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
