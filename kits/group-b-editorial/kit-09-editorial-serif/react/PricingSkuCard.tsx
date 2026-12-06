import { useEffect, useRef, useState } from 'react';

export interface PricingTier {
  id: string;
  roman: string;
  name: string;
  description: string;
  basePrice: number;
  shippingNote: string;
  recommended?: boolean;
}

export interface PricingVariant {
  id: string;
  label: string;
  specLabel: string;
  deltaPrice: number;
  swatchColor: string;
}

export interface PricingSkuCardProps {
  title?: string;
  slipCode?: string;
  tiers?: PricingTier[];
  variants?: PricingVariant[];
  defaultTierIndex?: number;
  defaultVariantIndex?: number;
  onConfirm?: (selection: { tier: PricingTier; variant: PricingVariant; totalPrice: number }) => void;
  className?: string;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: 'single',
    roman: 'I.',
    name: '单期特刊',
    description: 'NO. 09 独立手工锁线精装本 · 186 页全彩',
    basePrice: 128,
    shippingNote: '72 小时内牛皮纸封寄出',
  },
  {
    id: 'annual',
    roman: 'II.',
    name: '年度四季订阅',
    description: '全年 4 刊顺丰礼盒直邮 + 秋冬高定别册',
    basePrice: 468,
    shippingNote: '含四季挂号礼盒寄送',
    recommended: true,
  },
  {
    id: 'archive',
    roman: 'III.',
    name: '典藏布函全辑',
    description: '限量编号签名 + 历年 4 卷合集与丝绸藏书票',
    basePrice: 1180,
    shippingNote: '限量编号 · 专人护送签收',
  },
];

