import React, { useEffect, useRef, useState } from 'react';

export interface PricingSkuOption {
  id: string;
  name: string;
  edition: string;
  price: number;
  originalPrice: number;
  swatchFrom: string;
  swatchTo: string;
  recommended?: boolean;
  specs: string[];
}

export interface PricingSkuCardProps {
  className?: string;
  productName?: string;
  subtitle?: string;
  skus?: PricingSkuOption[];
  defaultSkuId?: string;
  addonLabel?: string;
  addonPrice?: number;
  onAddToBag?: (sku: PricingSkuOption, withAddon: boolean, totalPrice: number) => void;
}

const DEFAULT_SKUS: PricingSkuOption[] = [
  {
    id: 'glacier',
    name: '冰川银',
    edition: '标准版',
    price: 2499,
    originalPrice: 2799,
    swatchFrom: '#e2ecff',
    swatchTo: '#93c5fd',
    specs: ['蓝宝石光学腔体', '36 小时液态续航', '自适应通透模式'],
  },
  {
    id: 'sapphire',
    name: '深海蓝',
    edition: 'Pro推荐',
    price: 2999,
    originalPrice: 3399,
    swatchFrom: '#38bdf8',
    swatchTo: '#0071e3',
    recommended: true,
    specs: ['双腔光学振膜', '42 小时续航', '空间头部追踪'],
  },
  {
    id: 'prism',
    name: '虹彩钛',
    edition: '工作室',
    price: 3899,
    originalPrice: 4299,
    swatchFrom: '#c4b5fd',
    swatchTo: '#f9a8d4',
    specs: ['钛晶虹彩增透镀膜', '32-bit 原生 DAC', '2 年原厂玻璃换新'],
  },
];

