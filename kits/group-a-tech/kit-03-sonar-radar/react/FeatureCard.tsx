import { useId, useState } from 'react';
import type { PointerEvent } from 'react';

export type SonarScopeMode = 'active' | 'passive';

export interface RadarContact {
  id: string;
  x: number;
  y: number;
  azm: string;
  rng: string;
}

export interface FeatureCardProps {
  callsign?: string;
  heading?: string;
  defaultMode?: SonarScopeMode;
  contacts?: RadarContact[];
  onModeChange?: (mode: SonarScopeMode) => void;
  className?: string;
}

const DEFAULT_CONTACTS: RadarContact[] = [
  { id: 'B-01', x: 84, y: 40, azm: '042°', rng: '2.4 NM' },
  { id: 'B-02', x: 44, y: 82, azm: '226°', rng: '3.1 NM' },
  { id: 'B-03', x: 92, y: 86, azm: '132°', rng: '4.6 NM' },
];

const STYLES = `
.k03-rad-root,
.k03-rad-root *,
.k03-rad-root *::before,
.k03-rad-root *::after { box-sizing: border-box; }
.k03-rad-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(160deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
  --k03-rad-tone: var(--k03-accent, #10f5a0);
}
.k03-rad-root[data-mode="passive"] { --k03-rad-tone: var(--k03-accent-alt, #38e8ff); }
.k03-rad-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(19, 66, 76, 0.8);
}
.k03-rad-callsign {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
}
.k03-rad-modes {
  display: inline-flex;
  gap: 4px;
  background: rgba(4, 17, 20, 0.92);
  border: 1px solid var(--k03-border, #13424c);
  padding: 2px;
  border-radius: 3px;
}
.k03-rad-mode-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k03-muted, #7eb8b2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 2px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease;
}
.k03-rad-mode-btn[aria-pressed="true"] {
  background: var(--k03-rad-tone);
  color: var(--k03-ink-on-accent, #041114);
}
.k03-rad-body {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}
.k03-rad-scope-box {
  position: relative;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: radial-gradient(circle at center, rgba(16, 245, 160, 0.12) 0%, rgba(4, 17, 20, 0.96) 72%);
  border: 1px solid rgba(16, 245, 160, 0.35);
  overflow: hidden;
  overflow: clip;
  cursor: crosshair;
  touch-action: none;
}
.k03-rad-root[data-mode="passive"] .k03-rad-scope-box {
  background: radial-gradient(circle at center, rgba(56, 232, 255, 0.13) 0%, rgba(4, 17, 20, 0.96) 72%);
  border-color: rgba(56, 232, 255, 0.4);
}
.k03-rad-svg { display: block; width: 100%; height: 100%; }
.k03-rad-sweep-group { transform-origin: 64px 64px; animation: k03-rad-sweep 4.8s linear infinite; }
@keyframes k03-rad-sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.k03-rad-blip { animation: k03-rad-blip 2.4s ease-in-out infinite; }
@keyframes k03-rad-blip { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.k03-rad-info { min-width: 0; display: flex; flex-direction: column; gap: 7px; }
.k03-rad-h { margin: 0; font-size: 14px; font-weight: 700; color: var(--k03-text, #e2fdf4); line-height: 1.3; }
.k03-rad-desc { margin: 0; font-size: 11px; line-height: 1.48; color: var(--k03-muted, #7eb8b2); }
.k03-rad-coords { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.k03-rad-metric {
  background: rgba(4, 17, 20, 0.88);
  border: 1px solid rgba(19, 66, 76, 0.9);
  border-radius: 3px;
  padding: 5px 7px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}
.k03-rad-metric-k { display: block; font-size: 9px; letter-spacing: 0.06em; color: var(--k03-muted, #7eb8b2); }
.k03-rad-metric-v { display: block; font-size: 12px; font-weight: 700; color: var(--k03-rad-tone); }
.k03-rad-target-btn {
  appearance: none;
  border: 1px solid rgba(16, 245, 160, 0.36);
  background: rgba(16, 245, 160, 0.08);
  color: var(--k03-rad-tone);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  padding: 6px 8px;
  border-radius: 3px;
  cursor: pointer;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}
.k03-rad-root[data-mode="passive"] .k03-rad-target-btn {
  border-color: rgba(56, 232, 255, 0.4);
  background: rgba(56, 232, 255, 0.09);
}
.k03-rad-target-btn:hover { background: rgba(16, 245, 160, 0.16); }
.k03-rad-mode-btn:focus-visible,
.k03-rad-target-btn:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
@media (max-width: 420px) {
  .k03-rad-body { grid-template-columns: 104px minmax(0, 1fr); gap: 10px; }
  .k03-rad-scope-box { width: 104px; height: 104px; }
  .k03-rad-h { font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .k03-rad-root, .k03-rad-root *, .k03-rad-root *::before, .k03-rad-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k03-rad-sweep-group, .k03-rad-blip { animation: none !important; }
}
`;

