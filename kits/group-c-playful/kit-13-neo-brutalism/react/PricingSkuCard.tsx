import { useEffect, useRef, useState } from 'react';

export interface PricingSkuSelection {
  editionId: string;
  colorId: string;
  price: number;
  sku: string;
}

export interface PricingSkuCardProps {
  defaultEditionId?: 'zine' | 'toy' | 'vault';
  defaultColorId?: 'volt' | 'pink' | 'blue';
  onCheckout?: (selection: PricingSkuSelection) => void;
  className?: string;
}

interface EditionDef {
  id: 'zine' | 'toy' | 'vault';
  name: string;
  code: string;
  basePrice: number;
  stock: string;
  recommended?: boolean;
  specs: string[];
}

interface ColorDef {
  id: 'volt' | 'pink' | 'blue';
  name: string;
  shortLabel: string;
  code: string;
  delta: number;
  hex: string;
}

const EDITIONS: EditionDef[] = [
  {
    id: 'zine',
    name: '标准画册',
    code: 'ZINE',
    basePrice: 189,
    stock: '剩 64 套',
    specs: ['A4 双色孔版画册 64P', '模切防水贴纸 6 张', '独立手写编号卡'],
  },
  {
    id: 'toy',
    name: '潮玩联名',
    code: 'TOY',
    basePrice: 399,
    stock: '剩 12 套',
    recommended: true,
    specs: ['限量搪胶潮玩 14cm', '4色丝网画册 + 贴纸包', '硬壳礼盒顺丰包邮'],
  },
  {
    id: 'vault',
    name: '典藏全箱',
    code: 'VLT',
    basePrice: 699,
    stock: '剩 3 套',
    specs: ['全 3 色搪胶手办整套', '签名丝网原版 A2 海报', '加厚帆布袋 + 001–199 钢印'],
  },
];

const COLORS: ColorDef[] = [
  { id: 'volt', name: '电光黄 加0元', shortLabel: '电光黄', code: 'YLW', delta: 0, hex: '#ffde00' },
  { id: 'pink', name: '热粉荧光 加20元', shortLabel: '热粉 +¥20', code: 'PNK', delta: 20, hex: '#ff2e93' },
  { id: 'blue', name: '钴蓝金属 加30元', shortLabel: '钴蓝 +¥30', code: 'BLU', delta: 30, hex: '#2563eb' },
];

