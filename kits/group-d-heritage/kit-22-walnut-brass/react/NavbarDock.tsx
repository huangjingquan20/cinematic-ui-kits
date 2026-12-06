import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface WalnutNavSource {
  id: string;
  channel: string;
  label: string;
  signal: string;
  level: string;
}

export interface NavbarDockProps {
  sources?: readonly WalnutNavSource[];
  initialIndex?: number;
  brandName?: string;
  modelName?: string;
  className?: string;
  onSelect?: (source: WalnutNavSource, index: number) => void;
}

const DEFAULT_SOURCES: readonly WalnutNavSource[] = [
  { id: 'phono', channel: 'IN 01', label: '唱放', signal: 'PHONO MM/MC · RIAA 模拟黑胶直入', level: '-14.2 dB · 47kΩ' },
  { id: 'tube', channel: 'IN 02', label: '胆机', signal: 'TUBE 300B · 纯甲类单端三极管', level: '-9.8 dB · 8Ω' },
  { id: 'dac', channel: 'IN 03', label: '解码', signal: 'R-2R DAC · 24bit / 192kHz 平衡解码', level: '-12.0 dB · XLR' },
  { id: 'mon', channel: 'IN 04', label: '监听', signal: 'STUDIO MON · 近场参考级无染直通', level: '-6.5 dB · FLAT' },
];

const STYLES = `
.k22-nav-root,
.k22-nav-root *,
.k22-nav-root *::before,
.k22-nav-root *::after {
  box-sizing: border-box;
}
.k22-nav-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px 16px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.03) 0,
      rgba(212, 168, 83, 0.03) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2d2018 0%, #1b130e 60%, #140d09 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.38));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52), inset 0 1px 0 rgba(239, 208, 141, 0.18);
  overflow: hidden;
  overflow: clip;
}
.k22-nav-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 11px; }
.k22-nav-plate { display: flex; align-items: center; gap: 9px; min-width: 0; }
.k22-nav-screw {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  background: radial-gradient(circle at 35% 35%, #f0d494, #9c7125);
  box-shadow: inset 0 1px 1px rgba(255, 245, 220, 0.5), 0 1px 2px rgba(0, 0, 0, 0.6);
  position: relative;
}
.k22-nav-screw::after { content: ''; position: absolute; left: 2px; right: 2px; top: 50%; height: 1px; background: #3d2810; transform: translateY(-50%) rotate(-28deg); }
.k22-nav-brand-txt { min-width: 0; }
.k22-nav-name {
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k22-accent-bright, #efd08d);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-nav-model { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k22-text-muted, #c2ab8f); letter-spacing: 0.05em; }
.k22-nav-right { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
.k22-nav-lamp {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.25));
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  color: var(--k22-amber, #f59e0b);
  white-space: nowrap;
}
.k22-nav-filament { width: 6px; height: 6px; border-radius: 50%; background: var(--k22-amber, #f59e0b); box-shadow: 0 0 8px rgba(245, 158, 11, 0.85); }
.k22-nav-mode-btn {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  background: linear-gradient(180deg, #3a291f, #241812);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
}
.k22-nav-mode-btn:hover { border-color: var(--k22-accent-bright, #efd08d); color: var(--k22-accent-bright, #efd08d); }
.k22-nav-tuner {
  position: relative;
  padding: 8px 6px 14px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  border-radius: 8px;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.65);
  overflow: hidden;
  overflow: clip;
  transition: padding 220ms cubic-bezier(0.25, 0.9, 0.3, 1);
}
.k22-nav-root.k22-nav-compact .k22-nav-tuner { padding: 5px 6px 9px; }
.k22-nav-scale {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 4px;
  height: 5px;
  background-image: repeating-linear-gradient(90deg, rgba(212, 168, 83, 0.45) 0, rgba(212, 168, 83, 0.45) 1px, transparent 1px, transparent 12px);
  pointer-events: none;
}
.k22-nav-needle {
  position: absolute;
  top: 5px;
  bottom: 4px;
  left: 0;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(212, 168, 83, 0.2), rgba(212, 168, 83, 0.08));
  border: 1px solid rgba(239, 208, 141, 0.55);
  pointer-events: none;
  transition: transform 260ms cubic-bezier(0.25, 0.9, 0.3, 1), width 260ms cubic-bezier(0.25, 0.9, 0.3, 1);
}
.k22-nav-needle::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -3px;
  width: 2px;
  height: 8px;
  transform: translateX(-50%);
  background: var(--k22-amber, #f59e0b);
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.9);
}
.k22-nav-list { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin: 0; padding: 0; list-style: none; }
.k22-nav-item {
  appearance: none;
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--k22-text-muted, #c2ab8f);
  padding: 7px 4px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: color 160ms ease, padding 220ms cubic-bezier(0.25, 0.9, 0.3, 1);
}
.k22-nav-root.k22-nav-compact .k22-nav-item { padding: 4px 4px; }
.k22-nav-item:hover { color: var(--k22-text, #f5ecdf); }
.k22-nav-item[aria-current="page"] { color: var(--k22-accent-bright, #efd08d); }
.k22-nav-ch { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; opacity: 0.78; letter-spacing: 0.05em; }
.k22-nav-root.k22-nav-compact .k22-nav-ch { display: none; }
.k22-nav-label { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.k22-nav-readout {
  margin-top: 10px;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(21, 14, 10, 0.76);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
}
.k22-nav-signal { color: var(--k22-text, #f5ecdf); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-nav-db { color: var(--k22-accent, #d4a853); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.k22-nav-root button:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
@media (max-width: 400px) {
  .k22-nav-root { padding: 11px; }
  .k22-nav-lamp { display: none; }
  .k22-nav-label { font-size: 11.5px; }
  .k22-nav-readout { font-size: 9.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k22-nav-root *,
  .k22-nav-root *::before,
  .k22-nav-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-nav-needle { transition: none !important; }
}
`;

