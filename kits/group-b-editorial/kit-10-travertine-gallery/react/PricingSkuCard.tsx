import { useEffect, useRef, useState } from 'react';

export interface SculptureTier {
  id: string;
  sizeTag: string;
  name: string;
  fullName: string;
  basePrice: number;
  weight: string;
  certificate: string;
  recommended?: boolean;
}

export interface StoneFinishVariant {
  id: string;
  label: string;
  shortName: string;
  deltaPrice: number;
  quarry: string;
  finishSpec: string;
  swatchVariant: 'roman' | 'smoke' | 'bronze';
}

export interface PricingSkuCardProps {
  title?: string;
  catalogTag?: string;
  tiers?: SculptureTier[];
  variants?: StoneFinishVariant[];
  defaultTierIndex?: number;
  defaultVariantIndex?: number;
  onAddToBag?: (selection: {
    tier: SculptureTier;
    variant: StoneFinishVariant;
    totalPrice: number;
  }) => void;
  className?: string;
}

const DEFAULT_TIERS: SculptureTier[] = [
  {
    id: 'mini',
    sizeTag: '18 CM',
    name: '案头微缩',
    fullName: '案头微缩 18cm',
    basePrice: 580,
    weight: '1.2 kg',
    certificate: '附馆藏防尘棉袋',
  },
  {
    id: 'standard',
    sizeTag: '32 CM',
    name: '展厅标准',
    fullName: '展厅标准 32cm',
    basePrice: 1380,
    weight: '3.4 kg',
    certificate: '附美术馆钢印木匣',
    recommended: true,
  },
  {
    id: 'limited',
    sizeTag: '48 CM',
    name: '限量编号',
    fullName: '限量编号 48cm',
    basePrice: 2980,
    weight: '7.8 kg',
    certificate: '附 001–120 编号铜牌',
  },
];

const DEFAULT_VARIANTS: StoneFinishVariant[] = [
  {
    id: 'roman',
    label: '罗马米白洞石',
    shortName: '罗马米白洞石',
    deltaPrice: 0,
    quarry: '意大利蒂沃利',
    finishSpec: '哑光手工精磨',
    swatchVariant: 'roman',
  },
  {
    id: 'smoke',
    label: '烟熏暖灰石灰岩 +¥160',
    shortName: '烟熏暖灰石灰岩',
    deltaPrice: 160,
    quarry: '意大利维罗纳',
    finishSpec: '水洗微孔肌理',
    swatchVariant: 'smoke',
  },
  {
    id: 'bronze',
    label: '古铜嵌金石台 +¥380',
    shortName: '古铜嵌金石台',
    deltaPrice: 380,
    quarry: '蒂沃利 + 铸铜',
    finishSpec: '拉丝古铜底座嵌合',
    swatchVariant: 'bronze',
  },
];

function formatRmb(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `¥${safe.toLocaleString('en-US')}`;
}

