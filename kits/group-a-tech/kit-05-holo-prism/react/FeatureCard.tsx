import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface HoloMediumSpec {
  id: string;
  name: string;
  nd: string;
  vd: string;
  spread: number;
  baseDelta: number;
}

export interface FeatureCardProps {
  title?: string;
  media?: readonly HoloMediumSpec[];
  defaultMediumIndex?: number;
  className?: string;
}

const DEFAULT_MEDIA: readonly HoloMediumSpec[] = [
  { id: 'bk7', name: 'BK7 光学玻璃', nd: '1.52', vd: '64.2', spread: 1.0, baseDelta: 14.8 },
  { id: 'sf11', name: 'SF11 高色散火石', nd: '1.78', vd: '25.8', spread: 1.48, baseDelta: 24.6 },
  { id: 'linbo3', name: 'LiNbO₃ 铌酸锂', nd: '2.21', vd: '18.4', spread: 1.85, baseDelta: 33.2 }
];

const FALLBACK_MEDIUM: HoloMediumSpec = {
  id: 'bk7',
  name: 'BK7 光学玻璃',
  nd: '1.52',
  vd: '64.2',
  spread: 1.0,
  baseDelta: 14.8
};

const RAY_COLORS = ['#c084fc', '#38f2e6', '#f6cf57', '#f26bb8'] as const;
const RAY_OFFSETS = [-32, -11, 11, 32] as const;

