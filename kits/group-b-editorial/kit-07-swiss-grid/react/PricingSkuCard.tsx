import React, { useEffect, useRef, useState } from 'react';

export interface PricingTier {
  id: string;
  code: string;
  name: string;
  price: number;
  pages: string;
  craft: string;
  material: string;
  serial: string;
  recommended?: boolean;
}

export interface PricingFinish {
  id: string;
  code: string;
  name: string;
  swatch: string;
  delta: number;
}

export interface PricingSkuCardProps {
  className?: string;
  tiers?: PricingTier[];
  finishes?: PricingFinish[];
  defaultTierId?: string;
  defaultFinishId?: string;
  onOrder?: (selection: { tierId: string; finishId: string; totalPrice: number; skuCode: string }) => void;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: 'standard',
    code: 'ED-01',
    name: '标准图录版',
    price: 680,
    pages: '240 页胶装',
    craft: '哑光冷白覆膜',
    material: '120g 瑞士无酸纸',
    serial: '公开流通版',
  },
  {
    id: 'collector',
    code: 'ED-02',
    name: '精装典藏版',
    price: 1280,
    pages: '384 页 + 折页图纸',
    craft: '裸脊锁线布面精装',
    material: '135g 原浆美术纸',
    serial: '钢印独立编号',
    recommended: true,
  },
  {
    id: 'curator',
    code: 'ED-03',
    name: '策展人全套',
    price: 2480,
    pages: '全卷 + 6 张 A2 蓝图',
    craft: '阳极氧化铝档案箱',
    material: '博物馆级恒温装帧',
    serial: '001–200 限量签章',
  },
];

const DEFAULT_FINISHES: PricingFinish[] = [
  { id: 'linen', code: 'FIN-W01', name: '冷白亚麻', swatch: '#eef0f4', delta: 0 },
  { id: 'graphite', code: 'FIN-K02', name: '石墨精装', swatch: '#1e222a', delta: 120 },
  { id: 'signal', code: 'FIN-R03', name: '信号红函套', swatch: '#e11d2e', delta: 200 },
];

