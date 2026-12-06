import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CarbonEditionOption {
  id: string;
  name: string;
  price: number;
  mass: number;
  code: string;
  recommended?: boolean;
}

export interface CarbonFinishOption {
  id: string;
  name: string;
  priceDelta: number;
  massDelta: number;
  code: string;
  swatchClass: 'k04-sku-sw-3k' | 'k04-sku-sw-fg' | 'k04-sku-sw-lv';
}

export interface PricingSkuCardProps {
  editions?: CarbonEditionOption[];
  finishes?: CarbonFinishOption[];
  defaultEditionIndex?: number;
  defaultFinishIndex?: number;
  onReserve?: (serial: string, totalPrice: number, totalMass: number) => void;
  className?: string;
}

const DEFAULT_EDITIONS: CarbonEditionOption[] = [
  { id: 'gt', name: 'GT 轻量版', price: 3299, mass: 1260, code: 'GT' },
  { id: 'pro', name: 'PRO 竞赛版', price: 5499, mass: 1180, code: 'PRO', recommended: true },
  { id: 'works', name: 'WORKS 厂队版', price: 8999, mass: 980, code: 'WRK' },
];

const DEFAULT_FINISHES: CarbonFinishOption[] = [
  { id: '3k', name: '3K 哑光碳', priceDelta: 0, massDelta: 0, code: '3K', swatchClass: 'k04-sku-sw-3k' },
  { id: 'forged', name: '锻造碳', priceDelta: 400, massDelta: -60, code: 'FG', swatchClass: 'k04-sku-sw-fg' },
  { id: 'lava', name: '熔岩橙混编', priceDelta: 800, massDelta: -20, code: 'LV', swatchClass: 'k04-sku-sw-lv' },
];