const STYLES = `
.k05-lns-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 20px;
  background-color: var(--k05-surface, #15112a);
  background-image:
    radial-gradient(240px circle at var(--k05-mx, 50%) var(--k05-my, 44%), rgba(192, 132, 252, 0.16), transparent 68%),
    linear-gradient(160deg, rgba(29, 23, 58, 0.92) 0%, var(--k05-bg, #0b0918) 100%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 22px 46px -20px rgba(4, 2, 14, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.22);
  overflow: hidden;
  overflow: clip;
}
.k05-lns-root, .k05-lns-root *, .k05-lns-root *::before, .k05-lns-root *::after { box-sizing: border-box; }
.k05-lns-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.k05-lns-title { margin: 0; font-size: 14.5px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-lns-badge {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(56, 242, 230, 0.14);
  border: 1px solid rgba(56, 242, 230, 0.4);
  color: var(--k05-accent-alt, #38f2e6);
  white-space: nowrap;
}
.k05-lns-bench {
  position: relative;
  border-radius: 14px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid var(--k05-border, #2c2452);
  padding: 8px;
  overflow: hidden;
  cursor: crosshair;
}
.k05-lns-bench::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, transparent 22%, rgba(192, 132, 252, 0.08) 44%, rgba(56, 242, 230, 0.09) 56%, transparent 78%);
  pointer-events: none;
}
.k05-lns-svg { display: block; width: 100%; height: 122px; }
.k05-lns-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(44, 36, 82, 0.8);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k05-muted, #b4a9d6);
}
.k05-lns-hud strong { color: var(--k05-text, #f3eeff); font-weight: 600; }
.k05-lns-media { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.k05-lns-pill {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-muted, #b4a9d6);
  border-radius: 11px;
  padding: 8px 6px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-lns-pill:hover { color: var(--k05-text, #f3eeff); border-color: rgba(192, 132, 252, 0.55); }
.k05-lns-pill[aria-pressed="true"] {
  color: var(--k05-text, #f3eeff);
  border-color: var(--k05-accent, #c084fc);
  background: linear-gradient(135deg, rgba(192, 132, 252, 0.24), rgba(56, 242, 230, 0.14));
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.26);
}
.k05-lns-pill:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k05-lns-root, .k05-lns-root *, .k05-lns-root *::before, .k05-lns-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function FeatureCard({
  title = '衍射晶体棱镜光具座',
  media = DEFAULT_MEDIA,
  defaultMediumIndex = 0,
  className = ''
}: FeatureCardProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `k05-lns-g-${uid}`;
  const safeMedia = media.length > 0 ? media : DEFAULT_MEDIA;
  const clamped = Math.max(0, Math.min(defaultMediumIndex, safeMedia.length - 1));

  const [mediumIdx, setMediumIdx] = useState<number>(clamped);
  const [tiltNorm, setTiltNorm] = useState<number>(0);
  const [spot, setSpot] = useState<{ mx: string; my: string }>({ mx: '50%', my: '44%' });

  const safeIdx = Math.max(0, Math.min(mediumIdx, safeMedia.length - 1));
  const currentMedium = safeMedia[safeIdx] ?? FALLBACK_MEDIUM;

  const inY = Math.round(78 + tiltNorm * 22);
  const hitY = Math.round(62 + tiltNorm * 10);
  const centerExit = 60 - tiltNorm * 14;
  const corePoints = `165,${hitY} 242,${Math.round(48 + tiltNorm * 4)} 251,${Math.round(72 + tiltNorm * 4)}`;
  const theta = (32 + tiltNorm * 16).toFixed(1);
  const delta = (currentMedium.baseDelta + Math.abs(tiltNorm) * 4.2).toFixed(1);

  const onBenchMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    setTiltNorm(Math.max(-1, Math.min(1, (ry - 0.5) * 2)));
    setSpot({ mx: `${Math.round(rx * 100)}%`, my: `${Math.round(ry * 100)}%` });
  };

  const rootStyle = {
    '--k05-mx': spot.mx,
    '--k05-my': spot.my
  } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-lns-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="全息棱镜折射光路卡">
        <div className="k05-lns-top">
          <h3 className="k05-lns-title">{title}</h3>
          <span className="k05-lns-badge">
            nD {currentMedium.nd} · Vd {currentMedium.vd}
          </span>
        </div>

        <div
          className="k05-lns-bench"
          onPointerMove={onBenchMove}
          onPointerLeave={() => {
            setTiltNorm(0);
            setSpot({ mx: '50%', my: '44%' });
          }}
        >
          <svg className="k05-lns-svg" viewBox="0 0 420 122" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#38f2e6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#f26bb8" stopOpacity="0.32" />
              </linearGradient>
            </defs>
            <line x1="14" y1={inY} x2="165" y2={hitY} stroke="#f3eeff" strokeWidth="2.2" strokeLinecap="round" />
            <polygon points={corePoints} fill="rgba(243,238,255,0.12)" />
            {RAY_OFFSETS.map((off, i) => {
              const y1 = Math.round(48 + i * 8 + tiltNorm * 4);
              const y2 = Math.max(10, Math.min(112, Math.round(centerExit + off * currentMedium.spread)));
              return (
                <line
                  key={RAY_COLORS[i]}
                  x1={242 + i * 3}
                  y1={y1}
                  x2="404"
                  y2={y2}
                  stroke={RAY_COLORS[i]}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              );
            })}
            <polygon points="210,12 276,108 144,108" fill={`url(#${gradId})`} stroke="#f3eeff" strokeOpacity="0.72" strokeWidth="1.4" />
            <line x1="210" y1="15" x2="210" y2="106" stroke="#38f2e6" strokeOpacity="0.24" strokeDasharray="3 3" />
          </svg>

          <div className="k05-lns-hud" aria-live="polite">
            <span>
              入射角 <strong>θi {theta}°</strong>
            </span>
            <span>
              色散角 <strong>Δλ {delta}°</strong>
            </span>
            <span>{currentMedium.name}</span>
          </div>
        </div>

        <div className="k05-lns-media" role="group" aria-label="选择棱镜介质">
          {safeMedia.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              className="k05-lns-pill"
              aria-pressed={idx === safeIdx}
              onClick={() => setMediumIdx(idx)}
            >
              {m.name}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

export default FeatureCard;
