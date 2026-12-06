import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export type ClayGlazeKey = 'cream' | 'coral' | 'sage';

export interface FeatureCardProps {
  title?: string;
  tag?: string;
  initialGlaze?: ClayGlazeKey;
  className?: string;
  onGlazeChange?: (glaze: ClayGlazeKey) => void;
}

const GLAZES: Record<
  ClayGlazeKey,
  { name: string; label: string; copy: string; bead: string; hi: string; mid: string; lo: string; aura: string }
> = {
  cream: {
    name: '奶杏',
    label: '奶杏素釉',
    copy: '手工泥塑云朵轮廓配 1180°C 亚光奶杏釉，掌心握持温润不凉手，适合床头与书桌长效扩香。',
    bead: '#f5d7b5',
    hi: '#fffdf9',
    mid: '#f7dfc4',
    lo: '#ddb692',
    aura: '#fde4a2',
  },
  coral: {
    name: '珊瑚',
    label: '珊瑚暖陶',
    copy: '低饱和珊瑚泥釉带出夕阳焙烤般的暖意，与白茶柑橘香调相得益彰，点亮松弛桌面。',
    bead: '#ff9486',
    hi: '#fff4f1',
    mid: '#ffaca0',
    lo: '#dd7365',
    aura: '#ff7b6b',
  },
  sage: {
    name: '青苔',
    label: '青苔冷釉',
    copy: '雨后苔藓般的清润粉青釉面，搭配雪松柏木精油营造山林雾气般的静谧呼吸感。',
    bead: '#a9dec0',
    hi: '#f4fff8',
    mid: '#bfe9cf',
    lo: '#7eb796',
    aura: '#b7e4c7',
  },
};

const GLAZE_KEYS: ClayGlazeKey[] = ['cream', 'coral', 'sage'];

