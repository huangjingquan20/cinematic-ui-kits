import { useId, useState } from 'react';

export type KineticStrideMode = 'forefoot' | 'roll' | 'cruise';

export interface FeatureCardProps {
  badge?: string;
  title?: string;
  defaultStride?: KineticStrideMode;
  onStrideChange?: (mode: KineticStrideMode) => void;
  className?: string;
}

interface StrideSpec {
  id: KineticStrideMode;
  label: string;
  metric: string;
  desc: string;
  cx: number;
  cy: number;
  plateColor: string;
}

const STRIDE_SPECS: Record<KineticStrideMode, StrideSpec> = {
  forefoot: {
    id: 'forefoot',
    label: '前掌弹射',
    metric: '回馈 89.2% · 8mm · 186g',
    desc: '前掌铲形上翘碳板配合双密度氮气发泡，蹬伸瞬间释放 89.2% 推进回弹，助推破三节奏。',
    cx: 268,
    cy: 49,
    plateColor: '#ff5500',
  },
  roll: {
    id: 'roll',
    label: '全掌滚转',
    metric: '回馈 85.6% · 8mm · 186g',
    desc: '中足过渡弧面顺滑衔接落地与离地，降低 30km 后小腿肌群疲劳，保持高频步幅。',
    cx: 184,
    cy: 55,
    plateColor: '#ff7a33',
  },
  cruise: {
    id: 'cruise',
    label: '长距离巡航',
    metric: '回馈 82.0% · 8mm · 186g',
    desc: '后跟加宽稳定翼配合深层氮气缓震，吸收全马后程冲击力，兼顾长距离稳定巡航。',
    cx: 98,
    cy: 56,
    plateColor: '#bef264',
  },
};

const STRIDE_ORDER: KineticStrideMode[] = ['forefoot', 'roll', 'cruise'];

const STYLES = `
.k18-sole-root,
.k18-sole-root *,
.k18-sole-root *::before,
.k18-sole-root *::after {
  box-sizing: border-box;
}
.k18-sole-root {
  width: 100%;
  max-width: 480px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-sole-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-sole-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k18-sole-badge {
  display: inline-flex;
  padding: 3px 9px;
  border-radius: 5px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 900;
  transform: skewX(-10deg);
}
.k18-sole-badge span { display: inline-block; transform: skewX(10deg); }
.k18-sole-metrics {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 800;
  color: var(--k18-volt-lime, #bef264);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k18-sole-stage {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
  margin-bottom: 10px;
}
.k18-sole-svg { display: block; width: 100%; height: 86px; }
.k18-sole-title { margin: 0 0 4px; font-size: 15px; font-weight: 800; }
.k18-sole-desc {
  margin: 0 0 11px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--k18-muted, #9aa4b2);
}
.k18-sole-modes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.k18-sole-mode-btn {
  appearance: none;
  padding: 7px 4px;
  border-radius: 8px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-muted, #9aa4b2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1), background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k18-sole-mode-btn[aria-pressed="true"] {
  background: var(--k18-accent, #ff5500);
  border-color: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-sole-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k18-sole-root,
  .k18-sole-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function FeatureCard({
  badge = 'NITRO-STRIDE · 碳板中底',
  title = 'K18 NITRO-STRIDE 氮气碳板中底',
  defaultStride = 'forefoot',
  onStrideChange,
  className,
}: FeatureCardProps) {
  const uid = useId();
  const foamGradId = `${uid}-foam-grad`;
  const [stride, setStride] = useState<KineticStrideMode>(defaultStride);

  const spec = STRIDE_SPECS[stride] ?? STRIDE_SPECS.forefoot;

  const handleSelect = (mode: KineticStrideMode) => {
    setStride(mode);
    if (onStrideChange) onStrideChange(mode);
  };

  return (
    <div
      className={className ? `k18-sole-root ${className}` : 'k18-sole-root'}
      data-k18-stride={stride}
    >
      <style>{STYLES}</style>
      <div className="k18-sole-head">
        <span className="k18-sole-badge">
          <span>{badge}</span>
        </span>
        <span className="k18-sole-metrics" aria-live="polite">
          {spec.metric}
        </span>
      </div>

      <div className="k18-sole-stage">
        <svg className="k18-sole-svg" viewBox="0 0 360 86" fill="none" role="img" aria-label="K18 氮气碳板跑鞋中底推进剖面图">
          <defs>
            <linearGradient id={foamGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#23282e" />
              <stop offset="65%" stopColor="#303740" />
              <stop offset="100%" stopColor="#ff5500" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <line x1="16" y1="76" x2="344" y2="76" stroke="#303740" strokeWidth="1.5" strokeDasharray="10 6" />
          <path
            d="M36 46 Q92 38 176 44 Q256 50 326 32 Q336 46 312 60 Q218 72 114 70 Q44 68 36 46 Z"
            fill={`url(#${foamGradId})`}
            stroke="#9aa4b2"
            strokeWidth="1.3"
          />
          <path
            d="M54 55 Q150 58 232 52 Q284 48 318 37"
            stroke={spec.plateColor}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx={spec.cx} cy={spec.cy} r="14" fill="#bef264" opacity="0.28" />
          <path d="M244 26 Q282 14 316 24" stroke="#bef264" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
          <path d="M311 20 L318 24 L310 28" stroke="#bef264" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <g fill="#ff7a33">
            <rect x="76" y="69" width="14" height="4" rx="1.5" />
            <rect x="108" y="70" width="14" height="4" rx="1.5" />
            <rect x="218" y="65" width="16" height="4" rx="1.5" />
            <rect x="252" y="61" width="16" height="4" rx="1.5" />
            <rect x="284" y="55" width="14" height="4" rx="1.5" />
          </g>
        </svg>
      </div>

      <h3 className="k18-sole-title">{title}</h3>
      <p className="k18-sole-desc">{spec.desc}</p>

      <div className="k18-sole-modes" role="group" aria-label="跑鞋步态推进模式">
        {STRIDE_ORDER.map((id) => {
          const item = STRIDE_SPECS[id];
          return (
            <button
              key={id}
              type="button"
              className="k18-sole-mode-btn"
              aria-pressed={stride === id}
              onClick={() => handleSelect(id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default FeatureCard;