export function NavbarDock({
  sources = DEFAULT_SOURCES,
  initialIndex = 0,
  brandName = 'KRONEN-22',
  modelName = 'CLASS-A TUBE PREAMP',
  className = '',
  onSelect,
}: NavbarDockProps = {}) {
  const safeInit =
    sources.length > 0 && Number.isFinite(initialIndex)
      ? Math.max(0, Math.min(sources.length - 1, Math.trunc(initialIndex)))
      : 0;
  const [activeIndex, setActiveIndex] = useState<number>(safeInit);
  const [compact, setCompact] = useState<boolean>(false);
  const [needle, setNeedle] = useState<{ x: number; w: number }>({ x: 0, w: 0 });
  const railRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncNeedle = useCallback(() => {
    const rail = railRef.current;
    const btn = btnRefs.current[activeIndex];
    if (!rail || !btn) return;
    const railRect = rail.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setNeedle({
      x: Math.round((btnRect.left - railRect.left - rail.clientLeft) * 10) / 10,
      w: Math.round(btnRect.width * 10) / 10,
    });
  }, [activeIndex]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncNeedle);
    const rail = railRef.current;
    let ro: ResizeObserver | null = null;
    if (rail && typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncNeedle);
      ro.observe(rail);
    }
    window.addEventListener('resize', syncNeedle);
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncNeedle);
    };
  }, [syncNeedle, compact, sources.length]);

  const selectSource = (nextIdx: number, moveFocus: boolean) => {
    const item = sources[nextIdx];
    if (!item) return;
    setActiveIndex(nextIdx);
    onSelect?.(item, nextIdx);
    if (moveFocus) {
      btnRefs.current[nextIdx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (sources.length === 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % sources.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + sources.length) % sources.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = sources.length - 1;
    if (next >= 0) {
      e.preventDefault();
      selectSource(next, true);
    }
  };

  const active = sources[activeIndex] ?? sources[0];

  return (
    <div className={`k22-nav-root${compact ? ' k22-nav-compact' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-nav-top">
        <div className="k22-nav-plate">
          <span className="k22-nav-screw" aria-hidden="true" />
          <div className="k22-nav-brand-txt">
            <div className="k22-nav-name">{brandName}</div>
            <div className="k22-nav-model">{modelName}</div>
          </div>
        </div>
        <div className="k22-nav-right">
          <span className="k22-nav-lamp">
            <span className="k22-nav-filament" aria-hidden="true" />
            300B WARM
          </span>
          <button
            type="button"
            className="k22-nav-mode-btn"
            aria-pressed={compact}
            onClick={() => setCompact((c) => !c)}
          >
            {compact ? '完整面板' : '精简面板'}
          </button>
        </div>
      </div>

      <nav ref={railRef} className="k22-nav-tuner" aria-label="胆机面板讯源切换" onTransitionEnd={syncNeedle}>
        <div
          className="k22-nav-needle"
          aria-hidden="true"
          style={{ width: `${needle.w}px`, transform: `translate3d(${needle.x}px, 0, 0)` }}
        />
        <ul className="k22-nav-list">
          {sources.map((src, idx) => (
            <li key={src.id}>
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k22-nav-item"
                aria-current={idx === activeIndex ? 'page' : undefined}
                onClick={() => selectSource(idx, false)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span className="k22-nav-ch">{src.channel}</span>
                <span className="k22-nav-label">{src.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="k22-nav-scale" aria-hidden="true" />
      </nav>

      <div className="k22-nav-readout" aria-live="polite">
        <span className="k22-nav-signal">{active?.signal ?? ''}</span>
        <span className="k22-nav-db">{active?.level ?? ''}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
