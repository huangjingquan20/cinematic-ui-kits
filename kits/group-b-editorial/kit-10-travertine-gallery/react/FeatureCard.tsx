import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export type SkylightAngle = '30' | '90' | '150';

export interface FeatureCardProps {
  accessionCode?: string;
  title?: string;
  description?: string;
  tags?: string[];
  defaultAngle?: SkylightAngle;
  className?: string;
}

const ANGLE_OPTIONS: Array<{ angle: SkylightAngle; label: string; note: string; sx: number }> = [
  { angle: '30', label: '晨光 30°', note: '晨光斜射 30° · 340 lx', sx: 28 },
  { angle: '90', label: '正午 90°', note: '天窗漫射 90° · 460 lx', sx: 50 },
  { angle: '150', label: '暮色 150°', note: '暮色暖光 150° · 290 lx', sx: 72 },
];

const DEFAULT_TAGS = ['罗马蒂沃利矿脉', '32 × 14 cm', '哑光精磨'];

const STYLES = `
.k10-feat-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k10-feat-root,
.k10-feat-root *,
.k10-feat-root *::before,
.k10-feat-root *::after {
  box-sizing: border-box;
}
.k10-feat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k10-feat-acc {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k10-accent, #7c634b);
}
.k10-feat-angles {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background-color: var(--k10-trough, #e0d7c7);
  border: 1px solid var(--k10-border, #d5ccbe);
}
.k10-feat-angle {
  appearance: none;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--k10-muted, #5c554c);
  font-family: inherit;
  font-size: 10.5px;
  padding: 3px 9px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-feat-angle[aria-pressed='true'] {
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(38, 35, 32, 0.12);
}
.k10-feat-niche {
  position: relative;
  width: 100%;
  max-width: 340px;
  margin: 0 auto 12px;
  padding: 12px 12px 0;
  border-radius: 170px 170px 8px 8px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 10px 24px rgba(38, 35, 32, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.7);
  overflow: hidden;
}
.k10-feat-skylight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse 74% 68% at var(--k10-feat-sx, 50%) 12%, rgba(255, 251, 240, 0.72), transparent 72%);
  transition: background 0.35s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-feat-svg {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 186px;
  display: block;
}
.k10-feat-beam {
  transition: transform 0.4s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)), opacity 0.3s;
  transform-origin: 150px 0px;
}
.k10-feat-root[data-angle='30'] .k10-feat-beam {
  transform: skewX(18deg) translateX(-16px);
}
.k10-feat-root[data-angle='150'] .k10-feat-beam {
  transform: skewX(-18deg) translateX(16px);
}
.k10-feat-cast {
  transition: transform 0.4s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-feat-root[data-angle='30'] .k10-feat-cast {
  transform: translateX(14px) scaleX(1.15);
}
.k10-feat-root[data-angle='150'] .k10-feat-cast {
  transform: translateX(-14px) scaleX(1.15);
}
.k10-feat-placard {
  padding: 11px 13px;
  border-radius: 8px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k10-feat-plhead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k10-feat-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--k10-text, #262320);
}
.k10-feat-lightnote {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
}
.k10-feat-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k10-muted, #5c554c);
}
.k10-feat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
.k10-feat-chip {
  padding: 2px 8px;
  border-radius: 4px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  font-size: 10.5px;
  color: var(--k10-text, #262320);
}
.k10-feat-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 380px) {
  .k10-feat-svg { height: 156px; }
}
@media (max-width: 440px) {
  .k10-feat-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-feat-root,
  .k10-feat-root *,
  .k10-feat-root *::before,
  .k10-feat-root *::after {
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
  accessionCode = 'ACC. 2026-041 · ARCH NICHE',
  title = '《静默穹顶 No. 4》洞石瓶器',
  description = '整块蒂沃利天然米白洞石车削而成，保留原生水平孔隙与哑光手工精磨弧面，随日光角度呈现温和明暗过渡。',
  tags = DEFAULT_TAGS,
  defaultAngle = '90',
  className,
}: FeatureCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const initialOpt =
    ANGLE_OPTIONS.find((opt) => opt.angle === defaultAngle) ?? ANGLE_OPTIONS[1]!;
  const [angle, setAngle] = useState<SkylightAngle>(initialOpt.angle);
  const [sx, setSx] = useState<number>(() => initialOpt.sx);

  const beamId = `${uid}-beam`;
  const vesselId = `${uid}-vessel`;
  const stoneId = `${uid}-stone`;

  const currentOpt =
    ANGLE_OPTIONS.find((opt) => opt.angle === angle) ?? ANGLE_OPTIONS[1]!;

  const handleSelectAngle = (opt: (typeof ANGLE_OPTIONS)[number]) => {
    setAngle(opt.angle);
    setSx(opt.sx);
  };

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const pct = Math.max(15, Math.min(85, ((ev.clientX - rect.left) / rect.width) * 100));
    setSx(Number(pct.toFixed(1)));
  };

  const nicheStyle = { '--k10-feat-sx': `${sx}%` } as CSSProperties;

  return (
    <div
      className={className ? `k10-feat-root ${className}` : 'k10-feat-root'}
      data-angle={angle}
    >
      <style>{STYLES}</style>
      <div className="k10-feat-top">
        <span className="k10-feat-acc">{accessionCode}</span>
        <div className="k10-feat-angles" role="group" aria-label="天窗采光角度">
          {ANGLE_OPTIONS.map((opt) => (
            <button
              key={opt.angle}
              type="button"
              className="k10-feat-angle"
              aria-pressed={angle === opt.angle}
              onClick={() => handleSelectAngle(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="k10-feat-niche" style={nicheStyle} onPointerMove={handlePointerMove}>
        <div className="k10-feat-skylight" aria-hidden="true" />
        <svg className="k10-feat-svg" viewBox="0 0 300 190" aria-hidden="true">
          <defs>
            <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#fffdf6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={vesselId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f7f2e8" />
              <stop offset="55%" stopColor="#dfd5c4" />
              <stop offset="100%" stopColor="#b9a892" />
            </linearGradient>
            <linearGradient id={stoneId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ebe4d7" />
              <stop offset="100%" stopColor="#d4c9b8" />
            </linearGradient>
          </defs>
          <path
            d="M46 190 V96 C46 39 92 8 150 8 C208 8 254 39 254 96 V190"
            fill="none"
            stroke="#c8bda9"
            strokeWidth="1.2"
          />
          <polygon
            className="k10-feat-beam"
            points="116,0 184,0 238,162 62,162"
            fill={`url(#${beamId})`}
          />
          <ellipse
            className="k10-feat-cast"
            cx="150"
            cy="147"
            rx="42"
            ry="7"
            fill="rgba(62, 51, 40, 0.18)"
          />
          <rect
            x="86"
            y="148"
            width="128"
            height="12"
            rx="2"
            fill={`url(#${stoneId})`}
            stroke="#c5baa7"
            strokeWidth="1"
          />
          <rect
            x="70"
            y="160"
            width="160"
            height="30"
            rx="2"
            fill="#e2d9c9"
            stroke="#c5baa7"
            strokeWidth="1"
          />
          <line x1="78" y1="173" x2="222" y2="173" stroke="#b9ad99" strokeWidth="0.8" opacity="0.7" />
          <path
            d="M132 52 H168 C166 64 164 72 174 88 C186 106 184 134 166 146 H134 C116 134 114 106 126 88 C136 72 134 64 132 52 Z"
            fill={`url(#${vesselId})`}
            stroke="#a89781"
            strokeWidth="1"
          />
          <ellipse cx="150" cy="52" rx="18" ry="4" fill="#d3c7b4" stroke="#a89781" strokeWidth="0.9" />
          <path
            d="M123 102 Q150 98 177 104 M120 120 Q150 116 179 122 M127 134 Q150 132 172 135"
            stroke="#99846d"
            strokeWidth="0.8"
            opacity="0.45"
            fill="none"
          />
        </svg>
      </div>

      <div className="k10-feat-placard">
        <div className="k10-feat-plhead">
          <h3 className="k10-feat-title">{title}</h3>
          <span className="k10-feat-lightnote">{currentOpt.note}</span>
        </div>
        <p className="k10-feat-desc">{description}</p>
        <div className="k10-feat-chips">
          {tags.map((tag, idx) => (
            <span key={`${tag}-${idx}`} className="k10-feat-chip">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
