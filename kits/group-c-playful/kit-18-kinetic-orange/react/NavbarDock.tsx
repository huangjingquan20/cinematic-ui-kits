import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface KineticNavModule {
  id: string;
  label: string;
  detail: string;
  pace: string;
}

export interface NavbarDockProps {
  badgeCode?: string;
  brandName?: string;
  modules?: KineticNavModule[];
  defaultActiveIndex?: number;
  defaultRaceMode?: boolean;
  onModuleChange?: (mod: KineticNavModule, index: number) => void;
  className?: string;
}

const DEFAULT_MODULES: KineticNavModule[] = [
  { id: 'carbon', label: '碳板鞋', detail: '全掌碳板竞速矩阵', pace: "4'12\"/km" },
  { id: 'pace', label: '配速测', detail: '乳酸阈分段配速测算', pace: "4'05\"/km" },
  { id: 'gel', label: '能量胶', detail: '双源碳水能量胶补给', pace: '30g/45m' },
  { id: 'camp', label: '赛事营', detail: '破三特训营周赛排期', pace: 'SUB-3' },
];

const STYLES = `
.k18-pace-root,
.k18-pace-root *,
.k18-pace-root *::before,
.k18-pace-root *::after {
  box-sizing: border-box;
}
.k18-pace-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 13px 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
  transition: border-color 200ms cubic-bezier(0.22, 1.35, 0.36, 1), padding 200ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-pace-root[data-k18-mode="race"] {
  padding: 10px 12px;
  border-color: var(--k18-accent, #ff5500);
}
[data-canvas-theme="dark"] .k18-pace-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-pace-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  min-width: 0;
}
.k18-pace-brand { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k18-pace-chevron {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 900;
  transform: skewX(-10deg);
}
.k18-pace-chevron span { display: inline-block; transform: skewX(10deg); }
.k18-pace-name {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-pace-mode-btn {
  appearance: none;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 7px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1), background-color 180ms ease, color 180ms ease, border-color 180ms ease;
}
.k18-pace-mode-btn[aria-pressed="true"] {
  background: var(--k18-volt-lime, #bef264);
  border-color: var(--k18-volt-lime, #bef264);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-pace-mode-btn:active { transform: scale(0.96); }
.k18-pace-rail-wrap {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  padding: 4px 6px 8px;
  border-radius: 9px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
}
.k18-pace-runner {
  position: absolute;
  left: 6px;
  bottom: 3px;
  height: 4px;
  border-radius: 2px;
  background: var(--k18-accent, #ff5500);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.22, 1.35, 0.36, 1), width 240ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-pace-link {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k18-muted, #9aa4b2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 4px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 160ms ease, background-color 160ms ease;
}
.k18-pace-link:hover { color: var(--k18-text, #f3f5f7); }
.k18-pace-link[aria-current="page"] {
  color: var(--k18-text, #f3f5f7);
  background: rgba(255, 85, 0, 0.14);
}
.k18-pace-strip {
  margin-top: 10px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--k18-muted, #9aa4b2);
  min-width: 0;
}
.k18-pace-root[data-k18-mode="race"] .k18-pace-strip {
  background: rgba(190, 242, 100, 0.12);
  border-color: rgba(190, 242, 100, 0.45);
}
.k18-pace-strip-left {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-pace-strip-left strong { color: var(--k18-text, #f3f5f7); }
.k18-pace-split {
  flex: 0 0 auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 800;
  color: var(--k18-volt-lime, #bef264);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k18-pace-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (max-width: 400px) {
  .k18-pace-link { font-size: 11px; padding: 6px 2px; }
  .k18-pace-name { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k18-pace-root,
  .k18-pace-root * {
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
  badgeCode = 'K18',
  brandName = '极速能量跑研所',
  modules = DEFAULT_MODULES,
  defaultActiveIndex = 0,
  defaultRaceMode = false,
  onModuleChange,
  className,
}: NavbarDockProps) {
  const safeMods = modules.length > 0 ? modules : DEFAULT_MODULES;
  const [activeIdx, setActiveIdx] = useState<number>(() =>
    clampIdx(defaultActiveIndex, safeMods.length, 0)
  );
  const [raceMode, setRaceMode] = useState<boolean>(defaultRaceMode);
  const [runnerGeom, setRunnerGeom] = useState<{ x: number; w: number } | null>(null);

  const railRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const measure = useCallback((idx: number) => {
    const rail = railRef.current;
    const btn = btnRefs.current[idx];
    if (!rail || !btn) return;
    const railRect = rail.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    if (railRect.width > 0 && btnRect.width > 0) {
      const runnerW = Math.max(20, btnRect.width - 8);
      setRunnerGeom({
        x: btnRect.left - railRect.left - rail.clientLeft - 6 + (btnRect.width - runnerW) / 2,
        w: runnerW,
      });
    }
  }, []);

  useLayoutEffect(() => {
    measure(activeIdx);
  }, [activeIdx, raceMode, safeMods.length, measure]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => measure(activeIdx));
      ro.observe(rail);
      return () => ro.disconnect();
    }
    const onResize = () => measure(activeIdx);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIdx, measure]);

  const selectModule = (nextIdx: number, shouldFocus: boolean) => {
    const norm = (nextIdx + safeMods.length) % safeMods.length;
    setActiveIdx(norm);
    const chosen = safeMods[norm];
    if (chosen && onModuleChange) onModuleChange(chosen, norm);
    if (shouldFocus) btnRefs.current[norm]?.focus({ preventScroll: true });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectModule(idx + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectModule(idx - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectModule(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectModule(safeMods.length - 1, true);
    }
  };

  const activeMod = safeMods[activeIdx] ?? safeMods[0];

  return (
    <div
      className={className ? `k18-pace-root ${className}` : 'k18-pace-root'}
      data-k18-mode={raceMode ? 'race' : 'train'}
    >
      <style>{STYLES}</style>
      <div className="k18-pace-top">
        <div className="k18-pace-brand">
          <span className="k18-pace-chevron" aria-hidden="true">
            <span>{badgeCode}</span>
          </span>
          <span className="k18-pace-name">{brandName}</span>
        </div>
        <button
          type="button"
          className="k18-pace-mode-btn"
          aria-pressed={raceMode}
          onClick={() => setRaceMode((v) => !v)}
        >
          <span>{raceMode ? "竞速态 · 4'12\"" : "训练态 · 4'35\""}</span>
        </button>
      </div>

      <nav
        ref={railRef}
        className="k18-pace-rail-wrap"
        aria-label="极速能量跑研所赛道导航"
        style={{ gridTemplateColumns: `repeat(${safeMods.length}, minmax(0, 1fr))` }}
      >
        <span
          className="k18-pace-runner"
          aria-hidden="true"
          style={
            runnerGeom
              ? {
                  width: `${runnerGeom.w}px`,
                  transform: `translateX(${runnerGeom.x}px) skewX(-10deg)`,
                }
              : {
                  width: `calc(${100 / safeMods.length}% - 8px)`,
                  transform: `translateX(${activeIdx * 100}%) skewX(-10deg)`,
                }
          }
        />
        {safeMods.map((mod, idx) => (
          <button
            key={mod.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            className="k18-pace-link"
            aria-current={idx === activeIdx ? 'page' : undefined}
            onClick={() => selectModule(idx, false)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
          >
            {mod.label}
          </button>
        ))}
      </nav>

      <div className="k18-pace-strip" aria-live="polite">
        <span className="k18-pace-strip-left">
          当前通道：<strong>{activeMod?.detail ?? ''}</strong>
        </span>
        <span className="k18-pace-split">
          {raceMode ? "PB 4'12\"/km" : (activeMod?.pace ?? '')}
        </span>
      </div>
    </div>
  );
}

export default NavbarDock;
