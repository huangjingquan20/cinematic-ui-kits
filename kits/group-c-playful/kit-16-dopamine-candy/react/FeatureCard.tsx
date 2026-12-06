import { useId, useState } from 'react';

export type CandyFlavorKey = 'berry' | 'lime' | 'mango';

export interface FeatureCardProps {
  initialFlavor?: CandyFlavorKey;
  sticker?: string;
  className?: string;
  onFlavorChange?: (flavor: CandyFlavorKey) => void;
}

const FLAVORS: Record<
  CandyFlavorKey,
  { chip: string; title: string; eyebrow: string; canTxt: string; desc: string; c1: string; c2: string; c3: string }
> = {
  berry: {
    chip: '草莓气泡',
    title: '草莓爆珠强气泡罐',
    eyebrow: 'FIZZPOP · 爆款草莓味',
    canTxt: '草莓气泡',
    desc: '红颜草莓真果汁注入 3.8 倍绵密高压气泡，开罐瞬间迸发鲜甜果香，冰镇 4°C 口感最爽脆。',
    c1: '#ff6cb5',
    c2: '#ff3d9a',
    c3: '#b80f63',
  },
  lime: {
    chip: '青柠薄荷',
    title: '青柠薄荷冰爽气泡罐',
    eyebrow: 'FIZZPOP · 清冽青柠味',
    canTxt: '青柠薄荷',
    desc: '香水柠檬皮油融合鲜摘薄荷叶清香，酸甜凌厉解腻，配烤肉炸鸡或午后提神一罐拉满。',
    c1: '#95f9d7',
    c2: '#4be3b0',
    c3: '#18966b',
  },
  mango: {
    chip: '百香芒芒',
    title: '百香芒芒热带气泡罐',
    eyebrow: 'FIZZPOP · 阳光果昔味',
    canTxt: '百香芒芒',
    desc: '黄金百香果叠加台农芒果汁，明亮热带果酸在舌尖弹跳，加冰块秒变快闪店特调汽水。',
    c1: '#ffec7a',
    c2: '#ffcf2e',
    c3: '#d98a00',
  },
};

const FLAVOR_KEYS: CandyFlavorKey[] = ['berry', 'lime', 'mango'];

