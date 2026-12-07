import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface OlfactoryTier {
  id: string;
  label: string;
  title: string;
  description: string;
  longevity: string;
}

export interface FeatureCardProps {
  badge?: string;
  tiers?: OlfactoryTier[];
  defaultTierIndex?: number;
  onTierChange?: (tier: OlfactoryTier, index: number) => void;
}

const DEFAULT_TIERS: OlfactoryTier[] = [
  {
    id: 'top',
    label: '前调 佛手柑',
    title: '前调 · 佛手柑香槟气泡',
    description: '卡拉布里亚冷压佛手柑搭配白桃果香，轻盈微甜如启封冰镇香槟的瞬间光泽。',
    longevity: '初绽 0–45 分钟',
  },
  {
    id: 'heart',
    label: '中调 五月玫瑰',
    title: '中调 · 格拉斯五月玫瑰',
    description: '晨露初绽的百叶玫瑰原精与佛罗伦萨白鸢尾脂交融，散发温暖微醺的丝绒花香。',
    longevity: '留香 6–8 小时',
  },
  {
    id: 'base',
    label: '尾调 丝绒檀香',
    title: '尾调 · 丝绒檀香与琥珀',
    description: '迈索尔老山檀香衬托暹罗安息香脂，绵密贴肤如深梅紫天鹅绒包裹衣襟。',
    longevity: '余韵 12+ 小时',
  },
];

const TIER_Y_PRESETS = [26, 48, 72] as const;