function clampIndex(raw: number, len: number, fallback: number): number {
  if (!Number.isFinite(raw)) return Math.min(Math.max(0, fallback), len - 1);
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

const STYLES = `
.k10-sku-root {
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
.k10-sku-root,
.k10-sku-root *,
.k10-sku-root *::before,
.k10-sku-root *::after {
  box-sizing: border-box;
}
.k10-sku-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.k10-sku-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--k10-text, #262320);
}
.k10-sku-cat {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-accent, #7c634b);
  flex-shrink: 0;
}
.k10-sku-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.k10-sku-card {
  appearance: none;
  position: relative;
  padding: 12px 10px 10px;
  border-radius: 8px;
  border: 1px solid var(--k10-border, #d5ccbe);
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 5px;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: border-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    box-shadow 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-sku-card:hover {
  border-color: var(--k10-accent, #7c634b);
}
.k10-sku-card[aria-pressed='true'] {
  border-color: var(--k10-accent, #7c634b);
  background-color: var(--k10-surface, #eae3d6);
  box-shadow: 0 4px 12px rgba(94, 73, 54, 0.14), inset 0 0 0 1px var(--k10-accent, #7c634b);
}
.k10-sku-ctop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.k10-sku-size {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-muted, #5c554c);
}
.k10-sku-rec {
  padding: 1px 6px;
  border-radius: 999px;
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.k10-sku-cname {
  font-size: 13px;
  font-weight: 600;
  color: var(--k10-text, #262320);
}
.k10-sku-cprice {
  font-family: var(--k10-font-mono, monospace);
  font-size: 14px;
  font-weight: 700;
  color: var(--k10-accent-deep, #5e4936);
  font-variant-numeric: tabular-nums;
}
.k10-sku-varwrap {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k10-sku-varlabel {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-muted, #5c554c);
}
.k10-sku-variants {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.k10-sku-var {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border-radius: 7px;
  border: 1px solid var(--k10-border, #d5ccbe);
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-sku-var[aria-pressed='true'] {
  border-color: var(--k10-accent, #7c634b);
  background-color: var(--k10-accent-soft, rgba(124, 99, 75, 0.11));
  color: var(--k10-accent-deep, #5e4936);
  font-weight: 600;
}
.k10-sku-stone {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid rgba(38, 35, 32, 0.22);
  flex-shrink: 0;
}
.k10-sku-stone--roman {
  background-color: #ebe4d6;
  background-image: repeating-linear-gradient(180deg, rgba(124, 99, 75, 0.18) 0 1px, transparent 1px 4px);
}
.k10-sku-stone--smoke {
  background-color: #b7afa4;
  background-image: repeating-linear-gradient(165deg, rgba(38, 35, 32, 0.2) 0 1px, transparent 1px 4px);
}
.k10-sku-stone--bronze {
  background: linear-gradient(135deg, #8e7256, #5e4936);
}
.k10-sku-matrix {
  margin-top: 11px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.k10-sku-cell {
  padding: 6px 9px;
  border-radius: 6px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
}
.k10-sku-ckey {
  color: var(--k10-muted, #5c554c);
  flex-shrink: 0;
}
.k10-sku-cval {
  color: var(--k10-text, #262320);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k10-sku-footer {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px solid var(--k10-border, #d5ccbe);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.k10-sku-pricewrap {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.k10-sku-total {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--k10-text, #262320);
  font-variant-numeric: tabular-nums;
}
.k10-sku-sub {
  font-size: 10.5px;
  color: var(--k10-muted, #5c554c);
}
.k10-sku-cta {
  appearance: none;
  padding: 10px 18px;
  border: 1px solid var(--k10-accent-deep, #5e4936);
  border-radius: 999px;
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.05em;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 5px 14px rgba(94, 73, 54, 0.22);
  transition: background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    transform 0.16s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-sku-cta:hover {
  background-color: var(--k10-accent-deep, #5e4936);
}
.k10-sku-cta:active {
  transform: translateY(1px);
}
.k10-sku-cta[data-confirmed='true'] {
  background-color: var(--k10-text, #262320);
  border-color: var(--k10-text, #262320);
}
.k10-sku-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 410px) {
  .k10-sku-grid { grid-template-columns: 1fr; }
  .k10-sku-matrix { grid-template-columns: 1fr; }
  .k10-sku-cta { width: 100%; }
}
@media (max-width: 440px) {
  .k10-sku-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-sku-root,
  .k10-sku-root *,
  .k10-sku-root *::before,
  .k10-sku-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function PricingSkuCard({
  title = '《静默穹顶》洞石雕塑复刻',
  catalogTag = 'MUSEUM SHOP · SKU',
  tiers = DEFAULT_TIERS,
  variants = DEFAULT_VARIANTS,
  defaultTierIndex = 1,
  defaultVariantIndex = 0,
  onAddToBag,
  className,
}: PricingSkuCardProps) {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeVariants = variants.length > 0 ? variants : DEFAULT_VARIANTS;

  const [tierIdx, setTierIdx] = useState(() =>
    clampIndex(defaultTierIndex, safeTiers.length, 1)
  );
  const [varIdx, setVarIdx] = useState(() =>
    clampIndex(defaultVariantIndex, safeVariants.length, 0)
  );
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clampedTier = clampIndex(tierIdx, safeTiers.length, 0);
  const clampedVar = clampIndex(varIdx, safeVariants.length, 0);
  const activeTier = safeTiers[clampedTier] ?? safeTiers[0]!;
  const activeVariant = safeVariants[clampedVar] ?? safeVariants[0]!;
  const total = activeTier.basePrice + activeVariant.deltaPrice;

  const clearConfirm = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setConfirmed(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleSelectTier = (idx: number) => {
    clearConfirm();
    setTierIdx(idx);
  };

  const handleSelectVariant = (idx: number) => {
    clearConfirm();
    setVarIdx(idx);
  };

  const handleConfirm = () => {
    clearConfirm();
    setConfirmed(true);
    onAddToBag?.({ tier: activeTier, variant: activeVariant, totalPrice: total });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setConfirmed(false);
    }, 2400);
  };

  return (
    <div className={className ? `k10-sku-root ${className}` : 'k10-sku-root'}>
      <style>{STYLES}</style>
      <div className="k10-sku-head">
        <h3 className="k10-sku-title">{title}</h3>
        <span className="k10-sku-cat">{catalogTag}</span>
      </div>

      <div className="k10-sku-grid" role="group" aria-label="雕塑尺寸规格">
        {safeTiers.map((tier, idx) => (
          <button
            key={tier.id}
            type="button"
            className="k10-sku-card"
            aria-pressed={idx === clampedTier}
            onClick={() => handleSelectTier(idx)}
          >
            <span className="k10-sku-ctop">
              <span className="k10-sku-size">{tier.sizeTag}</span>
              {tier.recommended ? <span className="k10-sku-rec">推荐</span> : null}
            </span>
            <span className="k10-sku-cname">{tier.name}</span>
            <span className="k10-sku-cprice">
              {formatRmb(tier.basePrice + activeVariant.deltaPrice)}
            </span>
          </button>
        ))}
      </div>

      <div className="k10-sku-varwrap">
        <span className="k10-sku-varlabel">石材饰面 · MINERAL FINISH</span>
        <div className="k10-sku-variants" role="group" aria-label="石材饰面选择">
          {safeVariants.map((variant, idx) => (
            <button
              key={variant.id}
              type="button"
              className="k10-sku-var"
              aria-pressed={idx === clampedVar}
              onClick={() => handleSelectVariant(idx)}
            >
              <span
                className={`k10-sku-stone k10-sku-stone--${variant.swatchVariant}`}
                aria-hidden="true"
              />
              <span>{variant.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="k10-sku-matrix" aria-label="藏品工艺参数">
        <div className="k10-sku-cell">
          <span className="k10-sku-ckey">矿脉产地</span>
          <span className="k10-sku-cval">{activeVariant.quarry}</span>
        </div>
        <div className="k10-sku-cell">
          <span className="k10-sku-ckey">表面工艺</span>
          <span className="k10-sku-cval">{activeVariant.finishSpec}</span>
        </div>
        <div className="k10-sku-cell">
          <span className="k10-sku-ckey">净重参考</span>
          <span className="k10-sku-cval">{activeTier.weight}</span>
        </div>
        <div className="k10-sku-cell">
          <span className="k10-sku-ckey">藏品证书</span>
          <span className="k10-sku-cval">{activeTier.certificate}</span>
        </div>
      </div>

      <div className="k10-sku-footer">
        <div className="k10-sku-pricewrap" aria-live="polite">
          <span className="k10-sku-total">{formatRmb(total)}</span>
          <span className="k10-sku-sub">
            {activeTier.fullName} · {activeVariant.shortName}
          </span>
        </div>
        <button
          type="button"
          className="k10-sku-cta"
          data-confirmed={confirmed ? 'true' : 'false'}
          onClick={handleConfirm}
        >
          {confirmed ? `已入藏品袋 · ${formatRmb(total)}` : '加入美术馆藏品袋'}
        </button>
      </div>
    </div>
  );
}

export default PricingSkuCard;
