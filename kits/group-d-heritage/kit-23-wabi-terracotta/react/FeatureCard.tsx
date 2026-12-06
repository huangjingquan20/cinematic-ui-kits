import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export type KilnZoneKey = 'hearth' | 'belly' | 'flue';

export interface KilnZoneSpec {
  readonly key: KilnZoneKey;
  readonly label: string;
  readonly pill: string;
  readonly heading: string;
  readonly desc: string;
  readonly grog: string;
  readonly shrink: string;
  readonly ash: string;
  readonly stops: readonly [string, string, string];
  readonly ashStops: readonly [string, string];
}

export interface FeatureCardProps {
  readonly eyebrow?: string;
  readonly initialZone?: KilnZoneKey;
  readonly zones?: readonly KilnZoneSpec[];
  readonly className?: string;
}

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const DEFAULT_ZONES: readonly KilnZoneSpec[] = [
  {
    key: 'hearth',
    label: '火膛口',
    pill: '火膛口 · 1260°C',
    heading: '火膛赤砂宽腹陶罐',
    desc: '直面松木火舌，胎肩堆积厚润自然松灰釉，呈现赤铁与暗橄榄窑变交界。',
    grog: '18.5%',
    shrink: '13.2%',
    ash: '厚玻松灰',
    stops: ['#c9734d', '#9f4c2d', '#6e321e'],
    ashStops: ['#c79a6b', '#526348'],
  },
  {
    key: 'belly',
    label: '窑腹',
    pill: '窑腹中段 · 1210°C',
    heading: '窑腹温润粗陶花器',
    desc: '受热匀缓，红砂原土烧出柔和暖赭与淡枯草斑，触感温厚近乎原木。',
    grog: '15.0%',
    shrink: '11.8%',
    ash: '细点胡麻',
    stops: ['#d2855f', '#b25b3a', '#7e3f27'],
    ashStops: ['#e0bc8f', '#8d7356'],
  },
  {
    key: 'flue',
    label: '烟道',
    pill: '烟道尾位 · 1150°C',
    heading: '烟道熏胎墨褐陶瓮',
    desc: '柴烟长时回旋熏染，器表保留哑光粗砂颗粒与微炭黑过渡晕边。',
    grog: '22.0%',
    shrink: '10.4%',
    ash: '哑光炭晕',
    stops: ['#9c654d', '#6d4738', '#442c22'],
    ashStops: ['#79886e', '#3a342e'],
  },
];