const STYLES = `
.k15-card-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 410px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transform: perspective(860px) rotateX(var(--k15-rx, 0deg)) rotateY(var(--k15-ry, 0deg));
  transition: transform 240ms ease-out;
}
[data-canvas-theme="dark"] .k15-card-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-card-stage *, .k15-card-stage *::before, .k15-card-stage *::after { box-sizing: border-box; }
.k15-card-visual {
  position: relative;
  border-radius: 24px;
  padding: 12px 14px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 5px 12px rgba(138, 97, 73, 0.17), inset 0 -4px 8px rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
}
.k15-card-tag {
  position: absolute;
  top: 10px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--k15-butter, #fde4a2);
  color: var(--k15-butter-ink, #33201c);
  font-size: 11px;
  font-weight: 800;
  box-shadow: 0 4px 8px rgba(154, 110, 40, 0.14), inset 0 2px 4px rgba(255, 255, 255, 0.8);
}
.k15-card-svg { width: 100%; max-width: 210px; height: auto; display: block; }
.k15-card-steam { transform-origin: center bottom; animation: k15-card-float 3.2s ease-in-out infinite; }
@keyframes k15-card-float {
  0%, 100% { transform: translateY(0); opacity: 0.78; }
  50% { transform: translateY(-5px); opacity: 1; }
}
.k15-card-header { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.k15-card-title { margin: 0; font-size: 16px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-card-glazelabel { font-size: 11.5px; font-weight: 800; color: var(--k15-accent-deep, #b8382a); flex-shrink: 0; }
.k15-card-copy { margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--k15-muted, #6e554e); }
.k15-card-swgroup { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.k15-card-swatch {
  appearance: none;
  border: 2px solid transparent;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 5px 10px rgba(105, 62, 44, 0.1), inset 0 3px 5px rgba(255, 255, 255, 0.9), inset 0 -3px 6px rgba(212, 174, 142, 0.34);
  transition: transform 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), border-color 180ms ease;
}
.k15-card-swatch:active { transform: scale(0.95); }
.k15-card-swatch[aria-pressed="true"] { border-color: var(--k15-accent-deep, #b8382a); background: var(--k15-well, #f4e6d6); }
.k15-card-swatch:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-card-bead {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  display: inline-block;
  box-shadow: inset 0 2px 3px rgba(255, 255, 255, 0.8), inset 0 -2px 3px rgba(51, 32, 28, 0.22);
}
.k15-card-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.k15-card-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  font-size: 11px;
  font-weight: 800;
}
@media (max-width: 420px) {
  .k15-card-stage { padding: 14px; border-radius: 24px; }
  .k15-card-swatch { padding: 5px 8px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-card-stage { transform: none !important; }
  .k15-card-stage, .k15-card-stage *, .k15-card-stage *::before, .k15-card-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function FeatureCard({
  title = '云朵扩香仪 · 素陶版',
  tag = 'MOCHI CLOUD S1',
  initialGlaze = 'cream',
  className = '',
  onGlazeChange,
}: FeatureCardProps) {
  const uid = useId().replace(/:/g, '');
  const [glaze, setGlaze] = useState<ClayGlazeKey>(initialGlaze);
  const [tilt, setTilt] = useState({ rx: '0deg', ry: '0deg' });
  const current = GLAZES[glaze];

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (ev.clientX - rect.left) / rect.width - 0.5;
    const py = (ev.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: `${(-py * 5).toFixed(2)}deg`, ry: `${(px * 6).toFixed(2)}deg` });
  };

  const stageStyle = {
    '--k15-rx': tilt.rx,
    '--k15-ry': tilt.ry,
  } as CSSProperties;

  const bodyGradId = `k15-card-body-${uid}`;
  const auraGradId = `k15-card-aura-${uid}`;

  return (
    <div
      className={`k15-card-stage ${className}`.trim()}
      style={stageStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: '0deg', ry: '0deg' })}
    >
      <style>{STYLES}</style>
      <div className="k15-card-visual">
        <span className="k15-card-tag">{tag}</span>
        <svg className="k15-card-svg" viewBox="0 0 220 128" role="img" aria-label="云朵扩香仪 3D 软泥器皿插画">
          <defs>
            <radialGradient id={bodyGradId} cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor={current.hi} />
              <stop offset="65%" stopColor={current.mid} />
              <stop offset="100%" stopColor={current.lo} />
            </radialGradient>
            <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={current.aura} stopOpacity="0.7" />
              <stop offset="100%" stopColor="#fdf6ec" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="110" cy="108" rx="74" ry="13" fill="#d9bca3" opacity="0.45" />
          <circle cx="110" cy="68" r="52" fill={`url(#${auraGradId})`} opacity="0.35" />
          <g className="k15-card-steam">
            <path d="M98 32c0-7 7-9 7-16" fill="none" stroke="#b8382a" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <path d="M111 28c0-8 6-10 6-18" fill="none" stroke="#b8382a" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
            <path d="M124 33c0-6 5-9 5-15" fill="none" stroke="#b8382a" strokeWidth="2.6" strokeLinecap="round" opacity="0.5" />
          </g>
          <path
            d="M54 96c-14 0-24-10-24-23 0-12 9-22 21-23 4-15 17-25 34-25 13 0 24 6 30 16 4-3 10-5 16-5 15 0 27 11 28 25 11 2 19 11 19 22 0 13-10 23-24 23H54Z"
            fill={`url(#${bodyGradId})`}
          />
          <ellipse cx="92" cy="52" rx="18" ry="8" fill="#ffffff" opacity="0.56" />
          <circle cx="106" cy="78" r="5" fill="#33201c" opacity="0.82" />
          <circle cx="130" cy="78" r="5" fill="#33201c" opacity="0.82" />
          <path d="M113 84c3 3 7 3 10 0" fill="none" stroke="#33201c" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="97" y="96" width="26" height="8" rx="4" fill="#b8382a" opacity="0.88" />
        </svg>
      </div>

      <div className="k15-card-header">
        <h3 className="k15-card-title">{title}</h3>
        <span className="k15-card-glazelabel">{current.label}</span>
      </div>

      <p className="k15-card-copy">{current.copy}</p>

      <div className="k15-card-swgroup" role="group" aria-label="釉色切换">
        {GLAZE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className="k15-card-swatch"
            aria-pressed={glaze === key}
            onClick={() => {
              setGlaze(key);
              if (onGlazeChange) onGlazeChange(key);
            }}
          >
            <span className="k15-card-bead" style={{ background: GLAZES[key].bead }} aria-hidden="true" />
            <span>{GLAZES[key].name}</span>
          </button>
        ))}
      </div>

      <div className="k15-card-pills">
        <span className="k15-card-pill">1180°C 慢烧</span>
        <span className="k15-card-pill">24dB 轻音微雾</span>
        <span className="k15-card-pill">无水直扩</span>
      </div>
    </div>
  );
}

export default FeatureCard;
