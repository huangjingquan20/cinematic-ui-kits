import { useId, useState, type CSSProperties, type PointerEvent } from 'react';

export interface FeatureCardProps {
  frameCode?: string;
  stockCode?: string;
  title?: string;
  description?: string;
  specs?: Array<{ label: string; value: string }>;
  className?: string;
}

const F_STOPS = ['f/1.4', 'f/2.0', 'f/2.8', 'f/4.0', 'f/5.6', 'f/8.0'];
const SHUTTERS = ['1/60s', '1/125s', '1/250s', '1/500s', '1/1000s'];
const ZONES = [
  { label: '高光红晕', rx: 0.78, ry: 0.28 },
  { label: '中灰肤色', rx: 0.5, ry: 0.5 },
  { label: '暗部银盐', rx: 0.22, ry: 0.76 },
];

const STYLES = `
.k20-card-root,
.k20-card-root *,
.k20-card-root *::before,
.k20-card-root *::after {
  box-sizing: border-box;
}
.k20-card-root {
  position: relative;
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  padding: 10px;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  perspective: 900px;
  overflow: hidden;
}
.k20-loupe-mount {
  position: relative;
  background: var(--k20-surface, #211c18);
  border: 1px solid rgba(232, 156, 74, 0.28);
  border-radius: 6px;
  overflow: hidden;
  transform-style: preserve-3d;
  transition: transform 240ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1)),
    border-color 220ms ease;
  box-shadow: 0 18px 34px -20px rgba(0, 0, 0, 0.9);
}
.k20-loupe-sprocket {
  height: 12px;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(180deg, #0d0b0a 0 2.5px, transparent 2.5px 9.5px, #0d0b0a 9.5px 12px),
    repeating-linear-gradient(90deg, transparent 0 6px, #26201a 6px 14px, transparent 14px 22px);
}
.k20-loupe-rebate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 12px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-top: 1px solid rgba(232, 156, 74, 0.14);
  border-bottom: 1px solid rgba(232, 156, 74, 0.14);
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.38);
}
.k20-loupe-window {
  position: relative;
  padding: 14px 14px 12px;
  overflow: hidden;
  background:
    radial-gradient(90% 80% at 85% 15%, rgba(201, 64, 48, 0.12), transparent 60%),
    linear-gradient(180deg, #1d1814 0%, #15110e 100%);
}
.k20-loupe-halation {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(105px circle at var(--k20-mx, 50%) var(--k20-my, 45%), rgba(245, 158, 11, 0.24), transparent 68%),
    radial-gradient(210px circle at var(--k20-mx, 50%) var(--k20-my, 45%), rgba(201, 64, 48, 0.15), transparent 72%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms ease;
  z-index: 1;
}
.k20-loupe-mount:hover .k20-loupe-halation,
.k20-loupe-mount[data-inspecting="true"] .k20-loupe-halation {
  opacity: 1;
}
.k20-loupe-reticle {
  position: absolute;
  left: var(--k20-mx, 50%);
  top: var(--k20-my, 45%);
  width: 64px;
  height: 64px;
  margin-left: -32px;
  margin-top: -32px;
  border-radius: 50%;
  border: 1px solid rgba(232, 156, 74, 0.48);
  box-shadow: 0 0 18px rgba(245, 158, 11, 0.22), inset 0 0 12px rgba(245, 158, 11, 0.12);
  opacity: 0;
  pointer-events: none;
  transition: opacity 200ms ease;
  z-index: 2;
}
.k20-loupe-reticle::before,
.k20-loupe-reticle::after {
  content: "";
  position: absolute;
  background: rgba(232, 156, 74, 0.55);
}
.k20-loupe-reticle::before { left: 50%; top: 8px; bottom: 8px; width: 1px; margin-left: -0.5px; }
.k20-loupe-reticle::after { top: 50%; left: 8px; right: 8px; height: 1px; margin-top: -0.5px; }
.k20-loupe-mount:hover .k20-loupe-reticle,
.k20-loupe-mount[data-inspecting="true"] .k20-loupe-reticle {
  opacity: 1;
}
.k20-loupe-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.06;
  pointer-events: none;
  z-index: 0;
}
.k20-loupe-content {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k20-loupe-top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.k20-lens-badge {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 35%, rgba(245, 158, 11, 0.36), rgba(201, 64, 48, 0.18) 52%, #0d0b0a 78%);
  border: 1px solid rgba(232, 156, 74, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 18px rgba(245, 158, 11, 0.2);
}
.k20-loupe-titles {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.k20-loupe-kicker {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k20-accent, #e89c4a);
}
.k20-loupe-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--k20-text, #f3e9dc);
}
.k20-loupe-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--k20-text-muted, #b5a28f);
}
.k20-loupe-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: rgba(13, 11, 10, 0.86);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.22));
  border-radius: var(--k20-radius-sm, 4px);
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--k20-accent, #e89c4a);
}
.k20-loupe-zone-btn {
  appearance: none;
  padding: 4px 8px;
  background: var(--k20-surface, #211c18);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid rgba(200, 155, 84, 0.45);
  border-radius: 3px;
  font-size: 10.5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 160ms ease, background-color 160ms ease;
}
.k20-loupe-zone-btn:hover {
  border-color: var(--k20-halation, #f59e0b);
  background: var(--k20-surface-hi, #2a231e);
}
.k20-card-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-card-root *,
  .k20-card-root *::before,
  .k20-card-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k20-loupe-mount { transform: none !important; }
}
`;

