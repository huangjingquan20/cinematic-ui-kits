import { useState, type CSSProperties } from 'react';

export interface CyberSkuTier {
  id: string;
  code: string;
  name: string;
  sub: string;
  price: number;
  origin: number;
  badge: string;
  recommended?: boolean;
  specs: string[];
}

export interface CyberColorOption {
  id: string;
  code: string;
  name: string;
  delta: number;
  hex: string;
}

export interface PricingSkuCardProps {
  productName?: string;
  tiers?: CyberSkuTier[];
  colors?: CyberColorOption[];
  defaultTierId?: string;
  defaultColorId?: string;
  onConfirm?: (payload: { sku: string; total: number }) => void;
  className?: string;
}

const DEFAULT_TIERS: CyberSkuTier[] = [
  {
    id: 'std',
    code: 'STD',
    name: '标准版 64G',
    sub: '128 TOPS',
    price: 3999,
    origin: 4499,
    badge: '入门优选',
    specs: ['128 TOPS', '64GB 内存', '风冷静音'],
  },
  {
    id: 'pro',
    code: 'PRO',
    name: '脉冲旗舰 128G',
    sub: '240 TOPS · 推荐',
    price: 6499,
    origin: 7499,
    badge: '旗舰推荐',
    recommended: true,
    specs: ['240 TOPS', '128GB 内存', '一体液冷'],
  },
  {
    id: 'ultra',
    code: 'ULTRA',
    name: '集群版 256G',
    sub: '512 TOPS',
    price: 11999,
    origin: 13699,
    badge: '工作站顶配',
    specs: ['512 TOPS', '256GB 内存', '双泵液冷'],
  },
];

const DEFAULT_COLORS: CyberColorOption[] = [
  { id: 'cyan', code: 'CYAN', name: '极光青', delta: 0, hex: '#22d3ee' },
  { id: 'violet', code: 'VIOLET', name: '等离子紫', delta: 200, hex: '#a855f7' },
  { id: 'emerald', code: 'EMERALD', name: '翡翠矩阵', delta: 300, hex: '#34d399' },
];

const STYLES = `
.k01-root[data-k01-r-pricing],
.k01-root[data-k01-r-pricing] *,
.k01-root[data-k01-r-pricing] *::before,
.k01-root[data-k01-r-pricing] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-pricing] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-success: #34d399;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-sku-card {
  position: relative;
  width: 100%;
  max-width: 448px;
  padding: 16px 16px 14px;
  border-radius: 18px;
  border: 1px solid rgba(34, 211, 238, 0.34);
  background:
    radial-gradient(240px circle at 85% -15%, color-mix(in srgb, var(--k01-sku-glow, #22d3ee) 22%, transparent), transparent 65%),
    linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  background-size: auto, 24px 24px, 24px 24px, auto;
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.68);
  display: flex;
  flex-direction: column;
  gap: 11px;
  overflow: hidden;
}
.k01-sku-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--k01-sku-glow, #22d3ee), #a855f7, transparent);
}
.k01-sku-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.k01-sku-title { margin: 0; font-size: 15.5px; font-weight: 700; color: #ffffff; }
.k01-sku-code { display: block; margin-top: 2px; font-family: var(--k01-font-mono); font-size: 10.5px; color: var(--k01-muted); }
.k01-sku-rec {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #070b14;
  background: linear-gradient(135deg, #22d3ee, #c084fc);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.45);
  white-space: nowrap;
}
.k01-sku-rec[data-k01-rec="0"] {
  background: rgba(30, 41, 59, 0.92);
  color: #cbd5e1;
  box-shadow: none;
  border: 1px solid rgba(148, 163, 184, 0.25);
}
.k01-sku-price-row { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }
.k01-sku-price {
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 27px;
  font-weight: 800;
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 0 18px color-mix(in srgb, var(--k01-sku-glow, #22d3ee) 35%, transparent);
}
.k01-sku-origin {
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 12.5px;
  color: var(--k01-muted);
  text-decoration: line-through;
}
.k01-sku-save {
  font-family: var(--k01-font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--k01-success);
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.34);
}
.k01-sku-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k01-sku-tier {
  appearance: none;
  padding: 8px 6px;
  border-radius: 11px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(7, 11, 20, 0.72);
  color: var(--k01-muted);
  font-family: inherit;
  text-align: center;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s var(--k01-ease-spring);
}
.k01-sku-tier:hover { border-color: rgba(34, 211, 238, 0.5); color: var(--k01-text); }
.k01-sku-tier[aria-checked="true"] {
  border-color: var(--k01-sku-glow, #22d3ee);
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.18), rgba(168, 85, 247, 0.18));
  color: #ffffff;
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.2);
}
.k01-sku-tier:active { transform: scale(0.97); }
.k01-sku-tier-name { font-size: 12px; font-weight: 600; }
.k01-sku-tier-sub { font-family: var(--k01-font-mono); font-size: 10px; opacity: 0.85; }
.k01-sku-colors-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.k01-sku-label { font-size: 11.5px; color: var(--k01-muted); }
.k01-sku-colors { display: inline-flex; align-items: center; gap: 6px; }
.k01-sku-color {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.82);
  color: var(--k01-muted);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.k01-sku-color[aria-checked="true"] { border-color: var(--k01-sku-glow, #22d3ee); color: #ffffff; background: rgba(30, 41, 59, 0.96); }
.k01-sku-swatch { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }
.k01-sku-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding: 8px 10px;
  border-radius: 11px;
  background: rgba(7, 11, 20, 0.72);
  border: 1px solid rgba(30, 41, 59, 0.92);
  font-size: 11px;
  color: #cbd5e1;
}
.k01-sku-spec-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k01-sku-cta {
  appearance: none;
  width: 100%;
  padding: 10px 14px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #06b6d4 0%, #7c3aed 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 26px rgba(34, 211, 238, 0.26);
  transition: transform 0.2s var(--k01-ease-spring), filter 0.2s ease;
}
.k01-sku-cta:hover { filter: brightness(1.08); }
.k01-sku-cta:active { transform: scale(0.98); }
.k01-sku-cta[data-k01-locked="1"] { background: linear-gradient(135deg, #059669, #0891b2); box-shadow: 0 8px 22px rgba(52, 211, 153, 0.28); }
.k01-root[data-k01-r-pricing] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k01-sku-tier, .k01-sku-color, .k01-sku-cta { transition: none; }
}
`;

