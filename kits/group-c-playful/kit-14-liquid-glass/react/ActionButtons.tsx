import React, { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  className?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  defaultFavorited?: boolean;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  onGhostClick?: () => void;
  onFavoriteChange?: (favorited: boolean) => void;
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

const STYLES = `
.k14-btn-stage,
.k14-btn-stage *,
.k14-btn-stage *::before,
.k14-btn-stage *::after {
  box-sizing: border-box;
}
.k14-btn-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 20px 18px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 52%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.86);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k14-btn-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-btn-mesh-orb { position: absolute; border-radius: 999px; }
.k14-btn-mesh-orb-1 {
  width: 230px; height: 230px; top: -65px; left: -35px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.52) 0%, rgba(96, 165, 250, 0.16) 46%, transparent 72%);
}
.k14-btn-mesh-orb-2 {
  width: 210px; height: 210px; bottom: -75px; right: -35px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.5) 0%, rgba(249, 168, 212, 0.18) 48%, transparent 74%);
}
.k14-btn-tray {
  position: relative;
  z-index: 2;
  padding: 16px;
  border-radius: 22px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.76), rgba(244, 249, 255, 0.58)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.84);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 14px 34px -10px rgba(15, 42, 86, 0.14));
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k14-btn-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.k14-btn-primary {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.44);
  background: linear-gradient(180deg, #0a74df 0%, #005ec4 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  box-shadow: var(--k14-shadow-accent, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.48), 0 10px 24px -6px rgba(0, 113, 227, 0.44));
  cursor: pointer;
  transform: translate3d(var(--k14-tx, 0px), var(--k14-ty, 0px), 0);
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 260ms ease, filter 220ms ease;
  --k14-mx: 50%;
  --k14-my: 50%;
}
.k14-btn-primary::before {
  content: "";
  position: absolute;
  top: 1px; left: 14%; right: 14%; height: 44%;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, transparent 100%);
  pointer-events: none;
}
.k14-btn-primary::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(90px circle at var(--k14-mx, 50%) var(--k14-my, 50%), rgba(255, 255, 255, 0.34) 0%, transparent 72%);
  opacity: 0;
  transition: opacity 220ms ease;
  pointer-events: none;
}
.k14-btn-primary:hover::after { opacity: 1; }
.k14-btn-primary:active { transform: translate3d(var(--k14-tx, 0px), var(--k14-ty, 0px), 0) scale(0.975); }
.k14-ripple {
  position: absolute;
  width: 14px; height: 14px; margin-left: -7px; margin-top: -7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.56);
  pointer-events: none;
  animation: k14-ripple-expand 560ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)) forwards;
}
@keyframes k14-ripple-expand {
  from { transform: scale(0.4); opacity: 0.78; }
  to { transform: scale(15); opacity: 0; }
}
.k14-btn-glass {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.84) 0%, rgba(242, 248, 255, 0.62) 100%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  backdrop-filter: blur(18px) saturate(180%);
  color: var(--k14-text, #1d1d1f);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 18px -4px rgba(15, 42, 86, 0.12));
  cursor: pointer;
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 260ms ease;
}
.k14-btn-glass::after {
  content: "";
  position: absolute;
  top: -40%; bottom: -40%; left: -60%; width: 46%;
  background: linear-gradient(115deg, transparent 0%, rgba(255, 255, 255, 0.85) 50%, rgba(56, 189, 248, 0.25) 68%, transparent 100%);
  transform: translateX(0) skewX(-18deg);
  transition: transform 620ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
  pointer-events: none;
}
.k14-btn-glass:hover { transform: translateY(-1px); }
.k14-btn-glass:hover::after { transform: translateX(420%) skewX(-18deg); }
.k14-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid rgba(0, 113, 227, 0.18);
  background: rgba(255, 255, 255, 0.34);
  color: var(--k14-accent, #0071e3);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 240ms ease, border-color 240ms ease, box-shadow 240ms ease,
    transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-btn-ghost:hover {
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(0, 113, 227, 0.38);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 6px 16px -6px rgba(0, 113, 227, 0.2);
  transform: translateY(-1px);
}
.k14-btn-orb {
  position: relative;
  width: 44px; height: 44px; padding: 0; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.84) 0%, rgba(242, 248, 255, 0.62) 100%);
  color: var(--k14-text-secondary, #515158);
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 18px -4px rgba(15, 42, 86, 0.12));
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: transform 320ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), background 260ms ease, color 240ms ease, box-shadow 260ms ease;
}
.k14-btn-orb:hover { transform: scale(1.06); }
.k14-btn-orb[aria-pressed="true"] {
  background: linear-gradient(155deg, rgba(56, 189, 248, 0.22) 0%, rgba(0, 113, 227, 0.18) 100%);
  border-color: rgba(0, 113, 227, 0.42);
  color: var(--k14-accent, #0071e3);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 0.95), 0 8px 20px -4px rgba(0, 113, 227, 0.32);
}
.k14-btn-status {
  position: relative;
  z-index: 2;
  padding: 9px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.95);
  font-size: 12px;
  color: var(--k14-text-secondary, #515158);
  display: flex;
  align-items: center;
  gap: 8px;
}
.k14-btn-status-dot {
  width: 7px; height: 7px; border-radius: 999px;
  background: var(--k14-accent, #0071e3);
  box-shadow: 0 0 8px rgba(0, 113, 227, 0.55);
  flex-shrink: 0;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-btn-tray, .k14-btn-glass { background: rgba(255, 255, 255, 0.92); }
}
.k14-btn-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-btn-stage *,
  .k14-btn-stage *::before,
  .k14-btn-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function ActionButtons({
  className = '',
  primaryLabel = '立即预约试听',
  secondaryLabel = '声学白皮书',
  ghostLabel = '空间音频演示',
  defaultFavorited = false,
  onPrimaryClick,
  onSecondaryClick,
  onGhostClick,
  onFavoriteChange,
}: ActionButtonsProps) {
  const [favorited, setFavorited] = useState<boolean>(defaultFavorited);
  const [hits, setHits] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string>('待机中 · 悬停或点击体验磁吸与液态光学涟漪');
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const primaryRef = useRef<HTMLButtonElement | null>(null);
  const hitsRef = useRef<number>(0);
  const nextRippleIdRef = useRef<number>(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
    };
  }, []);

  const report = (msg: string) => {
    const next = hitsRef.current + 1;
    hitsRef.current = next;
    setHits(next);
    setStatusMsg(`最近交互：${msg} · 折射响应 ${next} 次`);
  };

  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePrimaryMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const btn = primaryRef.current;
    if (!btn || prefersReduced()) return;
    const rect = btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    btn.style.setProperty('--k14-tx', `${((x / rect.width - 0.5) * 7).toFixed(1)}px`);
    btn.style.setProperty('--k14-ty', `${((y / rect.height - 0.5) * 6).toFixed(1)}px`);
    btn.style.setProperty('--k14-mx', `${x.toFixed(1)}px`);
    btn.style.setProperty('--k14-my', `${y.toFixed(1)}px`);
  };

  const handlePrimaryLeave = () => {
    const btn = primaryRef.current;
    if (!btn) return;
    btn.style.setProperty('--k14-tx', '0px');
    btn.style.setProperty('--k14-ty', '0px');
  };

  const handlePrimaryClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!prefersReduced() && primaryRef.current) {
      const rect = primaryRef.current.getBoundingClientRect();
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      const id = nextRippleIdRef.current++;
      setRipples((prev) => [...prev, { id, x, y }]);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 580);
      timersRef.current.set(id, timer);
    }
    report('已预约清漪声学线下试听');
    onPrimaryClick?.();
  };

  const handleFavorite = () => {
    const next = !favorited;
    setFavorited(next);
    report(next ? '已收藏 Aura Glass 空间声学系列' : '已取消收藏');
    onFavoriteChange?.(next);
  };

  return (
    <div className={`k14-stage k14-btn-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-btn-mesh" aria-hidden="true">
        <span className="k14-btn-mesh-orb k14-btn-mesh-orb-1" />
        <span className="k14-btn-mesh-orb k14-btn-mesh-orb-2" />
      </div>

      <div className="k14-btn-tray">
        <div className="k14-btn-row">
          <button
            ref={primaryRef}
            type="button"
            className="k14-btn-primary"
            onPointerMove={handlePrimaryMove}
            onPointerLeave={handlePrimaryLeave}
            onClick={handlePrimaryClick}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
              <path d="M6.6 5.4L10.8 8L6.6 10.6V5.4Z" fill="currentColor" />
            </svg>
            <span>{primaryLabel}</span>
            {ripples.map((r) => (
              <span key={r.id} className="k14-ripple" style={{ left: `${r.x}px`, top: `${r.y}px` }} />
            ))}
          </button>

          <button
            type="button"
            className="k14-btn-glass"
            onClick={() => {
              report('已展开《双腔蓝宝石光学白皮书》');
              onSecondaryClick?.();
            }}
          >
            <span>{secondaryLabel}</span>
          </button>
        </div>

        <div className="k14-btn-row">
          <button
            type="button"
            className="k14-btn-ghost"
            onClick={() => {
              report('已启动 360° 空间声场试听轨');
              onGhostClick?.();
            }}
          >
            <span>{ghostLabel}</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className="k14-btn-orb"
            aria-pressed={favorited}
            aria-label="收藏 Aura Glass 声学空间"
            onClick={handleFavorite}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M10 16.8L8.8 15.7C4.5 11.8 2 9.5 2 6.6C2 4.3 3.8 2.5 6.1 2.5C7.5 2.5 8.8 3.2 10 4.3C11.2 3.2 12.5 2.5 13.9 2.5C16.2 2.5 18 4.3 18 6.6C18 9.5 15.5 11.8 11.2 15.7L10 16.8Z"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="currentColor"
                fillOpacity={favorited ? 0.92 : 0.16}
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="k14-btn-status" role="status" aria-live="polite" data-k14-hits={hits}>
        <span className="k14-btn-status-dot" aria-hidden="true" />
        <span>{statusMsg}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