export function FeatureCard({
  frameCode = '▶ 18A',
  stockCode = 'KODAK 5219 · 500T',
  title = '钨丝红晕 · 电影级银盐光学特性',
  description = '去除防光晕碳层后，强光源在红色乳剂层产生温暖琥珀与朱红双层红晕，保留暗部颗粒层次与 14 档柔和高光过渡。',
  specs,
  className = '',
}: FeatureCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k20-grain-feature-${uid}`;
  const [inspecting, setInspecting] = useState(false);
  const [zoneIdx, setZoneIdx] = useState(0);
  const [coords, setCoords] = useState({ mx: '50%', my: '45%', rotX: 0, rotY: 0 });
  const [telemetry, setTelemetry] = useState('f/1.4 · 1/125s · EV +0.3 · X:50% Y:45%');

  const applyPoint = (rx: number, ry: number, withTilt: boolean) => {
    const cx = Math.max(0, Math.min(1, rx));
    const cy = Math.max(0, Math.min(1, ry));
    const fIdx = Math.min(F_STOPS.length - 1, Math.floor(cx * F_STOPS.length));
    const sIdx = Math.min(SHUTTERS.length - 1, Math.floor((1 - cy) * SHUTTERS.length));
    const evNum = ((cx - 0.4) * 1.7).toFixed(1);
    const evStr = `${Number(evNum) >= 0 ? '+' : ''}${evNum}`;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCoords({
      mx: `${(cx * 100).toFixed(1)}%`,
      my: `${(cy * 100).toFixed(1)}%`,
      rotX: withTilt && !reduceMotion ? Number((-(cy - 0.5) * 11).toFixed(2)) : 0,
      rotY: withTilt && !reduceMotion ? Number(((cx - 0.5) * 11).toFixed(2)) : 0,
    });
    setTelemetry(
      `${F_STOPS[fIdx] ?? 'f/1.4'} · ${SHUTTERS[sIdx] ?? '1/125s'} · EV ${evStr} · X:${Math.round(cx * 100)}% Y:${Math.round(cy * 100)}%`
    );
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setInspecting(true);
    applyPoint((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, true);
  };

  const handleLeave = () => {
    setInspecting(false);
    setCoords((prev) => ({ ...prev, rotX: 0, rotY: 0 }));
    setTelemetry('f/1.4 · 1/125s · EV +0.3 · X:50% Y:45%');
  };

  const mountStyle = {
    transform: `rotateX(${coords.rotX}deg) rotateY(${coords.rotY}deg)`,
  } as CSSProperties;

  const windowStyle = {
    '--k20-mx': coords.mx,
    '--k20-my': coords.my,
  } as CSSProperties;

  const kickerText = specs && specs.length > 0
    ? specs.map((s) => `${s.label} ${s.value}`).join(' · ')
    : '50MM F/1.4 · CONTACT SHEET LOUPE';

  const currentZone = ZONES[zoneIdx] ?? ZONES[0];

  return (
    <div className={`k20-card-root ${className}`.trim()} data-k20-feature="">
      <style>{STYLES}</style>
      <article
        className="k20-loupe-mount"
        style={mountStyle}
        data-inspecting={inspecting ? 'true' : 'false'}
        onPointerLeave={handleLeave}
      >
        <div className="k20-loupe-sprocket" aria-hidden="true" />
        <div className="k20-loupe-rebate">
          <span>
            {frameCode} · {stockCode}
          </span>
          <span>ANFANG OPTICAL</span>
        </div>

        <div className="k20-loupe-window" style={windowStyle} onPointerMove={handleMove}>
          <svg className="k20-loupe-grain" aria-hidden="true">
            <defs>
              <filter id={grainId}>
                <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
              </filter>
            </defs>
            <rect width="100%" height="100%" filter={`url(#${grainId})`} />
          </svg>

          <div className="k20-loupe-halation" aria-hidden="true" />
          <div className="k20-loupe-reticle" aria-hidden="true" />

          <div className="k20-loupe-content">
            <div className="k20-loupe-top">
              <div className="k20-lens-badge" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="#e89c4a" strokeWidth="1.4">
                  <circle cx="18" cy="18" r="14" strokeOpacity="0.5" />
                  <circle cx="18" cy="18" r="8" stroke="#f59e0b" />
                  <circle cx="18" cy="18" r="2.5" fill="#c94030" stroke="none" />
                  <path d="M18 2v4M18 30v4M2 18h4M30 18h4" strokeLinecap="round" />
                </svg>
              </div>
              <div className="k20-loupe-titles">
                <span className="k20-loupe-kicker">{kickerText}</span>
                <h3 className="k20-loupe-title">{title}</h3>
              </div>
            </div>

            <p className="k20-loupe-desc">{description}</p>

            <div className="k20-loupe-hud">
              <span aria-live="polite">{telemetry}</span>
              <button
                type="button"
                className="k20-loupe-zone-btn"
                onClick={() => {
                  const next = (zoneIdx + 1) % ZONES.length;
                  const nextZone = ZONES[next];
                  setZoneIdx(next);
                  setInspecting(true);
                  if (nextZone) applyPoint(nextZone.rx, nextZone.ry, false);
                }}
              >
                检片：{currentZone?.label ?? '高光红晕'}
              </button>
            </div>
          </div>
        </div>

        <div className="k20-loupe-sprocket" aria-hidden="true" />
      </article>
    </div>
  );
}

export default FeatureCard;