export function PricingSkuCard({
  productName = 'AETHER-X1 量子算力站',
  tiers = DEFAULT_TIERS,
  colors = DEFAULT_COLORS,
  defaultTierId = 'pro',
  defaultColorId = 'cyan',
  onConfirm,
  className = '',
}: PricingSkuCardProps) {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeColors = colors.length > 0 ? colors : DEFAULT_COLORS;
  const [tierId, setTierId] = useState(defaultTierId);
  const [colorId, setColorId] = useState(defaultColorId);
  const [locked, setLocked] = useState(false);

  const tier = safeTiers.find((t) => t.id === tierId) ?? safeTiers[0];
  const color = safeColors.find((c) => c.id === colorId) ?? safeColors[0];
  const total = tier.price + color.delta;
  const originTotal = tier.origin + color.delta;
  const saved = Math.max(0, originTotal - total);
  const sku = `AX1-${tier.code}-${color.code}`;
  const fmt = (n: number) => `¥${n.toLocaleString('en-US')}`;

  const cardStyle = { '--k01-sku-glow': color.hex } as CSSProperties;

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-pricing="">
      <style>{STYLES}</style>
      <section className="k01-sku-card" aria-label="AETHER-X1 规格选配价格卡" style={cardStyle}>
        <div className="k01-sku-head">
          <div>
            <h3 className="k01-sku-title">{productName}</h3>
            <span className="k01-sku-code">
              SKU: {sku} · {color.name}
              {color.delta > 0 ? ` (+¥${color.delta})` : ''}
            </span>
          </div>
          <span className="k01-sku-rec" data-k01-rec={tier.recommended ? '1' : '0'}>
            {tier.badge}
          </span>
        </div>

        <div className="k01-sku-price-row" aria-live="polite">
          <span className="k01-sku-price">{fmt(total)}</span>
          <span className="k01-sku-origin">{fmt(originTotal)}</span>
          <span className="k01-sku-save">立省 {fmt(saved)}</span>
        </div>

        <div className="k01-sku-tiers" role="radiogroup" aria-label="选择算力版本">
          {safeTiers.map((item) => (
            <button
              key={item.id}
              type="button"
              className="k01-sku-tier"
              role="radio"
              aria-checked={item.id === tier.id}
              onClick={() => {
                setTierId(item.id);
                setLocked(false);
              }}
            >
              <span className="k01-sku-tier-name">{item.name}</span>
              <span className="k01-sku-tier-sub">{item.sub}</span>
            </button>
          ))}
        </div>

        <div className="k01-sku-colors-row">
          <span className="k01-sku-label">光效配色</span>
          <div className="k01-sku-colors" role="radiogroup" aria-label="选择光效配色">
            {safeColors.map((c) => (
              <button
                key={c.id}
                type="button"
                className="k01-sku-color"
                role="radio"
                aria-checked={c.id === color.id}
                aria-label={`${c.name} +¥${c.delta}`}
                onClick={() => {
                  setColorId(c.id);
                  setLocked(false);
                }}
              >
                <span className="k01-sku-swatch" style={{ background: c.hex, boxShadow: `0 0 8px ${c.hex}` }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="k01-sku-specs">
          {tier.specs.map((spec) => (
            <span key={spec} className="k01-sku-spec-item">◈ {spec}</span>
          ))}
        </div>

        <button
          type="button"
          className="k01-sku-cta"
          data-k01-locked={locked ? '1' : '0'}
          onClick={() => {
            const next = !locked;
            setLocked(next);
            if (next) onConfirm?.({ sku, total });
          }}
        >
          {locked ? `已加入脉冲清单 ✓ · ${sku}` : `立即选配 · ${fmt(total)}`}
        </button>
      </section>
    </div>
  );
}

export default PricingSkuCard;
