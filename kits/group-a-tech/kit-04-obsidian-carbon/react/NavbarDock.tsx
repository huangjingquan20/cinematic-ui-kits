import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CarbonPitGear {
  id: string;
  label: string;
  spec: string;
}

export interface NavbarDockProps {
  emblem?: string;
  gears?: CarbonPitGear[];
  defaultGearId?: string;
  defaultTrackMode?: boolean;
  onSelectGear?: (gear: CarbonPitGear) => void;
  className?: string;
}

const DEFAULT_GEARS: CarbonPitGear[] = [
  { id: 'aero', label: '空气动力', spec: 'G1 · 240km/h 下压力 186kg' },
  { id: 'chassis', label: '底盘调校', spec: 'G2 · 阻尼回弹 12 档可调' },
  { id: 'telemetry', label: '遥测套件', spec: 'G3 · CAN-BUS 100Hz 采样' },
  { id: 'carbon', label: '碳纤选配', spec: 'G4 · 热压罐 T1100G 预浸料' },
];

const STYLES = `
.k04-pit-root,
.k04-pit-root *,
.k04-pit-root *::before,
.k04-pit-root *::after { box-sizing: border-box; }
.k04-pit-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k04-bg, #0a0a0c);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-pit-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background: linear-gradient(180deg, rgba(22, 23, 27, 0.94) 0%, rgba(12, 13, 16, 0.94) 100%);
  border-bottom: 1px solid var(--k04-border, #2c2f38);
  transition: padding 0.18s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1));
}
.k04-pit-root[data-drive="track"] .k04-pit-top { padding: 6px 10px; }
.k04-pit-emblem {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: var(--k04-surface-2, #1f2128);
  border-left: 3px solid var(--k04-accent, #f97316);
  clip-path: polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  flex-shrink: 0;
}
.k04-pit-led {
  width: 6px;
  height: 6px;
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.85);
}
.k04-pit-rocker {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0e0f12;
  color: var(--k04-muted, #a1a5b0);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 4px 9px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
}
.k04-pit-rocker:active { transform: translateY(1.5px); }
.k04-pit-rocker[aria-pressed="true"] {
  background: var(--k04-accent, #f97316);
  border-color: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-pit-rail-wrap { padding: 8px 10px; transition: padding 0.18s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)); }
.k04-pit-root[data-drive="track"] .k04-pit-rail-wrap { padding: 5px 10px; }
.k04-pit-rail {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 3px;
  background: #090a0d;
  border: 1px solid var(--k04-border, #2c2f38);
}
.k04-pit-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  background: var(--k04-accent, #f97316);
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
  box-shadow: 0 0 14px rgba(249, 115, 22, 0.35);
  transition: none;
  pointer-events: none;
}
.k04-pit-thumb[data-ready="1"] {
  transition:
    transform 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)),
    width 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1));
}
.k04-pit-gear {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k04-muted, #a1a5b0);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 4px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.16s ease;
}
.k04-pit-root[data-drive="track"] .k04-pit-gear { padding: 5px 3px; font-size: 11px; }
.k04-pit-gear:hover { color: var(--k04-text, #f4f4f6); }
.k04-pit-gear[aria-current="page"] { color: var(--k04-ink-on-accent, #0a0a0c); }
.k04-pit-gear:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: 2px; }
.k04-pit-rocker:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-pit-rocker[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-pit-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  background: #0d0e12;
  border-top: 1px solid var(--k04-border, #2c2f38);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k04-muted, #a1a5b0);
  font-variant-numeric: tabular-nums;
}
.k04-pit-status { color: var(--k04-text, #f4f4f6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-pit-mode-tag { color: var(--k04-accent, #f97316); font-weight: 700; flex-shrink: 0; }
@media (max-width: 390px) { .k04-pit-gear { font-size: 11px; padding: 6px 2px; } }
@media (prefers-reduced-motion: reduce) {
  .k04-pit-root, .k04-pit-root *, .k04-pit-root *::before, .k04-pit-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function NavbarDock({
  emblem = 'APEX-C4',
  gears = DEFAULT_GEARS,
  defaultGearId,
  defaultTrackMode = false,
  onSelectGear,
  className = '',
}: NavbarDockProps) {
  const safeGears = gears.length > 0 ? gears : DEFAULT_GEARS;
  const initIdx = Math.max(0, safeGears.findIndex((g) => g.id === defaultGearId));
  const [activeIdx, setActiveIdx] = useState<number>(initIdx);
  const [trackMode, setTrackMode] = useState<boolean>(defaultTrackMode);
  const [thumb, setThumb] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const [thumbReady, setThumbReady] = useState<boolean>(false);

  const railRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const clampedIdx = Math.max(0, Math.min(activeIdx, safeGears.length - 1));
  const activeGear = safeGears[clampedIdx] ?? safeGears[0]!;

  const syncThumb = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (btn) {
      setThumb({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
  }, [clampedIdx]);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      syncThumb();
      raf2 = requestAnimationFrame(() => {
        setThumbReady(true);
      });
    });
    const rail = railRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && rail) {
      ro = new ResizeObserver(syncThumb);
      ro.observe(rail);
    }
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (ro) ro.disconnect();
    };
  }, [syncThumb, trackMode]);

  const selectGear = (idx: number, moveFocus: boolean) => {
    const gear = safeGears[idx];
    if (!gear) return;
    setActiveIdx(idx);
    onSelectGear?.(gear);
    if (moveFocus) {
      btnRefs.current[idx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectGear((idx + 1) % safeGears.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectGear((idx - 1 + safeGears.length) % safeGears.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectGear(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectGear(safeGears.length - 1, true);
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <nav
        className={`k04-pit-root ${className}`.trim()}
        aria-label="维修区碳纤档位导航"
        data-drive={trackMode ? 'track' : 'street'}
      >
        <div className="k04-pit-top">
          <div className="k04-pit-emblem">
            <span className="k04-pit-led" aria-hidden="true" />
            <span>{emblem}</span>
          </div>
          <button
            type="button"
            className="k04-pit-rocker"
            aria-pressed={trackMode}
            onClick={() => setTrackMode((m) => !m)}
          >
            {trackMode ? 'MODE: TRACK' : 'MODE: STREET'}
          </button>
        </div>
        <div className="k04-pit-rail-wrap">
          <div
            className="k04-pit-rail"
            ref={railRef}
            style={
              safeGears.length !== 4
                ? { gridTemplateColumns: `repeat(${safeGears.length}, minmax(0, 1fr))` }
                : undefined
            }
          >
            <div
              className="k04-pit-thumb"
              aria-hidden="true"
              data-ready={thumbReady ? '1' : '0'}
              style={
                thumb.width > 0
                  ? { width: `${thumb.width}px`, transform: `translateX(${thumb.left}px)` }
                  : {
                      width: `calc((100% - ${6 + (safeGears.length - 1) * 4}px) / ${safeGears.length})`,
                      transform: 'translateX(3px)',
                    }
              }
            />
            {safeGears.map((g, idx) => (
              <button
                key={g.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k04-pit-gear"
                aria-current={idx === clampedIdx ? 'page' : undefined}
                onClick={() => selectGear(idx, false)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="k04-pit-foot" aria-live="polite">
          <span className="k04-pit-status">{activeGear.spec}</span>
          <span className="k04-pit-mode-tag">{trackMode ? 'TRACK · 赛道' : 'STREET'}</span>
        </div>
      </nav>
    </>
  );
}

export default NavbarDock;
