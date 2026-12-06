import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export type ClayTierKey = 'single' | 'gift' | 'duo';

export interface PricingSkuCardProps {
  productName?: string;
  initialTier?: ClayTierKey;
  className?: string;
  onAddToBag?: (payload: { tier: ClayTierKey; glaze: string; giftWrap: boolean; total: number }) => void;
}

const CATALOG: Record<ClayTierKey, { label: string; shortLabel: string; price: number; orig: number; specs: string[] }> = {
  single: {
    label: '单品装',
    shortLabel: '单品装',
    price: 268,
    orig: 318,
    specs: ['云朵扩香仪主机 ×1', '素陶接香碟 ×1', '白茶精油 10ml 体验装'],
  },
  gift: {
    label: '礼盒装',
    shortLabel: '礼盒装 · 推荐',
    price: 428,
    orig: 498,
    specs: ['云朵扩香仪主机 ×1', '3 支四季植物精油礼组', '手工陶土收纳托盘'],
  },
  duo: {
    label: '双机装',
    shortLabel: '双机装',
    price: 768,
    orig: 920,
    specs: ['云朵扩香仪主机 ×2', '6 支调香师甄选精油', '双份礼盒顺丰保价包邮'],
  },
};

const TIERS: ClayTierKey[] = ['single', 'gift', 'duo'];
const COLORS = [
  { name: '奶杏', full: '奶杏素釉', swatch: '#f5d7b5' },
  { name: '珊瑚', full: '珊瑚暖陶', swatch: '#ff9486' },
  { name: '青苔', full: '青苔冷釉', swatch: '#a9dec0' },
];