const STYLES = `
.k07-sku-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-accent-soft: rgba(225, 29, 46, 0.08);
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}
.k07-sku-stage, .k07-sku-stage *, .k07-sku-stage *::before, .k07-sku-stage *::after { box-sizing: border-box; }
.k07-sku-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-sku-sheet { background: var(--k07-surface); border: 1px solid var(--k07-border-strong); }
.k07-sku-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--k07-border); }
.k07-sku-kicker { display: block; font-family: var(--k07-font-mono); font-size: 9px; letter-spacing: 0.09em; color: var(--k07-muted); }
.k07-sku-title { margin: 1px 0 0; font-size: 14px; font-weight: 700; color: var(--k07-text); }
.k07-sku-stamp { font-family: var(--k07-font-mono); font-size: 10px; font-weight: 700; letter-spacing: 0.06em; padding: 4px 8px; background: var(--k07-accent); color: #ffffff; border: 1px solid var(--k07-accent); flex-shrink: 0; transition: background-color 180ms var(--k07-ease), color 180ms var(--k07-ease), border-color 180ms var(--k07-ease); }
.k07-sku-stamp.k07-is-framed { background: var(--k07-surface); color: var(--k07-text); border-color: var(--k07-border-strong); }
.k07-sku-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 1px solid var(--k07-border); }
.k07-sku-tier { position: relative; appearance: none; border: 0; border-right: 1px solid var(--k07-border); background: var(--k07-surface); color: var(--k07-text); padding: 9px 8px; text-align: left; cursor: pointer; transition: background-color 160ms var(--k07-ease); }
.k07-sku-tier:last-child { border-right: 0; }
.k07-sku-tier:hover { background: var(--k07-surface-alt); }
.k07-sku-tier.k07-is-active { background: var(--k07-accent-soft); box-shadow: inset 0 -2px 0 var(--k07-accent); }
.k07-sku-tier-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-bottom: 3px; }
.k07-sku-tier-code { font-family: var(--k07-font-mono); font-size: 9px; color: var(--k07-muted); }
.k07-sku-rec-pill { font-size: 9px; font-weight: 700; padding: 1px 4px; background: var(--k07-accent); color: #ffffff; line-height: 1.3; }
.k07-sku-tier-name { display: block; font-size: 12px; font-weight: 700; color: var(--k07-text); }
.k07-sku-tier-base { display: block; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; color: var(--k07-muted); margin-top: 2px; }
.k07-sku-tier.k07-is-active .k07-sku-tier-base { color: var(--k07-accent); font-weight: 700; }
.k07-sku-finish-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--k07-border); background: var(--k07-bg); }
.k07-sku-finish-label { font-family: var(--k07-font-mono); font-size: 10px; letter-spacing: 0.06em; color: var(--k07-muted); }
.k07-sku-swatches { display: flex; flex-wrap: wrap; gap: 6px; }
.k07-sku-swatch { appearance: none; border: 1px solid var(--k07-border); background: var(--k07-surface); color: var(--k07-text); padding: 4px 8px; font-size: 11px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: border-color 160ms var(--k07-ease), background-color 160ms var(--k07-ease); }
.k07-sku-swatch.k07-is-active { border-color: var(--k07-border-strong); box-shadow: inset 0 0 0 1px var(--k07-border-strong); }
.k07-sku-swatch-chip { width: 10px; height: 10px; border: 1px solid rgba(17, 19, 24, 0.35); display: inline-block; }
.k07-sku-swatch-delta { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); }
.k07-sku-price-bar { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 10px 12px; border-bottom: 1px solid var(--k07-border); }
.k07-sku-price-value { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; color: var(--k07-text); animation: k07-price-tick 180ms var(--k07-ease); }
@keyframes k07-price-tick { 0% { opacity: 0.45; transform: translateY(3px); } 100% { opacity: 1; transform: translateY(0); } }
.k07-sku-price-meta { text-align: right; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; color: var(--k07-muted); }
.k07-sku-code { display: block; color: var(--k07-accent); font-weight: 700; }
.k07-sku-specs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-bottom: 1px solid var(--k07-border); }
.k07-sku-spec { padding: 6px 12px; border-right: 1px solid var(--k07-border); border-bottom: 1px solid var(--k07-border); display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 11px; }
.k07-sku-spec:nth-child(2n) { border-right: 0; }
.k07-sku-spec:nth-last-child(-n + 2) { border-bottom: 0; }
.k07-sku-spec-k { color: var(--k07-muted); flex-shrink: 0; }
.k07-sku-spec-v { color: var(--k07-text); font-weight: 600; text-align: right; }
.k07-sku-foot { padding: 10px 12px; }
.k07-sku-cta { width: 100%; appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-border-strong); color: #ffffff; padding: 10px 14px; font-family: var(--k07-font-sans); font-size: 13px; font-weight: 700; letter-spacing: 0.03em; cursor: pointer; display: flex; align-items: center; justify-content: space-between; transition: background-color 180ms var(--k07-ease), border-color 180ms var(--k07-ease); }
.k07-sku-cta:hover, .k07-sku-cta.k07-is-ordered { background: var(--k07-accent); border-color: var(--k07-accent); }
.k07-sku-cta-tag { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; }
@media (max-width: 420px) {
  .k07-sku-specs { grid-template-columns: 1fr; }
  .k07-sku-spec { border-right: 0; border-bottom: 1px solid var(--k07-border); }
  .k07-sku-spec:last-child { border-bottom: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .k07-sku-stage, .k07-sku-stage *, .k07-sku-stage *::before, .k07-sku-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function PricingSkuCard({
  className = '',
  tiers = DEFAULT_TIERS,
  finishes = DEFAULT_FINISHES,
  defaultTierId = 'collector',
  defaultFinishId = 'linen',
  onOrder,
}: PricingSkuCardProps): React.ReactElement {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeFinishes = finishes.length > 0 ? finishes : DEFAULT_FINISHES;

  const [tierId, setTierId] = useState<string>(
    safeTiers.some((t) => t.id === defaultTierId) ? defaultTierId : safeTiers[0].id
  );
  const [finishId, setFinishId] = useState<string>(
    safeFinishes.some((f) => f.id === defaultFinishId) ? defaultFinishId : safeFinishes[0].id
  );
  const [ordered, setOrdered] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeTier = safeTiers.find((t) => t.id === tierId) || safeTiers[0];
  const activeFinish = safeFinishes.find((f) => f.id === finishId) || safeFinishes[0];
  const totalPrice = activeTier.price + activeFinish.delta;
  const formattedPrice = `¥${totalPrice.toLocaleString('en-US')}`;
  const skuCode = `${activeTier.code} / ${activeFinish.code}`;

  const clearOrderState = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setOrdered(false);
  };

  const handleOrder = () => {
    clearOrderState();
    setOrdered(true);
    onOrder?.({ tierId: activeTier.id, finishId: activeFinish.id, totalPrice, skuCode });
    timerRef.current = window.setTimeout(() => {
      setOrdered(false);
      timerRef.current = null;
    }, 2600);
  };

  return (
    <div className={['k07-root', 'k07-sku-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k07-sku-sheet" aria-label="苏黎世建筑年展典藏版 SKU 选配">
        <header className="k07-sku-top">
          <div>
            <span className="k07-sku-kicker">MONOGRAPH EDITION · ZH-2026</span>
            <h3 className="k07-sku-title">苏黎世建筑年展典藏版</h3>
          </div>
          <span className={activeTier.recommended ? 'k07-sku-stamp' : 'k07-sku-stamp k07-is-framed'}>
            {activeTier.recommended ? '推荐 · 典藏首选' : `${activeTier.code} · 档案规格`}
          </span>
        </header>

        <div className="k07-sku-tiers" role="radiogroup" aria-label="选择年展版本">
          {safeTiers.map((tier) => {
            const isActive = tier.id === activeTier.id;
            return (
              <button
                key={tier.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={isActive ? 'k07-sku-tier k07-is-active' : 'k07-sku-tier'}
                onClick={() => {
                  setTierId(tier.id);
                  clearOrderState();
                }}
              >
                <div className="k07-sku-tier-head">
                  <span className="k07-sku-tier-code">{tier.code}</span>
                  {tier.recommended ? <span className="k07-sku-rec-pill">推荐</span> : null}
                </div>
                <span className="k07-sku-tier-name">{tier.name}</span>
                <span className="k07-sku-tier-base">¥{tier.price.toLocaleString('en-US')}</span>
              </button>
            );
          })}
        </div>

        <div className="k07-sku-finish-row" role="radiogroup" aria-label="选择装帧材质">
          <span className="k07-sku-finish-label">装帧材质</span>
          <div className="k07-sku-swatches">
            {safeFinishes.map((fin) => {
              const isActive = fin.id === activeFinish.id;
              return (
                <button
                  key={fin.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={isActive ? 'k07-sku-swatch k07-is-active' : 'k07-sku-swatch'}
                  onClick={() => {
                    setFinishId(fin.id);
                    clearOrderState();
                  }}
                >
                  <span className="k07-sku-swatch-chip" style={{ background: fin.swatch }} aria-hidden="true" />
                  <span>{fin.name}</span>
                  <span className="k07-sku-swatch-delta">+¥{fin.delta}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="k07-sku-price-bar" aria-live="polite">
          <span key={`${activeTier.id}-${activeFinish.id}`} className="k07-sku-price-value">
            {formattedPrice}
          </span>
          <div className="k07-sku-price-meta">
            <span className="k07-sku-code">{skuCode}</span>
            <span>CNY · 含税直邮</span>
          </div>
        </div>

        <div className="k07-sku-specs">
          <div className="k07-sku-spec">
            <span className="k07-sku-spec-k">页数与附册</span>
            <span className="k07-sku-spec-v">{activeTier.pages}</span>
          </div>
          <div className="k07-sku-spec">
            <span className="k07-sku-spec-k">装帧工艺</span>
            <span className="k07-sku-spec-v">{activeTier.craft}</span>
          </div>
          <div className="k07-sku-spec">
            <span className="k07-sku-spec-k">纸材规格</span>
            <span className="k07-sku-spec-v">{activeTier.material}</span>
          </div>
          <div className="k07-sku-spec">
            <span className="k07-sku-spec-k">典藏编码</span>
            <span className="k07-sku-spec-v">{activeTier.serial}</span>
          </div>
        </div>

        <div className="k07-sku-foot">
          <button
            type="button"
            className={ordered ? 'k07-sku-cta k07-is-ordered' : 'k07-sku-cta'}
            onClick={handleOrder}
          >
            <span>{ordered ? '已登记档案订单 · 单号 ZH-0742 ✓' : `立即预订 · ${formattedPrice}`}</span>
            <span className="k07-sku-cta-tag">{ordered ? 'STAMPED' : 'ORDER →'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default PricingSkuCard;
