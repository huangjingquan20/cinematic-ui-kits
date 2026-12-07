import { useEffect, useRef, useState } from 'react';

export interface CoffretTier {
  id: string;
  name: string;
  price: number;
  note: string;
  recommended?: boolean;
}

export interface RibbonOption {
  id: string;
  name: string;
  delta: number;
  swatch: string;
}

export interface PricingSkuCardProps {
  kicker?: string;
  title?: string;
  tiers?: CoffretTier[];
  ribbons?: RibbonOption[];
  defaultTierIndex?: number;
  defaultRibbonIndex?: number;
  onAddToBag?: (selection: { tier: CoffretTier; ribbon: RibbonOption; total: number }) => void;
}

const DEFAULT_TIERS: CoffretTier[] = [
  { id: '30ml', name: '30ml 探索匣', price: 680, note: '随行丝绒套' },
  { id: '75ml', name: '75ml 典藏礼盒', price: 1480, note: '梅紫丝绒手裱', recommended: true },
  { id: '150ml', name: '150ml 沙龙全席', price: 2880, note: '含水晶分装漏斗' },
];

const DEFAULT_RIBBONS: RibbonOption[] = [
  { id: 'champagne', name: '香槟真丝缎带', delta: 0, swatch: '#e7cfa4' },
  { id: 'burgundy', name: '勃艮第丝绒结', delta: 120, swatch: '#6b2638' },
  { id: 'gilded', name: '24K 烫金私印', delta: 260, swatch: '#f6e7c8' },
];