export function FeatureCard({
  callsign = 'SCOPE · STA-03',
  heading = '深海相控阵回波追踪',
  defaultMode = 'active',
  contacts = DEFAULT_CONTACTS,
  onModeChange,
  className = '',
}: FeatureCardProps) {
  const uid = useId().replace(/:/g, '');
  const safeContacts = contacts.length > 0 ? contacts : DEFAULT_CONTACTS;
  const [mode, setMode] = useState<SonarScopeMode>(defaultMode === 'passive' ? 'passive' : 'active');
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const currentTarget = safeContacts[targetIdx % safeContacts.length] ?? safeContacts[0]!;
  const [hoverPoint, setHoverPoint] = useState<{ x: number; y: number; azm: string; rng: string } | null>(null);

  const activePoint = hoverPoint ?? currentTarget;
  const isPassive = mode === 'passive';
  const toneHex = isPassive ? '#38e8ff' : '#10f5a0';
  const gradActiveId = `${uid}-ga`;
  const gradPassiveId = `${uid}-gp`;

  const switchMode = (next: SonarScopeMode) => {
    setMode(next);
    onModeChange?.(next);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 128;
    const ny = ((e.clientY - rect.top) / rect.height) * 128;
    const dx = nx - 64;
    const dy = ny - 64;
    const dist = Math.min(54, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const deg = Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360);
    setHoverPoint({
      x: 64 + Math.cos(angle) * dist,
      y: 64 + Math.sin(angle) * dist,
      azm: `${String(deg).padStart(3, '0')}°`,
      rng: `${((dist / 54) * 6.0).toFixed(1)} NM`,
    });
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-rad-root ${className}`.trim()} data-mode={mode} aria-label="极坐标雷达视界卡">
        <div className="k03-rad-head">
          <span className="k03-rad-callsign">{callsign}</span>
          <div className="k03-rad-modes" role="group" aria-label="声呐工作模式">
            <button
              type="button"
              className="k03-rad-mode-btn"
              aria-pressed={!isPassive}
              onClick={() => switchMode('active')}
            >
              主动声呐
            </button>
            <button
              type="button"
              className="k03-rad-mode-btn"
              aria-pressed={isPassive}
              onClick={() => switchMode('passive')}
            >
              被动监听
            </button>
          </div>
        </div>
        <div className="k03-rad-body">
          <div
            className="k03-rad-scope-box"
            role="img"
            aria-label="极坐标雷达示波屏"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverPoint(null)}
          >
            <svg className="k03-rad-svg" viewBox="0 0 128 128" aria-hidden="true">
              <defs>
                <radialGradient id={gradActiveId} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10f5a0" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#10f5a0" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={gradPassiveId} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#38e8ff" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#38e8ff" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="64" cy="64" r="56" fill="none" stroke="rgba(126,184,178,0.28)" strokeWidth="1" />
              <circle cx="64" cy="64" r="38" fill="none" stroke="rgba(126,184,178,0.24)" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="64" cy="64" r="20" fill="none" stroke="rgba(126,184,178,0.24)" strokeWidth="1" />
              <line x1="64" y1="6" x2="64" y2="122" stroke="rgba(126,184,178,0.2)" strokeWidth="1" />
              <line x1="6" y1="64" x2="122" y2="64" stroke="rgba(126,184,178,0.2)" strokeWidth="1" />
              <g className="k03-rad-sweep-group">
                <path
                  d="M64 64 L64 8 A56 56 0 0 1 108 30 Z"
                  fill={`url(#${isPassive ? gradPassiveId : gradActiveId})`}
                />
                <line x1="64" y1="64" x2="64" y2="8" stroke={toneHex} strokeWidth="1.5" />
              </g>
              {safeContacts.map((c, i) => (
                <circle
                  key={c.id}
                  className="k03-rad-blip"
                  cx={c.x}
                  cy={c.y}
                  r={i === 0 ? 3 : 2.5}
                  fill={i === 1 ? '#38e8ff' : '#10f5a0'}
                />
              ))}
              <g>
                <line x1={activePoint.x} y1={activePoint.y - 10} x2={activePoint.x} y2={activePoint.y + 10} stroke="#e2fdf4" strokeWidth="1" opacity="0.85" />
                <line x1={activePoint.x - 10} y1={activePoint.y} x2={activePoint.x + 10} y2={activePoint.y} stroke="#e2fdf4" strokeWidth="1" opacity="0.85" />
                <circle cx={activePoint.x} cy={activePoint.y} r="6" fill="none" stroke={toneHex} strokeWidth="1.2" />
              </g>
            </svg>
          </div>
          <div className="k03-rad-info">
            <h3 className="k03-rad-h">{heading}</h3>
            <p className="k03-rad-desc">
              {isPassive
                ? '静默被动水听阵列已启用：零主动辐射，捕获低频螺旋桨与洋流特征。'
                : '移动指针扫描目标方位角，支持零辐射被动水听切换。'}
            </p>
            <div className="k03-rad-coords">
              <div className="k03-rad-metric">
                <span className="k03-rad-metric-k">AZIMUTH</span>
                <span className="k03-rad-metric-v">{activePoint.azm}</span>
              </div>
              <div className="k03-rad-metric">
                <span className="k03-rad-metric-k">RANGE</span>
                <span className="k03-rad-metric-v">{activePoint.rng}</span>
              </div>
            </div>
            <button
              type="button"
              className="k03-rad-target-btn"
              onClick={() => {
                setHoverPoint(null);
                setTargetIdx((i) => (i + 1) % safeContacts.length);
              }}
            >
              <span>锁定目标 · {currentTarget.id}</span>
              <span>切换 ↻</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export default FeatureCard;