const STYLES = `
.k14-sku-stage,
.k14-sku-stage *,
.k14-sku-stage *::before,
.k14-sku-stage *::after {
  box-sizing: border-box;
}
.k14-sku-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 18px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
}
.k14-sku-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-sku-orb { position: absolute; border-radius: 999px; }
.k14-sku-orb-1 {
  width: 240px; height: 240px; top: -60px; right: -40px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.52) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-sku-orb-2 {
  width: 220px; height: 220px; bottom: -70px; left: -30px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.5) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-sku-card {
  position: relative;
  z-index: 2;
  max-width: 460px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 24px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(244, 249, 255, 0.6)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.86);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 14px 34px -10px rgba(15, 42, 86, 0.14));
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k14-sku-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.k14-sku-title { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.025em; }
.k14-sku-sub { margin: 2px 0 0; font-size: 12px; color: var(--k14-text-secondary, #515158); }
.k14-sku-rec {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(0, 113, 227, 0.14), rgba(196, 181, 253, 0.32), rgba(249, 168, 212, 0.24));
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 12px -4px rgba(0, 113, 227, 0.24);
  font-size: 11px;
  font-weight: 700;
  color: var(--k14-accent-deep, #0058b0);
  transition: opacity 240ms ease, transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-sku-rec[data-k14-active="false"] { opacity: 0.45; transform: scale(0.95); }
.k14-sku-price-row { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }
.k14-sku-price-main { display: inline-flex; align-items: baseline; gap: 2px; }
.k14-sku-currency { font-size: 17px; font-weight: 700; }
.k14-sku-amount { font-size: 30px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; font-variant-numeric: tabular-nums; }
.k14-sku-orig { font-size: 12.5px; color: var(--k14-text-muted, #6e6e73); text-decoration: line-through; font-variant-numeric: tabular-nums; }
.k14-sku-save {
  padding: 2px 8px; border-radius: 999px;
  background: rgba(0, 113, 227, 0.1);
  color: var(--k14-accent-deep, #0058b0);
  font-size: 11px; font-weight: 600;
}
.k14-sku-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.k14-sku-opt {
  padding: 9px 7px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.56);
  color: var(--k14-text, #1d1d1f);
  font-family: inherit;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9);
  transition: background-color 240ms ease, border-color 240ms ease,
    transform 260ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 260ms ease;
}
.k14-sku-opt:hover { background: rgba(255, 255, 255, 0.82); transform: translateY(-1px); }
.k14-sku-opt[aria-checked="true"] {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(0, 113, 227, 0.55);
  box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, 1), 0 0 0 2px rgba(0, 113, 227, 0.16), 0 8px 18px -6px rgba(0, 113, 227, 0.24);
}
.k14-sku-pearl {
  width: 18px; height: 18px; border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 2px 3px rgba(255, 255, 255, 0.7), 0 3px 8px -2px rgba(15, 42, 86, 0.24);
}
.k14-sku-opt-name { font-size: 12px; font-weight: 700; }
.k14-sku-opt-meta { font-size: 10.5px; color: var(--k14-text-secondary, #515158); font-variant-numeric: tabular-nums; }
.k14-sku-addon {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 9px 12px; border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  background: rgba(255, 255, 255, 0.54);
  color: var(--k14-text, #1d1d1f);
  font-family: inherit; font-size: 12px; font-weight: 600;
  cursor: pointer;
  transition: background-color 220ms ease, border-color 220ms ease;
}
.k14-sku-addon[aria-checked="true"] { background: rgba(236, 245, 255, 0.82); border-color: rgba(0, 113, 227, 0.36); }
.k14-sku-switch {
  position: relative; width: 38px; height: 22px; flex-shrink: 0; border-radius: 999px;
  background: rgba(15, 42, 86, 0.16); border: 1px solid rgba(255, 255, 255, 0.75);
  transition: background-color 260ms ease;
}
.k14-sku-knob {
  position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 999px;
  background: #ffffff; box-shadow: 0 2px 5px rgba(15, 42, 86, 0.22);
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-sku-addon[aria-checked="true"] .k14-sku-switch { background: var(--k14-accent, #0071e3); }
.k14-sku-addon[aria-checked="true"] .k14-sku-knob { transform: translateX(16px); }
.k14-sku-specs { display: flex; flex-wrap: wrap; gap: 6px; }
.k14-sku-spec-pill {
  padding: 4px 9px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.66); border: 1px solid rgba(255, 255, 255, 0.88);
  font-size: 11px; color: var(--k14-text-secondary, #515158);
}
.k14-sku-cta {
  width: 100%; padding: 11px 16px; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: linear-gradient(180deg, #0a74df 0%, #005ec4 100%);
  color: #ffffff; font-family: inherit; font-size: 13.5px; font-weight: 600;
  box-shadow: var(--k14-shadow-accent, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.48), 0 10px 24px -6px rgba(0, 113, 227, 0.42));
  cursor: pointer;
  transition: transform 260ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), filter 200ms ease;
}
.k14-sku-cta:hover { filter: brightness(1.04); transform: translateY(-1px); }
.k14-sku-cta[data-k14-added="true"] {
  background: linear-gradient(180deg, #047857 0%, #065f46 100%);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 0.45), 0 10px 24px -6px rgba(4, 120, 87, 0.38);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-sku-card { background: rgba(255, 255, 255, 0.92); }
}
.k14-sku-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-sku-stage *,
  .k14-sku-stage *::before,
  .k14-sku-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

function fmtRmb(num: number): string {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function PricingSkuCard({
  className = '',
  productName = 'Aura Glass Pod S2',
  subtitle = '空间声学桌面主控台 · 蓝宝石液态机身',
  skus = DEFAULT_SKUS,
  defaultSkuId = 'sapphire',
  addonLabel = '加配 Prism 光学无损底座',
  addonPrice = 400,
  onAddToBag,
}: PricingSkuCardProps) {
  const safeSkus = skus.length > 0 ? skus : DEFAULT_SKUS;
  const [selectedId, setSelectedId] = useState<string>(defaultSkuId);
  const [withAddon, setWithAddon] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const selectedIndex = Math.max(
    0,
    safeSkus.findIndex((item) => item.id === selectedId)
  );
  const sku = safeSkus[selectedIndex] ?? safeSkus[0];
  const total = sku.price + (withAddon ? addonPrice : 0);
  const origTotal = sku.originalPrice + (withAddon ? addonPrice : 0);
  const saved = Math.max(0, origTotal - total);

  const handleRadioKey = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = (idx + 1) % safeSkus.length;
      setSelectedId(safeSkus[nextIdx].id);
      setAdded(false);
      radioRefs.current[nextIdx]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = (idx - 1 + safeSkus.length) % safeSkus.length;
      setSelectedId(safeSkus[prevIdx].id);
      setAdded(false);
      radioRefs.current[prevIdx]?.focus({ preventScroll: true });
    }
  };

  const handleAdd = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setAdded(true);
    onAddToBag?.(sku, withAddon, total);
    timerRef.current = window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className={`k14-stage k14-sku-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-sku-mesh" aria-hidden="true">
        <span className="k14-sku-orb k14-sku-orb-1" />
        <span className="k14-sku-orb k14-sku-orb-2" />
      </div>

      <section className="k14-sku-card" aria-label={`${productName} 旗舰选配`}>
        <div className="k14-sku-head">
          <div>
            <h3 className="k14-sku-title">{productName}</h3>
            <p className="k14-sku-sub">{subtitle}</p>
          </div>
          <span className="k14-sku-rec" data-k14-active={sku.recommended ? 'true' : 'false'}>
            推荐 · Pro
          </span>
        </div>

        <div className="k14-sku-price-row" aria-live="polite">
          <div className="k14-sku-price-main">
            <span className="k14-sku-currency">¥</span>
            <span className="k14-sku-amount">{fmtRmb(total)}</span>
          </div>
          <span className="k14-sku-orig">¥{fmtRmb(origTotal)}</span>
          <span className="k14-sku-save">立省 ¥{fmtRmb(saved)}</span>
        </div>

        <div className="k14-sku-options" role="radiogroup" aria-label="选择光学配色与版本">
          {safeSkus.map((item, idx) => {
            const checked = item.id === sku.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  radioRefs.current[idx] = el;
                }}
                type="button"
                className="k14-sku-opt"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  setSelectedId(item.id);
                  setAdded(false);
                }}
                onKeyDown={(e) => handleRadioKey(e, idx)}
              >
                <span
                  className="k14-sku-pearl"
                  style={{ background: `linear-gradient(135deg,${item.swatchFrom},${item.swatchTo})` }}
                />
                <span className="k14-sku-opt-name">{item.name}</span>
                <span className="k14-sku-opt-meta">
                  {item.edition} ¥{fmtRmb(item.price)}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="k14-sku-addon"
          role="switch"
          aria-checked={withAddon}
          onClick={() => {
            setWithAddon((v) => !v);
            setAdded(false);
          }}
        >
          <span>
            {addonLabel} (+¥{fmtRmb(addonPrice)})
          </span>
          <span className="k14-sku-switch" aria-hidden="true">
            <span className="k14-sku-knob" />
          </span>
        </button>

        <div className="k14-sku-specs">
          {sku.specs.map((spec) => (
            <span key={spec} className="k14-sku-spec-pill">
              ✓ {spec}
            </span>
          ))}
        </div>

        <button
          type="button"
          className="k14-sku-cta"
          data-k14-added={added ? 'true' : 'false'}
          onClick={handleAdd}
        >
          {added ? '✓ 已加入购物袋（点击可再次选购）' : `加入购物袋 · ¥${fmtRmb(total)}`}
        </button>
      </section>
    </div>
  );
}

export default PricingSkuCard;
