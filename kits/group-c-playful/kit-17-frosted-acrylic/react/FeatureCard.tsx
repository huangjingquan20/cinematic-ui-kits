import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export type AcrylicFrostGrade = '4' | '8' | '12';

export interface FeatureCardProps {
  badge?: string;
  title?: string;
  defaultGrade?: AcrylicFrostGrade;
  onGradeChange?: (grade: AcrylicFrostGrade) => void;
  className?: string;
}

interface GradeSpec {
  id: AcrylicFrostGrade;
  buttonLabel: string;
  statusLabel: string;
  desc: string;
  veilOpacity: number;
  bevelHeight: number;
  ribOpacity: number;
}

const GRADE_SPECS: Record<AcrylicFrostGrade, GradeSpec> = {
  '4': {
    id: '4',
    buttonLabel: '4mm 轻雾',
    statusLabel: '透光率 86% · 4mm 轻雾',
    desc: '4mm 轻雾薄片保留通透轮廓，适合展柜背光与轻量化灯箱铭牌，光损低至 14%。',
    veilOpacity: 0.28,
    bevelHeight: 3,
    ribOpacity: 0.24,
  },
  '8': {
    id: '8',
    buttonLabel: '8mm 磨砂',
    statusLabel: '透光率 78% · 8mm 磨砂',
    desc: '8mm CNC 双面微珠雾蚀工艺，棱纹导槽将点光源柔化为均匀面光，边倒角无毛刺眩光。',
    veilOpacity: 0.52,
    bevelHeight: 6,
    ribOpacity: 0.38,
  },
  '12': {
    id: '12',
    buttonLabel: '12mm 浮雕',
    statusLabel: '透光率 71% · 12mm 浮雕',
    desc: '12mm 厚板深铣浮雕结构，呈现凝脂玉石般的立体折射厚度，适合旗舰展台实体雕塑件。',
    veilOpacity: 0.72,
    bevelHeight: 9,
    ribOpacity: 0.56,
  },
};

const GRADE_ORDER: AcrylicFrostGrade[] = ['4', '8', '12'];