const STYLES = `
.k11-sku-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 82% 8%, rgba(231, 207, 164, 0.14), transparent 56%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 20px 44px rgba(9, 4, 8, 0.5), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-sku-root *, .k11-sku-root *::before, .k11-sku-root *::after {
  box-sizing: border-box;
}
.k11-sku-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k11-sku-kicker {
  display: block;
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
  margin-bottom: 3px;
}
.k11-sku-title {
  margin: 0;
  font-family: var(--k11-serif, 'Baskerville', 'Songti SC', Georgia, serif);
  font-size: 16px;
  font-weight: 500;
  color: var(--k11-text, #f8f1e9);
}
.k11-sku-price-box {
  text-align: right;
}
.k11-sku-price {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 24px;
  font-weight: 600;
  color: var(--k11-accent-bright, #f6e7c8);
  letter-spacing: 0.02em;
  line-height: 1.1;
}
.k11-sku-sub {
  display: block;
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
  margin-top: 2px;
}
.k11-sku-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 12px;
}
.k11-sku-tier {
  appearance: none;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 11px 10px;
  border-radius: 12px;
  border: 1px solid var(--k11-border, #45333d);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-text, #f8f1e9);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: border-color 0.28s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    background-color 0.28s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1)),
    transform 0.22s ease;
}
.k11-sku-tier:hover {
  border-color: rgba(231, 207, 164, 0.58);
  background-color: var(--k11-surface-elevated, #33252d);
}
.k11-sku-tier:active {
  transform: scale(0.98);
}
.k11-sku-tier[aria-pressed='true'] {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: #362730;
  box-shadow: inset 0 0 0 1px rgba(231, 207, 164, 0.34);
}
.k11-sku-tier:focus-visible, .k11-sku-ribbon:focus-visible, .k11-sku-cta:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-sku-rec {
  position: absolute;
  top: -1px;
  right: 8px;
  padding: 2px 7px;
  border-radius: 0 0 7px 7px;
  background-color: var(--k11-accent, #e7cfa4);
  color: #191216;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.k11-sku-tier-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--k11-text, #f8f1e9);
}
.k11-sku-tier-base {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 13px;
  color: var(--k11-accent, #e7cfa4);
}
.k11-sku-tier-note {
  font-size: 10px;
  color: var(--k11-muted, #c2adb4);
}
.k11-sku-addon-label {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
  margin-bottom: 6px;
  letter-spacing: 0.05em;
}
.k11-sku-ribbons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.k11-sku-ribbon {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid var(--k11-border, #45333d);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-muted, #c2adb4);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.26s ease, background-color 0.26s ease, color 0.26s ease, transform 0.2s ease;
}
.k11-sku-ribbon:hover {
  border-color: rgba(231, 207, 164, 0.56);
  color: var(--k11-text, #f8f1e9);
}
.k11-sku-ribbon:active {
  transform: scale(0.96);
}
.k11-sku-ribbon[aria-pressed='true'] {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: rgba(231, 207, 164, 0.16);
  color: var(--k11-accent-bright, #f6e7c8);
  font-weight: 600;
}
.k11-sku-swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1px solid rgba(248, 241, 233, 0.45);
  flex-shrink: 0;
}
.k11-sku-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px dashed rgba(231, 207, 164, 0.26);
  flex-wrap: wrap;
}
.k11-sku-summary {
  font-size: 11px;
  color: var(--k11-muted, #c2adb4);
  min-width: 0;
}
.k11-sku-cta {
  appearance: none;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--k11-accent-bright, #f6e7c8);
  background-color: var(--k11-accent, #e7cfa4);
  color: #191216;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 0.26s ease, transform 0.22s ease;
}
.k11-sku-cta:hover {
  background-color: var(--k11-accent-bright, #f6e7c8);
}
.k11-sku-cta:active {
  transform: scale(0.97);
}
@media (max-width: 440px) {
  .k11-sku-root { padding: 12px; }
  .k11-sku-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-sku-root *, .k11-sku-root *::before, .k11-sku-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampIdx(raw: number | undefined, len: number, fallback: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return Math.min(Math.max(0, fallback), len - 1);
  }
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

function safeMoney(raw: number): number {
  return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
}

export function PricingSkuCard({
  kicker = 'COFFRET BOUTIQUE · 礼匣选配',
  title = 'Soléa 丝绒香精礼盒',
  tiers,
  ribbons,
  defaultTierIndex = 1,
  defaultRibbonIndex = 0,
  onAddToBag,
}: PricingSkuCardProps = {}) {
  const safeTiers = tiers && tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeRibbons = ribbons && ribbons.length > 0 ? ribbons : DEFAULT_RIBBONS;

  const [tierIdx, setTierIdx] = useState(() => clampIdx(defaultTierIndex, safeTiers.length, 1));
  const [ribbonIdx, setRibbonIdx] = useState(() => clampIdx(defaultRibbonIndex, safeRibbons.length, 0));
  const [confirmedText, setConfirmedText] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const boundedTierIdx = Math.min(Math.max(0, tierIdx), safeTiers.length - 1);
  const boundedRibbonIdx = Math.min(Math.max(0, ribbonIdx), safeRibbons.length - 1);
  const activeTier = safeTiers[boundedTierIdx] ?? safeTiers[0];
  const activeRibbon = safeRibbons[boundedRibbonIdx] ?? safeRibbons[0];

  const total = safeMoney(activeTier?.price ?? 0) + safeMoney(activeRibbon?.delta ?? 0);
  const formattedTotal = `¥${total.toLocaleString('en-US')}`;

  const handleConfirm = () => {
    if (!activeTier || !activeRibbon) return;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setConfirmedText(`已锁定 ${activeTier.name} + ${activeRibbon.name}`);
    onAddToBag?.({ tier: activeTier, ribbon: activeRibbon, total });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setConfirmedText(null);
    }, 2200);
  };

  return (
    <section className="k11-sku-root" aria-label="香槟丝绒礼盒规格选配">
      <style>{STYLES}</style>
      <div className="k11-sku-head">
        <div>
          <span className="k11-sku-kicker">{kicker}</span>
          <h3 className="k11-sku-title">{title}</h3>
        </div>
        <div className="k11-sku-price-box">
          <div className="k11-sku-price" aria-live="polite">
            {formattedTotal}
          </div>
          <span className="k11-sku-sub">
            {activeTier?.name ?? ''} · {activeRibbon?.name ?? ''}
          </span>
        </div>
      </div>

      <div className="k11-sku-grid" role="group" aria-label="礼盒容量规格">
        {safeTiers.map((tier, idx) => (
          <button
            key={tier.id}
            type="button"
            className="k11-sku-tier"
            aria-pressed={idx === boundedTierIdx}
            onClick={() => setTierIdx(idx)}
          >
            {tier.recommended ? <span className="k11-sku-rec">推荐</span> : null}
            <span className="k11-sku-tier-name">{tier.name}</span>
            <span className="k11-sku-tier-base">¥{safeMoney(tier.price).toLocaleString('en-US')}</span>
            <span className="k11-sku-tier-note">{tier.note}</span>
          </button>
        ))}
      </div>

      <div className="k11-sku-addon-label">缎带与烫金私印定制</div>
      <div className="k11-sku-ribbons" role="group" aria-label="缎带定制选项">
        {safeRibbons.map((ribbon, idx) => (
          <button
            key={ribbon.id}
            type="button"
            className="k11-sku-ribbon"
            aria-pressed={idx === boundedRibbonIdx}
            onClick={() => setRibbonIdx(idx)}
          >
            <span className="k11-sku-swatch" style={{ backgroundColor: ribbon.swatch }} />
            <span>
              {ribbon.name} +¥{safeMoney(ribbon.delta).toLocaleString('en-US')}
            </span>
          </button>
        ))}
      </div>

      <div className="k11-sku-foot">
        <span className="k11-sku-summary">
          {confirmedText ?? '含格拉斯火漆礼卡与恒温配送'}
        </span>
        <button type="button" className="k11-sku-cta" onClick={handleConfirm}>
          {confirmedText ? `已入礼袋 · ${formattedTotal}` : '加入高定礼袋'}
        </button>
      </div>
    </section>
  );
}

export default PricingSkuCard;
