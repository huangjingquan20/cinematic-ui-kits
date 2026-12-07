import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface PrismDockRoute {
  id: string;
  label: string;
  wavelength: string;
  tint: string;
  chamber: string;
}

export interface PrismIndexPreset {
  label: string;
  angle: string;
}

export interface NavbarDockProps {
  brand?: string;
  routes?: readonly PrismDockRoute[];
  indexPresets?: readonly PrismIndexPreset[];
  defaultRouteIndex?: number;
  className?: string;
  onRouteChange?: (route: PrismDockRoute, index: number) => void;
}

const DEFAULT_ROUTES: readonly PrismDockRoute[] = [
  { id: 'waveguide', label: '波导', wavelength: '450nm', tint: '#c084fc', chamber: '紫外光栅校准台' },
  { id: 'interferometer', label: '干涉', wavelength: '532nm', tint: '#38f2e6', chamber: '绿光相干干涉腔' },
  { id: 'dispersion', label: '色散', wavelength: '589nm', tint: '#f6cf57', chamber: '钠线色散分光室' },
  { id: 'coating', label: '镀膜', wavelength: '638nm', tint: '#f26bb8', chamber: '全息薄膜镀层舱' }
];

const DEFAULT_PRESETS: readonly PrismIndexPreset[] = [
  { label: 'nD 1.52', angle: '128deg' },
  { label: 'nD 1.78', angle: '218deg' },
  { label: 'nD 1.92', angle: '312deg' }
];

const FALLBACK_ROUTE: PrismDockRoute = {
  id: 'waveguide',
  label: '波导',
  wavelength: '450nm',
  tint: '#c084fc',
  chamber: '紫外光栅校准台'
};

const FALLBACK_PRESET: PrismIndexPreset = { label: 'nD 1.52', angle: '128deg' };