const STYLES = `
.k17-plinth-root,
.k17-plinth-root *,
.k17-plinth-root *::before,
.k17-plinth-root *::after {
  box-sizing: border-box;
}
.k17-plinth-root {
  position: relative;
  width: 100%;
  max-width: 480px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 16px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    linear-gradient(125deg, transparent calc(var(--k17-sx, 35%) - 18%), rgba(255, 255, 255, 0.55) var(--k17-sx, 35%), transparent calc(var(--k17-sx, 35%) + 18%)),
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0 1px, transparent 1px 7px),
    linear-gradient(160deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    inset -1px -1px 0 rgba(182, 198, 217, 0.5),
    0 4px 0 var(--k17-edge, #c9d6e5),
    0 6px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
  transition: box-shadow 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-plinth-root[data-k17-grade="4"] {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.96),
    0 2px 0 var(--k17-edge, #c9d6e5),
    0 3px 0 var(--k17-edge-shadow, #b6c6d9),
    0 10px 20px rgba(24, 34, 52, 0.09);
}
.k17-plinth-root[data-k17-grade="12"] {
  box-shadow:
    inset 1px 1px 0 #ffffff,
    inset -1px -1px 0 rgba(182, 198, 217, 0.65),
    0 5px 0 var(--k17-edge, #c9d6e5),
    0 8px 0 var(--k17-edge-shadow, #b6c6d9),
    0 18px 34px rgba(24, 34, 52, 0.16);
}
[data-canvas-theme="dark"] .k17-plinth-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-plinth-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k17-plinth-tag {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k17-accent, #4f46e5);
  background: rgba(79, 70, 229, 0.09);
  border: 1px solid rgba(79, 70, 229, 0.25);
  padding: 2px 8px;
  border-radius: 6px;
}
.k17-plinth-trans {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--k17-cyan-etch, #0c627a);
  font-variant-numeric: tabular-nums;
}
.k17-plinth-visual {
  position: relative;
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 12px;
  background: linear-gradient(180deg, #d7e1ec 0%, var(--k17-well, #dde6f0) 100%);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 5px rgba(24, 34, 52, 0.11);
}
.k17-plinth-svg {
  display: block;
  width: 100%;
  height: 86px;
}
.k17-plinth-title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}
.k17-plinth-desc {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--k17-muted, #4b5a73);
}
.k17-plinth-grades {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.1);
}
.k17-plinth-grade-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k17-muted, #4b5a73);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 6px 4px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-plinth-grade-btn[aria-pressed="true"] {
  color: var(--k17-accent-deep, #3730a3);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  border-color: rgba(79, 70, 229, 0.34);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-plinth-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k17-plinth-root,
  .k17-plinth-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function FeatureCard({
  badge = 'LUMEN-06 · 光学导板',
  title = 'LUMEN-06 磨砂亚克力浮雕导光块',
  defaultGrade = '8',
  onGradeChange,
  className,
}: FeatureCardProps) {
  const uid = useId();
  const gradId = `${uid}-slab-grad`;
  const [grade, setGrade] = useState<AcrylicFrostGrade>(defaultGrade);
  const [sheenX, setSheenX] = useState<number>(35);

  const spec = GRADE_SPECS[grade] ?? GRADE_SPECS['8'];

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && Number.isFinite(e.clientX)) {
      const pct = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
      setSheenX(Number(pct.toFixed(1)));
    }
  };

  const handleSelect = (next: AcrylicFrostGrade) => {
    setGrade(next);
    if (onGradeChange) onGradeChange(next);
  };

  const rootStyle = { '--k17-sx': `${sheenX}%` } as CSSProperties;

  return (
    <div
      className={className ? `k17-plinth-root ${className}` : 'k17-plinth-root'}
      data-k17-grade={grade}
      style={rootStyle}
      onPointerMove={handlePointerMove}
    >
      <style>{STYLES}</style>
      <div className="k17-plinth-top">
        <span className="k17-plinth-tag">{badge}</span>
        <span className="k17-plinth-trans" aria-live="polite">
          {spec.statusLabel}
        </span>
      </div>

      <div className="k17-plinth-visual">
        <svg className="k17-plinth-svg" viewBox="0 0 360 86" fill="none" role="img" aria-label="磨砂亚克力导光板光学剖面示意图">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c9d6e5" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          <path d="M18 22 L114 34 M18 43 L114 43 M18 64 L114 52" stroke="#4f46e5" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.85" />
          <circle cx="18" cy="43" r="4" fill="#4f46e5" />
          <rect x="114" y="14" width="112" height="54" rx="8" fill={`url(#${gradId})`} stroke="#4f46e5" strokeWidth="1.4" />
          <rect x="116" y="68" width="108" height={spec.bevelHeight} rx="3" fill="#b6c6d9" />
          <g stroke="#4f46e5" strokeOpacity={spec.ribOpacity} strokeWidth="1.5">
            <line x1="132" y1="20" x2="132" y2="62" />
            <line x1="148" y1="20" x2="148" y2="62" />
            <line x1="164" y1="20" x2="164" y2="62" />
            <line x1="180" y1="20" x2="180" y2="62" />
            <line x1="196" y1="20" x2="196" y2="62" />
            <line x1="212" y1="20" x2="212" y2="62" />
          </g>
          <rect x="115" y="15" width="110" height="52" rx="7" fill="#e9eff5" opacity={spec.veilOpacity} />
          <g stroke="#0c627a" strokeWidth="1.6" strokeLinecap="round">
            <path d="M234 22 L336 16" opacity="0.72" />
            <path d="M234 32 L342 30" opacity="0.85" />
            <path d="M234 43 L346 43" opacity="0.95" />
            <path d="M234 54 L342 56" opacity="0.85" />
            <path d="M234 64 L336 70" opacity="0.72" />
          </g>
          <circle cx="122" cy="22" r="2" fill="#4b5a73" />
          <circle cx="218" cy="22" r="2" fill="#4b5a73" />
          <circle cx="122" cy="60" r="2" fill="#4b5a73" />
          <circle cx="218" cy="60" r="2" fill="#4b5a73" />
        </svg>
      </div>

      <h3 className="k17-plinth-title">{title}</h3>
      <p className="k17-plinth-desc">{spec.desc}</p>

      <div className="k17-plinth-grades" role="group" aria-label="亚克力板厚选择">
        {GRADE_ORDER.map((id) => {
          const item = GRADE_SPECS[id];
          return (
            <button
              key={id}
              type="button"
              className="k17-plinth-grade-btn"
              aria-pressed={grade === id}
              onClick={() => handleSelect(id)}
            >
              {item.buttonLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default FeatureCard;