const STYLES = `
.k23-vessel-root,
.k23-vessel-root *,
.k23-vessel-root *::before,
.k23-vessel-root *::after {
  box-sizing: border-box;
}
.k23-vessel-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 22px 14px 20px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(circle 180px at var(--k23-lx, 32%) var(--k23-ly, 38%), rgba(199, 154, 107, 0.22), transparent 72%),
    radial-gradient(rgba(150, 70, 40, 0.08) 1px, transparent 1px);
  background-size: 100% 100%, 22px 22px;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 16px 32px -18px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-vessel-layout {
  display: grid;
  grid-template-columns: 162px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}
.k23-vessel-wheel {
  position: relative;
  width: 162px;
  height: 162px;
  margin: 0 auto;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, var(--k23-surface, #faf5ee) 0%, var(--k23-surface-deep, #e6dcd0) 68%, #d9cab9 100%);
  border: 1.5px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 4px 10px rgba(44, 34, 29, 0.12),
    0 6px 14px -8px rgba(44, 34, 29, 0.28);
  display: grid;
  place-items: center;
}
.k23-vessel-svg {
  width: 126px;
  height: 126px;
  display: block;
}
.k23-vessel-kiln-pill {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-accent-deep, #964628);
  border: 1px solid var(--k23-border, #d4c5b5);
  white-space: nowrap;
}
.k23-vessel-body {
  min-width: 0;
}
.k23-vessel-eyebrow {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k23-accent-deep, #964628);
  margin-bottom: 4px;
}
.k23-vessel-heading {
  margin: 0 0 6px;
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 17px;
  line-height: 1.3;
  color: var(--k23-text, #2c221d);
}
.k23-vessel-desc {
  margin: 0 0 11px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--k23-muted, #5e4e44);
}
.k23-vessel-zones {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 11px;
}
.k23-vessel-zbtn {
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-text, #2c221d);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 10px 8px 12px 9px;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
}
.k23-vessel-zbtn[aria-pressed="true"] {
  background-color: var(--k23-accent-deep, #964628);
  border-color: var(--k23-accent-deep, #964628);
  color: #ffffff;
}
.k23-vessel-zbtn:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-vessel-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.k23-vessel-spec {
  padding: 6px 7px;
  border-radius: 10px 7px 11px 8px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  min-width: 0;
}
.k23-vessel-spec-k {
  display: block;
  font-size: 10px;
  color: var(--k23-muted, #5e4e44);
  margin-bottom: 2px;
}
.k23-vessel-spec-v {
  display: block;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 450px) {
  .k23-vessel-layout {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .k23-vessel-wheel {
    width: 132px;
    height: 132px;
  }
  .k23-vessel-svg {
    width: 102px;
    height: 102px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-vessel-root,
  .k23-vessel-root *,
  .k23-vessel-root *::before,
  .k23-vessel-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function FeatureCard({
  eyebrow = 'SUYAO · 窑位落灰实录',
  initialZone = 'hearth',
  zones = DEFAULT_ZONES,
  className = '',
}: FeatureCardProps = {}) {
  const safeZones = zones.length > 0 ? zones : DEFAULT_ZONES;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyGradId = `k23-f-body-${uid}`;
  const ashGradId = `k23-f-ash-${uid}`;

  const [zoneKey, setZoneKey] = useState<KilnZoneKey>(initialZone);
  const [lightPos, setLightPos] = useState<{ x: string; y: string }>({ x: '32%', y: '38%' });

  const active = safeZones.find((z) => z.key === zoneKey) ?? safeZones[0] ?? DEFAULT_ZONES[0];
  const rootStyle: CssVars = { '--k23-lx': lightPos.x, '--k23-ly': lightPos.y };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setLightPos({
      x: `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`,
      y: `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`,
    });
  };

  if (!active) return null;

  return (
    <div
      className={`k23-kiln-root k23-vessel-root${className ? ` ${className}` : ''}`}
      data-zone={active.key}
      style={rootStyle}
      onPointerMove={handlePointerMove}
    >
      <style>{STYLES}</style>
      <div className="k23-vessel-layout">
        <div className="k23-vessel-wheel">
          <svg className="k23-vessel-svg" viewBox="0 0 140 140" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={bodyGradId} x1="28" y1="20" x2="112" y2="118" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={active.stops[0]} />
                <stop offset="56%" stopColor={active.stops[1]} />
                <stop offset="100%" stopColor={active.stops[2]} />
              </linearGradient>
              <linearGradient id={ashGradId} x1="36" y1="30" x2="98" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={active.ashStops[0]} stopOpacity="0.88" />
                <stop offset="100%" stopColor={active.ashStops[1]} stopOpacity="0.12" />
              </linearGradient>
            </defs>
            <circle cx="70" cy="70" r="58" stroke="#d4c5b5" strokeWidth="1" strokeDasharray="3 4" />
            <ellipse cx="70" cy="112" rx="34" ry="8" fill="#2c221d" fillOpacity="0.16" />
            <path
              d="M52 28c6-3 30-3 36 0l-2 11c12 10 20 24 18 42-2 17-12 27-21 31H57c-9-4-19-14-21-31-2-18 6-32 18-42l-2-11Z"
              fill={`url(#${bodyGradId})`}
            />
            <path
              d="M50 39c14 6 28 7 40 0 10 9 15 21 13 33-8 6-18 9-29 8-12-1-24-7-34-14 1-11 4-20 10-27Z"
              fill={`url(#${ashGradId})`}
            />
            <ellipse cx="70" cy="28" rx="18" ry="4.5" fill="#703520" stroke="#e6dcd0" strokeWidth="1.2" />
            <path d="M44 74c15 5 35 6 52 1" stroke="#f2ebe3" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M47 89c14 4 31 4 46 0" stroke="#2c221d" strokeOpacity="0.24" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span className="k23-vessel-kiln-pill">{active.pill}</span>
        </div>

        <div className="k23-vessel-body">
          <div className="k23-vessel-eyebrow">{eyebrow}</div>
          <h3 className="k23-vessel-heading">{active.heading}</h3>
          <p className="k23-vessel-desc">{active.desc}</p>

          <div className="k23-vessel-zones" role="group" aria-label="选择窑位">
            {safeZones.map((zone) => (
              <button
                key={zone.key}
                type="button"
                className="k23-vessel-zbtn"
                aria-pressed={zone.key === active.key}
                onClick={() => setZoneKey(zone.key)}
              >
                {zone.label}
              </button>
            ))}
          </div>

          <div className="k23-vessel-specs">
            <div className="k23-vessel-spec">
              <span className="k23-vessel-spec-k">含砂率</span>
              <span className="k23-vessel-spec-v">{active.grog}</span>
            </div>
            <div className="k23-vessel-spec">
              <span className="k23-vessel-spec-k">缩水率</span>
              <span className="k23-vessel-spec-v">{active.shrink}</span>
            </div>
            <div className="k23-vessel-spec">
              <span className="k23-vessel-spec-k">落灰纹</span>
              <span className="k23-vessel-spec-v">{active.ash}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