const STYLES = `
.k16-card-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 470px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: grid;
  grid-template-columns: 158px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
}
[data-canvas-theme="dark"] .k16-card-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-card-stage *, .k16-card-stage *::before, .k16-card-stage *::after { box-sizing: border-box; }
.k16-card-canbox {
  position: relative;
  border-radius: 20px;
  padding: 10px 8px;
  background: var(--k16-tray, #ffe9f4);
  border: 2px solid var(--k16-border, #f5b8d9);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  overflow: clip;
}
.k16-card-sticker {
  position: absolute;
  top: 7px;
  left: 7px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--k16-lemon, #ffe047);
  color: var(--k16-text, #2a0f24);
  font-size: 10px;
  font-weight: 900;
  transform: rotate(-5deg);
  box-shadow: 0 2px 0 var(--k16-lemon-lip, #d4b000);
}
.k16-card-svg { width: 136px; height: auto; display: block; }
.k16-card-fizz { animation: k16-card-rise 2.4s ease-in-out infinite; }
@keyframes k16-card-rise {
  0%, 100% { transform: translateY(0); opacity: 0.75; }
  50% { transform: translateY(-6px); opacity: 1; }
}
.k16-card-info { min-width: 0; display: flex; flex-direction: column; gap: 9px; }
.k16-card-eyebrow { font-size: 11px; font-weight: 900; color: var(--k16-accent-deep, #c4126b); letter-spacing: 0.04em; }
.k16-card-title { margin: 0; font-size: 16px; font-weight: 900; color: var(--k16-text, #2a0f24); line-height: 1.25; }
.k16-card-desc { margin: 0; font-size: 12px; line-height: 1.5; color: var(--k16-muted, #6d4764); }
.k16-card-flavors { display: flex; flex-wrap: wrap; gap: 6px; }
.k16-card-fbtn {
  appearance: none;
  border: 1.5px solid var(--k16-border, #f5b8d9);
  padding: 5px 9px;
  border-radius: 999px;
  background: var(--k16-surface, #fffbfd);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 240ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), background-color 180ms ease;
}
.k16-card-fbtn:hover { transform: translateY(-1px) scale(1.04); }
.k16-card-fbtn[aria-pressed="true"] {
  background: var(--k16-grape, #7c2ae8);
  border-color: var(--k16-grape-lip, #5516ad);
  color: #ffffff;
  box-shadow: 0 3px 0 var(--k16-grape-lip, #5516ad);
}
.k16-card-fbtn:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-card-perks { display: flex; flex-wrap: wrap; gap: 5px; }
.k16-card-perk { padding: 3px 8px; border-radius: 999px; background: var(--k16-mint, #6ef2c4); color: var(--k16-text, #2a0f24); font-size: 10.5px; font-weight: 900; }
@media (max-width: 420px) {
  .k16-card-stage { grid-template-columns: 1fr; padding: 13px; border-radius: 20px; }
  .k16-card-svg { width: 118px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-card-stage, .k16-card-stage *, .k16-card-stage *::before, .k16-card-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function FeatureCard({
  initialFlavor = 'berry',
  sticker = '0糖 · 强气泡',
  className = '',
  onFlavorChange,
}: FeatureCardProps) {
  const uid = useId().replace(/:/g, '');
  const [flavor, setFlavor] = useState<CandyFlavorKey>(initialFlavor);
  const current = FLAVORS[flavor];
  const gradId = `k16-card-can-${uid}`;

  return (
    <div className={`k16-card-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k16-card-canbox">
        <span className="k16-card-sticker">{sticker}</span>
        <svg className="k16-card-svg" viewBox="0 0 160 154" role="img" aria-label="FIZZPOP 爆珠气泡汽水罐插画">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={current.c1} />
              <stop offset="48%" stopColor={current.c2} />
              <stop offset="100%" stopColor={current.c3} />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="142" rx="44" ry="8" fill="#d994bc" opacity="0.42" />
          <g className="k16-card-fizz">
            <circle cx="38" cy="48" r="6" fill="#ffe047" />
            <circle cx="126" cy="42" r="5" fill="#6ef2c4" />
            <circle cx="122" cy="72" r="3.5" fill="#ff3d9a" />
            <circle cx="34" cy="84" r="4" fill="#7c2ae8" />
          </g>
          <rect x="46" y="24" width="68" height="114" rx="16" fill={`url(#${gradId})`} />
          <rect x="52" y="18" width="56" height="10" rx="5" fill="#e5d7e2" stroke="#2a0f24" strokeWidth="2" />
          <rect x="54" y="34" width="12" height="92" rx="6" fill="#ffffff" opacity="0.34" />
          <rect x="52" y="62" width="56" height="34" rx="10" fill="#fffbfd" />
          <text x="80" y="79" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2a0f24">
            {current.canTxt}
          </text>
          <text x="80" y="91" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#c4126b">
            330mL · FIZZ
          </text>
        </svg>
      </div>

      <div className="k16-card-info">
        <span className="k16-card-eyebrow">{current.eyebrow}</span>
        <h3 className="k16-card-title">{current.title}</h3>
        <p className="k16-card-desc">{current.desc}</p>
        <div className="k16-card-flavors" role="group" aria-label="切换气泡罐口味">
          {FLAVOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="k16-card-fbtn"
              aria-pressed={flavor === key}
              onClick={() => {
                setFlavor(key);
                if (onFlavorChange) onFlavorChange(key);
              }}
            >
              {FLAVORS[key].chip}
            </button>
          ))}
        </div>
        <div className="k16-card-perks">
          <span className="k16-card-perk">3.8 倍充气</span>
          <span className="k16-card-perk">真果汁 ≥12%</span>
          <span className="k16-card-perk">0 蔗糖</span>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