const DEFAULT_VARIANTS: PricingVariant[] = [
  { id: 'linen', label: '亚麻原纸', specLabel: '亚麻原纸 140gsm', deltaPrice: 0, swatchColor: '#efe8dc' },
  { id: 'cotton', label: '手工棉纸 +¥40', specLabel: '手工棉纸 210gsm', deltaPrice: 40, swatchColor: '#f9f6f0' },
  { id: 'velvet', label: '酒红丝绒函套 +¥120', specLabel: '酒红丝绒函套', deltaPrice: 120, swatchColor: '#8c1d2c' },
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
.k09-sku-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 18px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-sku-root,
.k09-sku-root *,
.k09-sku-root *::before,
.k09-sku-root *::after {
  box-sizing: border-box;
}
.k09-sku-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 9px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
}
.k09-sku-title {
  margin: 0;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k09-text, #1c1714);
}
.k09-sku-slipno {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  color: var(--k09-accent, #8c1d2c);
  letter-spacing: 0.08em;
  flex-shrink: 0;
}
.k09-sku-subrule {
  height: 3px;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  margin-bottom: 10px;
}
.k09-sku-tiers {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--k09-border, #dfd7ca);
}
.k09-sku-tier {
  appearance: none;
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  border-left: 3px solid transparent;
  background-color: transparent;
  color: var(--k09-text, #1c1714);
  font-family: inherit;
  padding: 10px 10px 10px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-left-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-sku-tier:hover,
.k09-sku-tier[aria-pressed='true'] {
  background-color: var(--k09-surface, #f3eee6);
}
.k09-sku-tier[aria-pressed='true'] {
  border-left-color: var(--k09-accent, #8c1d2c);
}
.k09-sku-tierinfo {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.k09-sku-tierrow {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}
.k09-sku-roman {
  font-family: var(--k09-font-serif, 'Georgia', serif);
  font-style: italic;
  font-size: 12px;
  color: var(--k09-accent, #8c1d2c);
  width: 18px;
  flex-shrink: 0;
}
.k09-sku-tiername {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
}
.k09-sku-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  background-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  border-radius: 1px;
}
.k09-sku-tierdesc {
  padding-left: 25px;
  font-size: 11px;
  color: var(--k09-muted, #635850);
}
.k09-sku-tierprice {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}
.k09-sku-varwrap {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k09-sku-varlabel {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k09-muted, #635850);
  text-transform: uppercase;
}
.k09-sku-variants {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.k09-sku-variant {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: 1px;
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    background-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-sku-variant[aria-pressed='true'] {
  border-color: var(--k09-accent, #8c1d2c);
  background-color: var(--k09-accent-soft, rgba(140, 29, 44, 0.09));
  color: var(--k09-accent, #8c1d2c);
  font-weight: 600;
}
.k09-sku-swatch {
  width: 11px;
  height: 11px;
  border-radius: 1px;
  border: 1px solid rgba(28, 23, 20, 0.25);
  flex-shrink: 0;
}
.k09-sku-summary {
  margin-top: 13px;
  padding-top: 11px;
  border-top: 1px solid var(--k09-border-ink, #1c1714);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.k09-sku-totalbox {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.k09-sku-total {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 24px;
  line-height: 1.1;
  font-weight: 700;
  color: var(--k09-accent, #8c1d2c);
  font-variant-numeric: tabular-nums;
}
.k09-sku-meta {
  font-size: 11px;
  color: var(--k09-muted, #635850);
}
.k09-sku-cta {
  appearance: none;
  padding: 10px 18px;
  border: 1.5px solid var(--k09-accent, #8c1d2c);
  border-radius: 1px;
  background-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    transform 0.16s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-sku-cta:hover {
  background-color: var(--k09-accent-deep, #6b1320);
}
.k09-sku-cta:active {
  transform: translateY(1px);
}
.k09-sku-cta[data-confirmed='true'] {
  background-color: var(--k09-text, #1c1714);
  border-color: var(--k09-text, #1c1714);
}
.k09-sku-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@container (max-width: 400px) {
  .k09-sku-tier { padding: 8px 6px 8px 8px; }
  .k09-sku-tierdesc { padding-left: 0; }
  .k09-sku-cta { width: 100%; }
}
@media (max-width: 440px) {
  .k09-sku-root { padding: 13px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-sku-root,
  .k09-sku-root *,
  .k09-sku-root *::before,
  .k09-sku-root *::after {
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
  title = 'VÉLOUR 典藏刊物订阅单',
  slipCode = 'FOLIO SLIP · NO. 09',
  tiers = DEFAULT_TIERS,
  variants = DEFAULT_VARIANTS,
  defaultTierIndex = 1,
  defaultVariantIndex = 0,
  onConfirm,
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
    onConfirm?.({ tier: activeTier, variant: activeVariant, totalPrice: total });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setConfirmed(false);
    }, 2400);
  };

  return (
    <div className={className ? `k09-sku-root ${className}` : 'k09-sku-root'}>
      <style>{STYLES}</style>
      <div className="k09-sku-head">
        <h3 className="k09-sku-title">{title}</h3>
        <span className="k09-sku-slipno">{slipCode}</span>
      </div>
      <div className="k09-sku-subrule" aria-hidden="true" />

      <div className="k09-sku-tiers" role="group" aria-label="订阅版本">
        {safeTiers.map((tier, idx) => (
          <button
            key={tier.id}
            type="button"
            className="k09-sku-tier"
            aria-pressed={idx === clampedTier}
            onClick={() => handleSelectTier(idx)}
          >
            <span className="k09-sku-tierinfo">
              <span className="k09-sku-tierrow">
                <span className="k09-sku-roman">{tier.roman}</span>
                <span className="k09-sku-tiername">{tier.name}</span>
                {tier.recommended ? <span className="k09-sku-badge">推荐</span> : null}
              </span>
              <span className="k09-sku-tierdesc">{tier.description}</span>
            </span>
            <span className="k09-sku-tierprice">
              {formatRmb(tier.basePrice + activeVariant.deltaPrice)}
            </span>
          </button>
        ))}
      </div>

      <div className="k09-sku-varwrap">
        <span className="k09-sku-varlabel">纸张与装帧规格 · PAPER &amp; BINDING</span>
        <div className="k09-sku-variants" role="group" aria-label="纸张装帧规格">
          {safeVariants.map((variant, idx) => (
            <button
              key={variant.id}
              type="button"
              className="k09-sku-variant"
              aria-pressed={idx === clampedVar}
              onClick={() => handleSelectVariant(idx)}
            >
              <span
                className="k09-sku-swatch"
                style={{ backgroundColor: variant.swatchColor }}
                aria-hidden="true"
              />
              <span>{variant.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="k09-sku-summary">
        <div className="k09-sku-totalbox" aria-live="polite">
          <span className="k09-sku-total">{formatRmb(total)}</span>
          <span className="k09-sku-meta">
            {activeTier.name} · {activeVariant.specLabel} · {activeTier.shippingNote}
          </span>
        </div>
        <button
          type="button"
          className="k09-sku-cta"
          data-confirmed={confirmed ? 'true' : 'false'}
          onClick={handleConfirm}
        >
          {confirmed ? `已登记 · ${formatRmb(total)}` : '确认订阅登记'}
        </button>
      </div>
    </div>
  );
}

export default PricingSkuCard;
