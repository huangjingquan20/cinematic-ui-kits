import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface NavbarDockItem {
  id: string;
  label: string;
  subtitle: string;
  badge?: string;
}

export interface NavbarDockProps {
  className?: string;
  brand?: string;
  items?: NavbarDockItem[];
  defaultActiveId?: string;
  defaultCompact?: boolean;
  onSelect?: (id: string) => void;
}

const DEFAULT_ITEMS: NavbarDockItem[] = [
  { id: 'overview', label: '概览', subtitle: '蓝宝石液态声学腔体，99.4% 光学通透', badge: 'POD S2' },
  { id: 'acoustics', label: '声学', subtitle: '双腔蓝宝石振膜，空间定位精度 0.8ms', badge: '32-BIT' },
  { id: 'spatial', label: '空间', subtitle: '360° 自适应头部追踪，声像悬浮眼前', badge: 'SPATIAL' },
  { id: 'specs', label: '参数', subtitle: '42 小时液态续航，支持原厂光学底座', badge: '42H' },
];

const STYLES = `
.k14-nav-stage,
.k14-nav-stage *,
.k14-nav-stage *::before,
.k14-nav-stage *::after {
  box-sizing: border-box;
}
.k14-nav-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 560px;
  min-height: 238px;
  margin: 0 auto;
  padding: 20px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.k14-nav-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-nav-orb { position: absolute; border-radius: 999px; }
.k14-nav-orb-1 {
  width: 240px; height: 240px; top: -80px; left: -40px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.56) 0%, rgba(96, 165, 250, 0.16) 45%, transparent 72%);
  animation: k14-nav-drift 18s ease-in-out infinite alternate;
}
.k14-nav-orb-2 {
  width: 220px; height: 220px; top: -50px; right: -40px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.52) 0%, rgba(196, 181, 253, 0.16) 46%, transparent 72%);
  animation: k14-nav-drift 21s ease-in-out infinite alternate-reverse;
}
.k14-nav-orb-3 {
  width: 210px; height: 210px; bottom: -90px; left: 34%;
  background: radial-gradient(circle, rgba(249, 168, 212, 0.45) 0%, rgba(56, 189, 248, 0.18) 46%, transparent 72%);
}
@keyframes k14-nav-drift {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to { transform: translate3d(20px, 14px, 0) scale(1.06); }
}
.k14-dock {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  max-width: 520px;
  padding: 7px 10px;
  border-radius: 999px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.78), rgba(244, 249, 255, 0.56)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.84);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 14px 32px -10px rgba(15, 42, 86, 0.14));
  overflow: hidden;
  transition: max-width 420ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)),
    padding 320ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
  --k14-mx: 50%;
}
.k14-dock::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0; height: 1.5px;
  background: radial-gradient(
    140px circle at var(--k14-mx, 50%) 0%,
    rgba(255, 255, 255, 1) 0%,
    rgba(56, 189, 248, 0.55) 45%,
    transparent 100%
  );
  pointer-events: none;
}
.k14-dock[data-k14-compact="true"] { max-width: 264px; padding: 7px 12px; }
.k14-dock-brand {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding-left: 4px;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.k14-dock-track {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.65);
  box-shadow: inset 0 1px 3px rgba(15, 42, 86, 0.07);
}
.k14-dock[data-k14-compact="true"] .k14-dock-track { display: none; }
.k14-dock-lens {
  position: absolute;
  top: 3px;
  left: 0;
  height: calc(100% - 6px);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(242, 248, 255, 0.82) 100%);
  border: 1px solid rgba(255, 255, 255, 0.94);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(0, 113, 227, 0.14),
    0 4px 12px -2px rgba(0, 113, 227, 0.18);
  pointer-events: none;
  z-index: 1;
  transition: transform 380ms var(--k14-ease-pill, cubic-bezier(0.32, 0.72, 0, 1)),
    width 380ms var(--k14-ease-pill, cubic-bezier(0.32, 0.72, 0, 1));
}
.k14-dock-item {
  position: relative;
  z-index: 2;
  flex: 1 1 0;
  min-width: 0;
  padding: 6px 8px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k14-text-secondary, #515158);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: color 240ms ease;
}
.k14-dock-item[aria-current="page"] { color: var(--k14-accent, #0071e3); }
.k14-dock-compact-pill {
  display: none;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), 0 3px 10px -2px rgba(0, 113, 227, 0.14);
  font-size: 12px;
  font-weight: 600;
  color: var(--k14-accent, #0071e3);
}
.k14-dock[data-k14-compact="true"] .k14-dock-compact-pill { display: inline-flex; }
.k14-dock-dot {
  width: 6px; height: 6px; border-radius: 999px;
  background: var(--k14-accent, #0071e3);
  box-shadow: 0 0 8px rgba(0, 113, 227, 0.65);
}
.k14-dock-toggle {
  flex-shrink: 0;
  width: 32px; height: 32px; padding: 0; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  background: rgba(255, 255, 255, 0.72);
  color: var(--k14-text, #1d1d1f);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 10px -3px rgba(15, 42, 86, 0.14);
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), background-color 220ms ease, color 220ms ease;
}
.k14-dock-toggle:hover { background: rgba(255, 255, 255, 0.94); color: var(--k14-accent, #0071e3); transform: scale(1.05); }
.k14-dock-toggle svg { transition: transform 340ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)); }
.k14-dock[data-k14-compact="true"] .k14-dock-toggle svg { transform: rotate(180deg); }
.k14-dock-preview {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 460px;
  padding: 13px 16px;
  border-radius: 20px;
  background: var(--k14-glass-elevated, linear-gradient(155deg, rgba(255, 255, 255, 0.86), rgba(248, 251, 255, 0.66)));
  -webkit-backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  backdrop-filter: var(--k14-blur-sm, blur(14px) saturate(175%));
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 18px -4px rgba(15, 42, 86, 0.12));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.k14-dock-preview-title { font-size: 13px; font-weight: 700; }
.k14-dock-preview-sub { margin-top: 2px; font-size: 12px; color: var(--k14-text-secondary, #515158); }
.k14-dock-badge {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 113, 227, 0.1);
  border: 1px solid rgba(0, 113, 227, 0.22);
  color: var(--k14-accent-deep, #0058b0);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-dock, .k14-dock-preview { background: rgba(255, 255, 255, 0.92); }
}
.k14-nav-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-nav-stage *,
  .k14-nav-stage *::before,
  .k14-nav-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function NavbarDock({
  className = '',
  brand = 'AURA',
  items = DEFAULT_ITEMS,
  defaultActiveId,
  defaultCompact = false,
  onSelect,
}: NavbarDockProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = useState<string>(defaultActiveId ?? safeItems[0].id);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [lens, setLens] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const trackId = useId();
  const dockRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeItem = safeItems.find((i) => i.id === activeId) ?? safeItems[0];

  const syncLens = useCallback(() => {
    if (compact) return;
    const btn = btnRefs.current[activeItem.id];
    if (!btn) return;
    setLens({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeItem.id, compact]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncLens);
    window.addEventListener('resize', syncLens);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      ro = new ResizeObserver(syncLens);
      ro.observe(trackRef.current);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncLens);
      if (ro) ro.disconnect();
    };
  }, [syncLens]);

  const handleDockMove = (e: React.PointerEvent<HTMLElement>) => {
    const dock = dockRef.current;
    if (!dock) return;
    const rect = dock.getBoundingClientRect();
    if (!rect.width) return;
    const pct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    dock.style.setProperty('--k14-mx', `${pct.toFixed(1)}%`);
  };

  return (
    <div className={`k14-stage k14-nav-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-nav-mesh" aria-hidden="true">
        <span className="k14-nav-orb k14-nav-orb-1" />
        <span className="k14-nav-orb k14-nav-orb-2" />
        <span className="k14-nav-orb k14-nav-orb-3" />
      </div>

      <nav
        ref={dockRef}
        className="k14-dock"
        aria-label="清漪声学液态导航"
        data-k14-compact={compact ? 'true' : 'false'}
        onPointerMove={handleDockMove}
      >
        <div className="k14-dock-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" stroke="#0071e3" strokeWidth="1.6" strokeOpacity="0.35" />
            <circle cx="12" cy="12" r="5.5" fill="#0071e3" fillOpacity="0.16" stroke="#0071e3" strokeWidth="1.6" />
            <circle cx="10" cy="9.5" r="1.7" fill="#ffffff" />
          </svg>
          <span>{brand}</span>
        </div>

        <div className="k14-dock-track" id={trackId} ref={trackRef}>
          <span
            className="k14-dock-lens"
            aria-hidden="true"
            style={{
              width: `${lens.width}px`,
              transform: `translate3d(${lens.left}px, 0, 0)`,
            }}
          />
          {safeItems.map((item) => {
            const isCurrent = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                type="button"
                className="k14-dock-item"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => {
                  setActiveId(item.id);
                  onSelect?.(item.id);
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <span className="k14-dock-compact-pill">
          <span className="k14-dock-dot" aria-hidden="true" />
          <span>{activeItem.label}</span>
        </span>

        <button
          type="button"
          className="k14-dock-toggle"
          aria-expanded={!compact}
          aria-controls={trackId}
          aria-label="切换导航收起或展开形态"
          onClick={() => setCompact((c) => !c)}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10.5 4L6.5 8L10.5 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </nav>

      <div className="k14-dock-preview" role="status" aria-live="polite">
        <div>
          <div className="k14-dock-preview-title">{activeItem.label} · 清漪声学 Aura Glass</div>
          <div className="k14-dock-preview-sub">{activeItem.subtitle}</div>
        </div>
        <span className="k14-dock-badge">{activeItem.badge ?? 'AURA'}</span>
      </div>
    </div>
  );
}

export default NavbarDock;