const STYLES = `
.k13-sku-root,
.k13-sku-root *,
.k13-sku-root *::before,
.k13-sku-root *::after {
  box-sizing: border-box;
}
.k13-sku-stage {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
}
[data-canvas-theme="dark"] .k13-sku-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-sku-card {
  position: relative;
  background: var(--k13-surface, #ffffff);
  border: 3px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: 6px 6px 0 var(--k13-border, #111111);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.k13-sku-rec-sticker {
  position: absolute;
  top: -13px;
  right: 12px;
  padding: 3px 10px;
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-size: 11.5px;
  font-weight: 900;
  transform: rotate(-3deg);
  transition: opacity 150ms ease, transform 180ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
.k13-sku-rec-sticker[data-k13-visible="false"] {
  opacity: 0;
  transform: rotate(-3deg) scale(0.82);
  pointer-events: none;
}
.k13-sku-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k13-sku-code {
  padding: 2px 7px;
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  border-radius: 3px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
}
.k13-sku-stock {
  padding: 2px 7px;
  background: var(--k13-accent-mint, #00e599);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 3px;
  font-size: 11px;
  font-weight: 900;
}
.k13-sku-editions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k13-sku-ed-btn {
  position: relative;
  padding: 8px 6px;
  background: var(--k13-bg, #fffbeb);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-family: inherit;
  text-align: center;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 140ms ease;
}
.k13-sku-ed-btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--k13-border, #111111); }
.k13-sku-ed-btn[aria-checked="true"] {
  background: var(--k13-accent, #ffde00);
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
}
.k13-sku-ed-name { font-size: 12.5px; font-weight: 900; }
.k13-sku-ed-price { font-family: var(--k13-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 800; }
.k13-sku-ed-hot {
  padding: 0 4px;
  background: var(--k13-accent-alt, #ff2e93);
  color: var(--k13-text, #111111);
  border: 1.5px solid var(--k13-border, #111111);
  border-radius: 2px;
  font-size: 9.5px;
  font-weight: 900;
}
.k13-sku-mid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 9px 11px;
  background: var(--k13-bg, #fffbeb);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 5px;
}
.k13-sku-price-wrap { display: flex; align-items: baseline; gap: 4px; }
.k13-sku-rmb { font-size: 18px; font-weight: 900; }
.k13-sku-num {
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 32px;
  font-weight: 900;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  display: inline-block;
  transition: transform 140ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
.k13-sku-num[data-k13-pop="true"] { transform: scale(1.08); }
.k13-sku-colors { display: flex; align-items: center; gap: 6px; }
.k13-sku-color-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms ease;
}
.k13-sku-color-btn[aria-checked="true"] {
  background: var(--k13-border, #111111);
  color: var(--k13-surface, #ffffff);
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0 var(--k13-accent, #ffde00);
}
.k13-sku-swatch {
  width: 11px;
  height: 11px;
  border: 1.5px solid var(--k13-border, #111111);
  border-radius: 2px;
  flex-shrink: 0;
}
.k13-sku-color-btn[aria-checked="true"] .k13-sku-swatch { border-color: var(--k13-surface, #ffffff); }
.k13-sku-specs { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
.k13-sku-spec-item { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; }
.k13-sku-check {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-accent-mint, #00e599);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 2px;
  font-size: 10px;
  font-weight: 900;
}
.k13-sku-cta {
  width: 100%;
  padding: 11px 14px;
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  border: 3px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 14px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 140ms ease;
}
.k13-sku-cta:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 var(--k13-border, #111111); }
.k13-sku-cta:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--k13-border, #111111); }
.k13-sku-cta[data-k13-added="true"] { background: var(--k13-accent-mint, #00e599); }
.k13-sku-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-sku-root *,
  .k13-sku-root *::before,
  .k13-sku-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function PricingSkuCard({
  defaultEditionId = 'toy',
  defaultColorId = 'volt',
  onCheckout,
  className = '',
}: PricingSkuCardProps) {
  const [editionId, setEditionId] = useState<'zine' | 'toy' | 'vault'>(defaultEditionId);
  const [colorId, setColorId] = useState<'volt' | 'pink' | 'blue'>(defaultColorId);
  const [popping, setPopping] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const popTimerRef = useRef<number | null>(null);
  const ctaTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      if (ctaTimerRef.current !== null) window.clearTimeout(ctaTimerRef.current);
    };
  }, []);

  const edition = EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[1];
  const color = COLORS.find((c) => c.id === colorId) ?? COLORS[0];
  const totalPrice = edition.basePrice + color.delta;
  const sku = `NP09-${edition.code}-${color.code}`;

  const triggerPop = () => {
    if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
    if (ctaTimerRef.current !== null) window.clearTimeout(ctaTimerRef.current);
    setAdded(false);
    setPopping(true);
    popTimerRef.current = window.setTimeout(() => setPopping(false), 150);
  };

  const handleCheckout = () => {
    if (ctaTimerRef.current !== null) window.clearTimeout(ctaTimerRef.current);
    setAdded(true);
    onCheckout?.({ editionId: edition.id, colorId: color.id, price: totalPrice, sku });
    ctaTimerRef.current = window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className={`k13-root k13-sku-root k13-stage k13-sku-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <section className="k13-sku-card" aria-label="限定联名 SKU 选配卡">
        <span className="k13-sku-rec-sticker" data-k13-visible={edition.recommended ? 'true' : 'false'}>
          ★ 店长推荐
        </span>

        <div className="k13-sku-top">
          <span className="k13-sku-code">SKU: {sku}</span>
          <span className="k13-sku-stock">{edition.stock}</span>
        </div>

        <div className="k13-sku-editions" role="radiogroup" aria-label="选择联名版本">
          {EDITIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="k13-sku-ed-btn"
              role="radio"
              aria-checked={item.id === edition.id}
              onClick={() => {
                setEditionId(item.id);
                triggerPop();
              }}
            >
              <span className="k13-sku-ed-name">{item.name}</span>
              <span className="k13-sku-ed-price">¥{item.basePrice}</span>
              {item.recommended ? <span className="k13-sku-ed-hot">推荐</span> : null}
            </button>
          ))}
        </div>

        <div className="k13-sku-mid">
          <div className="k13-sku-price-wrap" aria-live="polite">
            <span className="k13-sku-rmb">¥</span>
            <span className="k13-sku-num" data-k13-pop={popping ? 'true' : 'false'}>
              {totalPrice}
            </span>
          </div>

          <div className="k13-sku-colors" role="radiogroup" aria-label="选择荧光配色工艺">
            {COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="k13-sku-color-btn"
                role="radio"
                aria-checked={c.id === color.id}
                aria-label={c.name}
                onClick={() => {
                  setColorId(c.id);
                  triggerPop();
                }}
              >
                <span className="k13-sku-swatch" style={{ background: c.hex }} />
                <span>{c.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="k13-sku-specs">
          {edition.specs.map((spec) => (
            <li key={spec} className="k13-sku-spec-item">
              <span className="k13-sku-check" aria-hidden="true">
                ✓
              </span>
              <span>{spec}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="k13-sku-cta"
          data-k13-added={added ? 'true' : 'false'}
          onClick={handleCheckout}
        >
          {added ? '✓ 已加入购物袋 · 保留 15 分钟' : `立即加入购物袋 · ¥${totalPrice}`}
        </button>
      </section>
    </div>
  );
}

export default PricingSkuCard;