const STYLES = `
.k15-sku-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 420px;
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
}
[data-canvas-theme="dark"] .k15-sku-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-sku-stage *, .k15-sku-stage *::before, .k15-sku-stage *::after { box-sizing: border-box; }
.k15-sku-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.k15-sku-name { margin: 0; font-size: 15.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-sku-sub { margin: 2px 0 0; font-size: 11.5px; color: var(--k15-muted, #6e554e); }
.k15-sku-rec {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--k15-butter, #fde4a2);
  color: var(--k15-butter-ink, #33201c);
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
  box-shadow:
    0 5px 10px rgba(154, 110, 40, 0.16),
    inset 0 3px 5px rgba(255, 255, 255, 0.84),
    inset 0 -3px 5px rgba(214, 166, 70, 0.36);
}
.k15-sku-pricebar { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.k15-sku-price { font-size: 28px; font-weight: 900; line-height: 1.05; color: var(--k15-accent-deep, #b8382a); font-variant-numeric: tabular-nums; }
.k15-sku-orig { font-size: 13px; color: var(--k15-muted, #6e554e); text-decoration: line-through; font-variant-numeric: tabular-nums; }
.k15-sku-tiers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 5px;
  border-radius: 22px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 9px rgba(138, 97, 73, 0.17), inset 0 -3px 6px rgba(255, 255, 255, 0.84);
}
.k15-sku-tier {
  position: relative;
  appearance: none;
  border: 0;
  padding: 8px 6px;
  border-radius: 17px;
  background: transparent;
  color: var(--k15-muted, #6e554e);
  font-family: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: transform 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), background-color 200ms ease, box-shadow 200ms ease;
}
.k15-sku-tier:active { transform: scale(0.96); }
.k15-sku-tier[aria-checked="true"] {
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-text, #33201c);
  box-shadow: 0 6px 12px rgba(105, 62, 44, 0.14), inset 0 4px 6px rgba(255, 255, 255, 0.94), inset 0 -4px 7px rgba(212, 174, 142, 0.36);
}
.k15-sku-tier:focus-visible, .k15-sku-color:focus-visible, .k15-sku-gift:focus-visible, .k15-sku-cta:focus-visible {
  outline: 3px solid var(--k15-focus, #b8382a);
  outline-offset: 2px;
}
.k15-sku-tname { font-size: 12px; font-weight: 800; }
.k15-sku-tprice { font-size: 11px; font-weight: 700; color: var(--k15-accent-deep, #b8382a); font-variant-numeric: tabular-nums; }
.k15-sku-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k15-sku-colors { display: inline-flex; align-items: center; gap: 6px; }
.k15-sku-color {
  appearance: none;
  border: 2px solid transparent;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  box-shadow:
    0 4px 8px rgba(105, 62, 44, 0.1),
    inset 0 3px 5px rgba(255, 255, 255, 0.92),
    inset 0 -3px 5px rgba(212, 174, 142, 0.3);
}
.k15-sku-color[aria-checked="true"] { border-color: var(--k15-accent-deep, #b8382a); background: var(--k15-well, #f4e6d6); }
.k15-sku-dome { width: 11px; height: 11px; border-radius: 999px; box-shadow: inset 0 2px 3px rgba(255, 255, 255, 0.8), inset 0 -2px 3px rgba(51, 32, 28, 0.25); }
.k15-sku-gift {
  appearance: none;
  border: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  box-shadow:
    0 4px 8px rgba(30, 70, 49, 0.13),
    inset 0 3px 5px rgba(255, 255, 255, 0.78),
    inset 0 -3px 5px rgba(92, 158, 118, 0.3);
}
.k15-sku-gift[aria-pressed="true"] { background: var(--k15-accent, #ff7b6b); color: var(--k15-accent-ink, #2f1c19); }
.k15-sku-list {
  margin: 0;
  padding: 10px 14px;
  list-style: none;
  border-radius: 20px;
  background: var(--k15-well, #f4e6d6);
  display: flex;
  flex-direction: column;
  gap: 5px;
  box-shadow: inset 0 3px 8px rgba(138, 97, 73, 0.14), inset 0 -3px 5px rgba(255, 255, 255, 0.8);
}
.k15-sku-spec { font-size: 12px; color: var(--k15-text, #33201c); display: flex; align-items: center; gap: 7px; }
.k15-sku-bullet { width: 7px; height: 7px; border-radius: 999px; background: var(--k15-accent-deep, #b8382a); flex-shrink: 0; }
.k15-sku-cta {
  appearance: none;
  border: 0;
  width: 100%;
  padding: 12px 16px;
  border-radius: 22px;
  background: var(--k15-accent-deep, #b8382a);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 12px 20px rgba(184, 56, 42, 0.26), inset 0 5px 8px rgba(255, 198, 186, 0.44), inset 0 -6px 10px rgba(102, 22, 14, 0.42);
  transition: transform 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), background-color 180ms ease;
}
.k15-sku-cta:hover { background: var(--k15-accent-deep-hover, #9f2d21); transform: translateY(-1px); }
.k15-sku-cta:active { transform: translateY(2px) scale(0.975); }
.k15-sku-status { font-size: 11.5px; font-weight: 700; color: var(--k15-muted, #6e554e); text-align: center; min-height: 16px; }
@media (max-width: 420px) {
  .k15-sku-stage { padding: 14px; border-radius: 24px; gap: 10px; }
  .k15-sku-price { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-sku-stage, .k15-sku-stage *, .k15-sku-stage *::before, .k15-sku-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function PricingSkuCard({
  productName = '云朵扩香仪 Mochi S1',
  initialTier = 'gift',
  className = '',
  onAddToBag,
}: PricingSkuCardProps) {
  const [tier, setTier] = useState<ClayTierKey>(initialTier);
  const [glaze, setGlaze] = useState('奶杏素釉');
  const [giftWrap, setGiftWrap] = useState(false);
  const [status, setStatus] = useState('48 小时内窑房顺丰直发');
  const tierRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const colorRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const item = CATALOG[tier];
  const total = item.price + (giftWrap ? 30 : 0);
  const origTotal = item.orig + (giftWrap ? 30 : 0);

  const handleTierKey = (idx: number, ev: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (idx + 1) % TIERS.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (idx - 1 + TIERS.length) % TIERS.length;
    if (next >= 0) {
      ev.preventDefault();
      const nextKey = TIERS[next];
      if (nextKey) setTier(nextKey);
      tierRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleColorKey = (idx: number, ev: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (idx + 1) % COLORS.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (idx - 1 + COLORS.length) % COLORS.length;
    if (next >= 0) {
      ev.preventDefault();
      const chosen = COLORS[next];
      if (chosen) setGlaze(chosen.full);
      colorRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <div className={`k15-sku-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k15-sku-top">
        <div>
          <h3 className="k15-sku-name">{productName}</h3>
          <p className="k15-sku-sub">
            {`${item.label} · ${glaze}${giftWrap ? ' · 含手绘礼袋' : ''}`}
          </p>
        </div>
        <span className="k15-sku-rec">工坊推荐</span>
      </div>

      <div className="k15-sku-pricebar" aria-live="polite">
        <span className="k15-sku-price">{`¥${total}`}</span>
        <span className="k15-sku-orig">{`¥${origTotal}`}</span>
      </div>

      <div className="k15-sku-tiers" role="radiogroup" aria-label="套装规格选择">
        {TIERS.map((key, idx) => (
          <button
            key={key}
            ref={(el) => {
              tierRefs.current[idx] = el;
            }}
            type="button"
            className="k15-sku-tier"
            role="radio"
            aria-checked={tier === key}
            tabIndex={tier === key ? 0 : -1}
            onClick={() => setTier(key)}
            onKeyDown={(ev) => handleTierKey(idx, ev)}
          >
            <span className="k15-sku-tname">{CATALOG[key].shortLabel}</span>
            <span className="k15-sku-tprice">{`¥${CATALOG[key].price}`}</span>
          </button>
        ))}
      </div>

      <div className="k15-sku-row">
        <div className="k15-sku-colors" role="radiogroup" aria-label="釉色选择">
          {COLORS.map((color, idx) => (
            <button
              key={color.full}
              ref={(el) => {
                colorRefs.current[idx] = el;
              }}
              type="button"
              className="k15-sku-color"
              role="radio"
              aria-checked={glaze === color.full}
              tabIndex={glaze === color.full ? 0 : -1}
              onClick={() => setGlaze(color.full)}
              onKeyDown={(ev) => handleColorKey(idx, ev)}
            >
              <span className="k15-sku-dome" style={{ background: color.swatch }} aria-hidden="true" />
              <span>{color.name}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="k15-sku-gift"
          aria-pressed={giftWrap}
          onClick={() => setGiftWrap((prev) => !prev)}
        >
          {giftWrap ? '已含礼袋 +¥30' : '礼袋贺卡 +¥30'}
        </button>
      </div>

      <ul className="k15-sku-list">
        {item.specs.map((spec) => (
          <li key={spec} className="k15-sku-spec">
            <span className="k15-sku-bullet" aria-hidden="true" />
            <span>{spec}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="k15-sku-cta"
        onClick={() => {
          setStatus(`已加入清单：${item.label}（${glaze}）¥${total}`);
          if (onAddToBag) onAddToBag({ tier, glaze, giftWrap, total });
        }}
      >
        {`加入工坊清单 · ¥${total}`}
      </button>

      <div className="k15-sku-status" aria-live="polite">
        {status}
      </div>
    </div>
  );
}

export default PricingSkuCard;