const STYLES = `
.k11-crd-root {
  position: relative;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image:
    radial-gradient(240px circle at var(--k11-crd-mx, 50%) var(--k11-crd-my, 48%), rgba(231, 207, 164, 0.16), transparent 68%),
    linear-gradient(165deg, #21171d 0%, #191216 100%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 20px 44px rgba(9, 4, 8, 0.5), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-crd-root *, .k11-crd-root *::before, .k11-crd-root *::after {
  box-sizing: border-box;
}
.k11-crd-inner {
  border: 1px dashed rgba(231, 207, 164, 0.28);
  border-radius: 12px;
  background-color: rgba(38, 28, 34, 0.88);
  padding: 14px;
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
}
.k11-crd-recess {
  position: relative;
  width: 124px;
  height: 158px;
  border-radius: 62px;
  background: radial-gradient(ellipse at 50% 30%, #382831 0%, #1e151a 78%);
  border: 1px solid rgba(231, 207, 164, 0.36);
  box-shadow: inset 0 10px 22px rgba(7, 3, 6, 0.72), 0 6px 18px rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  justify-self: center;
}
.k11-crd-flacon {
  width: 92px;
  height: 132px;
  display: block;
}
.k11-crd-tier-fill {
  transition: opacity 0.36s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
  opacity: 0.26;
}
.k11-crd-root[data-tier='0'] .k11-crd-tier-top,
.k11-crd-root[data-tier='1'] .k11-crd-tier-heart,
.k11-crd-root[data-tier='2'] .k11-crd-tier-base {
  opacity: 0.96;
}
.k11-crd-copy {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}
.k11-crd-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k11-crd-badge {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-crd-longevity {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
  padding: 2px 8px;
  border-radius: 999px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid var(--k11-border, #45333d);
}
.k11-crd-title {
  margin: 0;
  font-family: var(--k11-serif, 'Baskerville', 'Songti SC', Georgia, serif);
  font-size: 17px;
  font-weight: 500;
  color: var(--k11-text, #f8f1e9);
  line-height: 1.3;
}
.k11-crd-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.62;
  color: var(--k11-muted, #c2adb4);
}
.k11-crd-tiers {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
.k11-crd-tier-btn {
  appearance: none;
  border: 1px solid var(--k11-border, #45333d);
  background-color: var(--k11-bg, #191216);
  color: var(--k11-muted, #c2adb4);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 0.28s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.28s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    color 0.28s ease,
    transform 0.22s ease;
}
.k11-crd-tier-btn:hover {
  border-color: rgba(231, 207, 164, 0.58);
  color: var(--k11-text, #f8f1e9);
}
.k11-crd-tier-btn:active {
  transform: scale(0.96);
}
.k11-crd-tier-btn[aria-pressed='true'] {
  background-color: var(--k11-accent, #e7cfa4);
  border-color: var(--k11-accent-bright, #f6e7c8);
  color: #191216;
  font-weight: 600;
}
.k11-crd-tier-btn:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
@media (max-width: 440px) {
  .k11-crd-root { padding: 10px; }
  .k11-crd-inner { grid-template-columns: 1fr; padding: 12px; gap: 12px; }
  .k11-crd-recess { width: 112px; height: 138px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-crd-root *, .k11-crd-root *::before, .k11-crd-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampTierIndex(raw: number | undefined, len: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return Math.min(1, len - 1);
  }
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function FeatureCard({
  badge = 'EXTRAIT N°11 · 香调金字塔',
  tiers,
  defaultTierIndex = 1,
  onTierChange,
}: FeatureCardProps = {}) {
  const safeTiers = tiers && tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [tierIndex, setTierIndex] = useState(() =>
    clampTierIndex(defaultTierIndex, safeTiers.length),
  );
  const [sheen, setSheen] = useState<{ x: number; y: number }>(() => {
    const initialIdx = clampTierIndex(defaultTierIndex, safeTiers.length);
    return { x: 50, y: TIER_Y_PRESETS[initialIdx % TIER_Y_PRESETS.length] ?? 48 };
  });

  const boundedIdx = Math.min(Math.max(0, tierIndex), safeTiers.length - 1);
  const currentTier = safeTiers[boundedIdx] ?? safeTiers[0];

  const handleSelect = (idx: number) => {
    const clamped = Math.min(Math.max(0, idx), safeTiers.length - 1);
    setTierIndex(clamped);
    setSheen({ x: 50, y: TIER_Y_PRESETS[clamped % TIER_Y_PRESETS.length] ?? 48 });
    const chosen = safeTiers[clamped];
    if (chosen) onTierChange?.(chosen, clamped);
  };

  const handlePointerMove = (ev: PointerEvent<HTMLElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((ev.clientY - rect.top) / rect.height) * 100));
    setSheen({ x, y });
  };

  const handlePointerLeave = () => {
    setSheen({ x: 50, y: TIER_Y_PRESETS[boundedIdx % TIER_Y_PRESETS.length] ?? 48 });
  };

  const rootStyle = {
    '--k11-crd-mx': `${sheen.x.toFixed(1)}%`,
    '--k11-crd-my': `${sheen.y.toFixed(1)}%`,
  } as CSSProperties;

  const capId = `k11-cap-${uid}`;
  const glassId = `k11-glass-${uid}`;
  const topId = `k11-top-${uid}`;
  const heartId = `k11-heart-${uid}`;
  const baseId = `k11-base-${uid}`;

  return (
    <article
      className="k11-crd-root"
      data-tier={String(boundedIdx % 3)}
      style={rootStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <style>{STYLES}</style>
      <div className="k11-crd-inner">
        <div className="k11-crd-recess" aria-hidden="true">
          <svg className="k11-crd-flacon" viewBox="0 0 96 138" fill="none">
            <defs>
              <linearGradient id={capId} x1="34" y1="8" x2="62" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f6e7c8" />
                <stop offset="55%" stopColor="#e7cfa4" />
                <stop offset="100%" stopColor="#9e8259" />
              </linearGradient>
              <linearGradient id={glassId} x1="20" y1="42" x2="76" y2="124" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f8f1e9" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#e7cfa4" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id={topId} x1="24" y1="54" x2="72" y2="74" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f6e7c8" />
                <stop offset="100%" stopColor="#e7cfa4" />
              </linearGradient>
              <linearGradient id={heartId} x1="22" y1="74" x2="74" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#e7cfa4" />
                <stop offset="100%" stopColor="#c99f77" />
              </linearGradient>
              <linearGradient id={baseId} x1="22" y1="96" x2="74" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#b88463" />
                <stop offset="100%" stopColor="#7c4e48" />
              </linearGradient>
            </defs>
            <rect x="36" y="10" width="24" height="20" rx="5" fill={`url(#${capId})`} />
            <rect x="40" y="30" width="16" height="8" rx="2" fill="#d4b88a" />
            <path d="M48 35C41 30 31 30 29 35C27 39 36 42 48 37C60 42 69 39 67 35C65 30 55 30 48 35Z" fill="#e7cfa4" fillOpacity="0.88" />
            <path d="M48 37L38 49M48 37L58 49" stroke="#f6e7c8" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="19" y="43" width="58" height="83" rx="18" fill={`url(#${glassId})`} stroke="#e7cfa4" strokeOpacity="0.6" strokeWidth="1.4" />
            <path className="k11-crd-tier-fill k11-crd-tier-top" d="M23 58C23 51 29 47 36 47H60C67 47 73 51 73 58V73H23V58Z" fill={`url(#${topId})`} />
            <rect className="k11-crd-tier-fill k11-crd-tier-heart" x="23" y="74" width="50" height="22" fill={`url(#${heartId})`} />
            <path className="k11-crd-tier-fill k11-crd-tier-base" d="M23 97H73V109C73 116 67 121 60 121H36C29 121 23 116 23 109V97Z" fill={`url(#${baseId})`} />
            <rect x="31" y="64" width="34" height="40" rx="7" fill="#191216" fillOpacity="0.72" stroke="#e7cfa4" strokeOpacity="0.75" strokeWidth="1" />
            <line x1="38" y1="78" x2="58" y2="78" stroke="#f6e7c8" strokeWidth="1.2" />
            <line x1="41" y1="85" x2="55" y2="85" stroke="#c2adb4" strokeWidth="1" />
            <circle cx="48" cy="95" r="3.2" stroke="#e7cfa4" strokeWidth="1" />
          </svg>
        </div>

        <div className="k11-crd-copy">
          <div className="k11-crd-meta">
            <span className="k11-crd-badge">{badge}</span>
            <span className="k11-crd-longevity">{currentTier?.longevity ?? ''}</span>
          </div>
          <h3 className="k11-crd-title">{currentTier?.title ?? ''}</h3>
          <p className="k11-crd-desc">{currentTier?.description ?? ''}</p>

          <div className="k11-crd-tiers" role="group" aria-label="香调层级切换">
            {safeTiers.map((tier, idx) => (
              <button
                key={tier.id}
                type="button"
                className="k11-crd-tier-btn"
                aria-pressed={idx === boundedIdx}
                onClick={() => handleSelect(idx)}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default FeatureCard;