const STYLES = `
.k05-orb-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 20px;
  background-color: var(--k05-bg, #0b0918);
  background-image:
    radial-gradient(circle at 14% 12%, rgba(192, 132, 252, 0.16), transparent 46%),
    radial-gradient(circle at 88% 90%, rgba(56, 242, 230, 0.14), transparent 44%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 20px 44px -18px rgba(4, 2, 14, 0.9), inset 0 1px 0 rgba(243, 238, 255, 0.16);
  overflow: hidden;
  overflow: clip;
}
.k05-orb-root, .k05-orb-root *, .k05-orb-root *::before, .k05-orb-root *::after {
  box-sizing: border-box;
}
.k05-orb-shell {
  position: relative;
  padding: 1.5px;
  border-radius: 999px;
  background: conic-gradient(
    from var(--k05-angle, 128deg),
    var(--k05-accent, #c084fc) 0deg,
    var(--k05-accent-alt, #38f2e6) 95deg,
    var(--k05-prism-gold, #f6cf57) 185deg,
    var(--k05-prism-rose, #f26bb8) 275deg,
    var(--k05-accent, #c084fc) 360deg
  );
  box-shadow: 0 10px 26px -12px rgba(192, 132, 252, 0.42);
}
.k05-orb-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 999px;
  background: linear-gradient(180deg, #1b1536 0%, var(--k05-surface, #15112a) 100%);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.2);
  min-width: 0;
}
.k05-orb-emblem {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px 4px 6px;
  border-radius: 999px;
  background: rgba(11, 9, 24, 0.65);
  border: 1px solid rgba(192, 132, 252, 0.24);
  flex-shrink: 0;
}
.k05-orb-gem { width: 14px; height: 14px; display: block; flex-shrink: 0; }
.k05-orb-brand {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k05-text, #f3eeff);
  white-space: nowrap;
}
.k05-orb-track {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 2px;
  padding: 2px;
  border-radius: 999px;
  background: rgba(11, 9, 24, 0.52);
}
.k05-orb-lens {
  position: absolute;
  top: 2px;
  left: 0;
  height: calc(100% - 4px);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(192, 132, 252, 0.28), rgba(56, 242, 230, 0.2));
  border: 1px solid var(--k05-ray-tint, #c084fc);
  box-shadow: 0 0 14px -3px var(--k05-ray-tint, #c084fc), inset 0 1px 0 rgba(243, 238, 255, 0.36);
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease;
  pointer-events: none;
}
.k05-orb-item {
  position: relative;
  z-index: 1;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k05-muted, #b4a9d6);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  padding: 8px 6px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  transition: color 200ms ease;
}
.k05-orb-item:hover, .k05-orb-item[aria-current="page"] { color: var(--k05-text, #f3eeff); }
.k05-orb-item:focus-visible, .k05-orb-nd:focus-visible {
  outline: 2px solid var(--k05-accent-alt, #38f2e6);
  outline-offset: 2px;
}
.k05-orb-nd {
  appearance: none;
  flex-shrink: 0;
  border: 1px solid rgba(56, 242, 230, 0.38);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-accent-alt, #38f2e6);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 600;
  padding: 7px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.18);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease;
}
.k05-orb-nd:hover { background: #271f4d; }
.k05-orb-nd:active { transform: scale(0.96); }
.k05-orb-readout {
  margin-top: 12px;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--k05-surface, #15112a);
  border: 1px solid var(--k05-border, #2c2452);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.k05-orb-channel { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.k05-orb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--k05-ray-tint, #c084fc);
  box-shadow: 0 0 10px var(--k05-ray-tint, #c084fc);
}
.k05-orb-status {
  font-size: 12px;
  color: var(--k05-text, #f3eeff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-orb-spec {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k05-muted, #b4a9d6);
  white-space: nowrap;
  flex-shrink: 0;
}
@media (max-width: 440px) {
  .k05-orb-brand { display: none; }
  .k05-orb-emblem { padding: 5px; }
  .k05-orb-item { font-size: 11px; padding: 7px 3px; }
  .k05-orb-nd { padding: 6px 8px; font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k05-orb-root, .k05-orb-root *, .k05-orb-root *::before, .k05-orb-root *::after {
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
  brand = 'LYRA',
  routes = DEFAULT_ROUTES,
  indexPresets = DEFAULT_PRESETS,
  defaultRouteIndex = 0,
  className = '',
  onRouteChange
}: NavbarDockProps) {
  const safeRoutes = routes.length > 0 ? routes : DEFAULT_ROUTES;
  const safePresets = indexPresets.length > 0 ? indexPresets : DEFAULT_PRESETS;
  const clampedDefault = Math.max(0, Math.min(defaultRouteIndex, safeRoutes.length - 1));

  const [activeIndex, setActiveIndex] = useState<number>(clampedDefault);
  const [presetIndex, setPresetIndex] = useState<number>(0);
  const [lensGeom, setLensGeom] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.max(0, Math.min(activeIndex, safeRoutes.length - 1));
  const currentRoute = safeRoutes[safeIdx] ?? FALLBACK_ROUTE;
  const currentPreset = safePresets[presetIndex % safePresets.length] ?? FALLBACK_PRESET;

  const measureLens = () => {
    const target = btnRefs.current[safeIdx];
    if (!target) return;
    setLensGeom({ left: target.offsetLeft, width: target.offsetWidth });
  };

  useLayoutEffect(() => {
    measureLens();
  }, [safeIdx, safeRoutes.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => measureLens());
      ro.observe(track);
      return () => ro.disconnect();
    }
    const onResize = () => measureLens();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [safeIdx]);

  const rootStyle = {
    '--k05-ray-tint': currentRoute.tint,
    '--k05-angle': currentPreset.angle
  } as CSSProperties;

  const trackStyle = {
    gridTemplateColumns: `repeat(${safeRoutes.length}, minmax(0, 1fr))`
  } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-orb-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="棱镜光谱浮岛导航">
        <div className="k05-orb-shell">
          <nav className="k05-orb-bar" aria-label="LYRA 光学频道导航">
            <div className="k05-orb-emblem" aria-hidden="true">
              <svg className="k05-orb-gem" viewBox="0 0 16 16" fill="none">
                <polygon points="8,1 14.5,12.5 1.5,12.5" stroke="#c084fc" strokeWidth="1.3" fill="rgba(56,242,230,0.16)" />
                <line x1="8" y1="1.6" x2="8" y2="12.2" stroke="#f6cf57" strokeWidth="0.9" />
              </svg>
              <span className="k05-orb-brand">{brand}</span>
            </div>

            <div className="k05-orb-track" ref={trackRef} style={trackStyle}>
              <span
                className="k05-orb-lens"
                aria-hidden="true"
                style={{ width: `${lensGeom.width}px`, transform: `translateX(${lensGeom.left}px)` }}
              />
              {safeRoutes.map((route, idx) => (
                <button
                  key={route.id}
                  type="button"
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  className="k05-orb-item"
                  aria-current={idx === safeIdx ? 'page' : undefined}
                  onClick={() => {
                    setActiveIndex(idx);
                    onRouteChange?.(route, idx);
                  }}
                >
                  {route.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="k05-orb-nd"
              aria-label="切换折射率档位"
              onClick={() => setPresetIndex((prev) => (prev + 1) % safePresets.length)}
            >
              {currentPreset.label}
            </button>
          </nav>
        </div>

        <div className="k05-orb-readout" aria-live="polite">
          <span className="k05-orb-channel">
            <span className="k05-orb-dot" aria-hidden="true" />
            <span className="k05-orb-status">当前光路 · {currentRoute.chamber}</span>
          </span>
          <span className="k05-orb-spec">
            λ {currentRoute.wavelength} · {currentPreset.label}
          </span>
        </div>
      </section>
    </>
  );
}

export default NavbarDock;