const STYLES = `
.k04-sku-root,
.k04-sku-root *,
.k04-sku-root *::before,
.k04-sku-root *::after { box-sizing: border-box; }
.k04-sku-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.028) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-sku-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k04-sku-kicker { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; letter-spacing: 0.08em; color: var(--k04-muted, #a1a5b0); margin-bottom: 2px; }
.k04-sku-price-row { display: flex; align-items: baseline; gap: 8px; }
.k04-sku-price { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 24px; font-weight: 800; color: var(--k04-text, #f4f4f6); font-variant-numeric: tabular-nums; line-height: 1.1; }
.k04-sku-mass { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k04-accent-alt, #fb923c); font-variant-numeric: tabular-nums; }
.k04-sku-rec {
  padding: 3px 9px;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  white-space: nowrap;
  flex-shrink: 0;
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
}
.k04-sku-lbl { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; letter-spacing: 0.06em; color: var(--k04-muted, #a1a5b0); margin-bottom: 5px; }
.k04-sku-editions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k04-sku-ed {
  position: relative;
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-text, #f4f4f6);
  padding: 7px 6px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.k04-sku-ed:hover { border-color: rgba(249, 115, 22, 0.65); }
.k04-sku-ed[aria-checked="true"] { border-color: var(--k04-accent, #f97316); background: rgba(249, 115, 22, 0.14); }
.k04-sku-ed-tag {
  position: absolute;
  top: -1px;
  right: -1px;
  padding: 1px 4px;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-size: 9px;
  font-weight: 800;
}
.k04-sku-ed-name { font-size: 11px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-sku-ed-price { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; color: var(--k04-muted, #a1a5b0); font-variant-numeric: tabular-nums; }
.k04-sku-ed[aria-checked="true"] .k04-sku-ed-price { color: var(--k04-accent-alt, #fb923c); }
.k04-sku-finishes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k04-sku-fin {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-muted, #a1a5b0);
  padding: 6px;
  cursor: pointer;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  transition: border-color 0.16s ease, color 0.16s ease;
}
.k04-sku-fin[aria-checked="true"] { border-color: var(--k04-accent, #f97316); color: var(--k04-text, #f4f4f6); }
.k04-sku-swatch { display: block; width: 100%; height: 12px; border: 1px solid rgba(255, 255, 255, 0.12); }
.k04-sku-sw-3k {
  background-color: #16171d;
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.14) 0 2px, transparent 2px 5px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.55) 0 2px, transparent 2px 5px);
}
.k04-sku-sw-fg {
  background-color: #191b22;
  background-image:
    linear-gradient(125deg, rgba(255, 255, 255, 0.18) 0 24%, transparent 24% 55%, rgba(255, 255, 255, 0.08) 55% 74%, transparent 74%),
    linear-gradient(35deg, rgba(0, 0, 0, 0.6) 0 30%, transparent 30%);
  background-size: 14px 14px;
}
.k04-sku-sw-lv {
  background-color: #181414;
  background-image:
    repeating-linear-gradient(45deg, rgba(249, 115, 22, 0.55) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.1) 0 2px, transparent 2px 6px);
}
.k04-sku-fin-name { font-size: 10px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-sku-fin-add { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 9px; color: var(--k04-accent-alt, #fb923c); }
.k04-sku-cta {
  width: 100%;
  appearance: none;
  border: 0;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  padding: 9px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  transition: transform 0.12s ease;
}
.k04-sku-cta:active { transform: translateY(1.5px); }
.k04-sku-serial { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; }
.k04-sku-echo { margin-top: 7px; font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; color: var(--k04-accent-alt, #fb923c); min-height: 14px; }
.k04-sku-ed:focus-visible,
.k04-sku-fin:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: 2px; }
.k04-sku-cta:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
@media (prefers-reduced-motion: reduce) {
  .k04-sku-root, .k04-sku-root *, .k04-sku-root *::before, .k04-sku-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

function fmtNum(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function clampIdx(v: number, len: number, fallback: number): number {
  if (len <= 0) return 0;
  const safeFallback = Math.max(0, Math.min(len - 1, fallback));
  return Number.isFinite(v) ? Math.max(0, Math.min(len - 1, Math.trunc(v))) : safeFallback;
}

export function PricingSkuCard({
  editions = DEFAULT_EDITIONS,
  finishes = DEFAULT_FINISHES,
  defaultEditionIndex = 1,
  defaultFinishIndex = 0,
  onReserve,
  className = '',
}: PricingSkuCardProps) {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeFinishes = finishes.length > 0 ? finishes : DEFAULT_FINISHES;
  const [edIdx, setEdIdx] = useState<number>(() => clampIdx(defaultEditionIndex, safeEditions.length, 1));
  const [finIdx, setFinIdx] = useState<number>(() => clampIdx(defaultFinishIndex, safeFinishes.length, 0));
  const [echo, setEcho] = useState<string>('');
  const edRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const finRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeEdIdx = clampIdx(edIdx, safeEditions.length, 1);
  const safeFinIdx = clampIdx(finIdx, safeFinishes.length, 0);
  const ed = safeEditions[safeEdIdx] ?? safeEditions[0]!;
  const fin = safeFinishes[safeFinIdx] ?? safeFinishes[0]!;
  const total =
    (Number.isFinite(ed.price) ? ed.price : 0) +
    (Number.isFinite(fin.priceDelta) ? fin.priceDelta : 0);
  const mass =
    (Number.isFinite(ed.mass) ? ed.mass : 0) +
    (Number.isFinite(fin.massDelta) ? fin.massDelta : 0);
  const serial = `APX-${ed.code}-${fin.code}`;
  const priceStr = `¥${fmtNum(total)}`;

  const handleEdKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % safeEditions.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + safeEditions.length) % safeEditions.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeEditions.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setEdIdx(next);
      setEcho('');
      edRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleFinKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % safeFinishes.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + safeFinishes.length) % safeFinishes.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeFinishes.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setFinIdx(next);
      setEcho('');
      finRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k04-sku-root ${className}`.trim()} aria-label="碳纤硬件 SKU 选配卡">
        <div className="k04-sku-top">
          <div>
            <div className="k04-sku-kicker">APEX-C4 · 碳纤套件选配</div>
            <div className="k04-sku-price-row">
              <span className="k04-sku-price">{priceStr}</span>
              <span className="k04-sku-mass">{fmtNum(mass)} g</span>
            </div>
          </div>
          <span className="k04-sku-rec">推荐 · 赛道优选</span>
        </div>

        <div className="k04-sku-lbl">套件版本 EDITION</div>
        <div className="k04-sku-editions" role="radiogroup" aria-label="套件版本">
          {safeEditions.map((item, idx) => {
            const checked = idx === safeEdIdx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  edRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                className="k04-sku-ed"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  setEdIdx(idx);
                  setEcho('');
                }}
                onKeyDown={(e) => handleEdKeyDown(idx, e)}
              >
                {item.recommended ? <span className="k04-sku-ed-tag">推荐</span> : null}
                <span className="k04-sku-ed-name">{item.name}</span>
                <span className="k04-sku-ed-price">¥{fmtNum(item.price)}</span>
              </button>
            );
          })}
        </div>

        <div className="k04-sku-lbl">碳纤纹路 FINISH</div>
        <div className="k04-sku-finishes" role="radiogroup" aria-label="碳纤纹路">
          {safeFinishes.map((item, idx) => {
            const checked = idx === safeFinIdx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  finRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                className="k04-sku-fin"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  setFinIdx(idx);
                  setEcho('');
                }}
                onKeyDown={(e) => handleFinKeyDown(idx, e)}
              >
                <span className={`k04-sku-swatch ${item.swatchClass}`} aria-hidden="true" />
                <span className="k04-sku-fin-name">{item.name}</span>
                <span className="k04-sku-fin-add">+¥{fmtNum(item.priceDelta)}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="k04-sku-cta"
          onClick={() => {
            setEcho(`✓ 配额已锁 · 序列号 ${serial}（${priceStr}）`);
            onReserve?.(serial, total, mass);
          }}
        >
          <span>锁定碳纤配额 · {priceStr}</span>
          <span className="k04-sku-serial">{serial}</span>
        </button>
        <div className="k04-sku-echo" aria-live="polite">
          {echo}
        </div>
      </section>
    </>
  );
}

export default PricingSkuCard;
