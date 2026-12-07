import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface HoloEditionSku {
  code: string;
  name: string;
  price: number;
  fov: string;
  badge: string;
  recommended?: boolean;
}

export interface HoloCoatingOption {
  code: string;
  name: string;
  shortLabel: string;
  delta: number;
  gemClass: 'a' | 'b' | 'c';
}

export interface PricingSkuCardProps {
  productName?: string;
  editions?: readonly HoloEditionSku[];
  coatings?: readonly HoloCoatingOption[];
  defaultEditionIndex?: number;
  defaultCoatingIndex?: number;
  className?: string;
  onOrderCommit?: (sku: string, totalRmb: number) => void;
}

const DEFAULT_EDITIONS: readonly HoloEditionSku[] = [
  { code: 'LITE', name: '开发版 LITE', price: 4299, fov: 'FOV 54° · 单目衍射波导', badge: '入门科研' },
  { code: 'PRO', name: '旗舰波导 PRO', price: 7899, fov: 'FOV 72° · 532nm 零鬼影', badge: '推荐 · 实验室旗舰', recommended: true },
  { code: 'LAB', name: '双目科研 LAB', price: 12699, fov: 'FOV 90° · 双目亚微米校准', badge: '双目光学台' }
];

const DEFAULT_COATINGS: readonly HoloCoatingOption[] = [
  { code: 'AR1', name: '极光紫镀膜', shortLabel: '极光紫 +¥0', delta: 0, gemClass: 'a' },
  { code: 'ACH', name: '全光谱消色差', shortLabel: '消色差 +¥600', delta: 600, gemClass: 'b' },
  { code: 'NANO', name: '纳米衍射定制', shortLabel: '纳米定制 +¥1,400', delta: 1400, gemClass: 'c' }
];

const FALLBACK_EDITION: HoloEditionSku = {
  code: 'PRO',
  name: '旗舰波导 PRO',
  price: 7899,
  fov: 'FOV 72° · 532nm 零鬼影',
  badge: '推荐 · 实验室旗舰',
  recommended: true
};

const FALLBACK_COATING: HoloCoatingOption = {
  code: 'AR1',
  name: '极光紫镀膜',
  shortLabel: '极光紫 +¥0',
  delta: 0,
  gemClass: 'a'
};

function formatRmb(amount: number): string {
  return `¥${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

const STYLES = `
.k05-wav-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 1.5px;
  border-radius: 20px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(135deg, rgba(192, 132, 252, 0.7), rgba(56, 242, 230, 0.45), rgba(246, 207, 87, 0.45), rgba(242, 107, 184, 0.65));
  color: var(--k05-text, #f3eeff);
  box-shadow: 0 22px 46px -18px rgba(5, 3, 18, 0.92);
  overflow: hidden;
  overflow: clip;
}
.k05-wav-root, .k05-wav-root *, .k05-wav-root *::before, .k05-wav-root *::after { box-sizing: border-box; }
.k05-wav-card {
  border-radius: 18.5px;
  padding: 16px;
  background-color: var(--k05-surface, #15112a);
  background-image:
    radial-gradient(circle at 92% 8%, rgba(56, 242, 230, 0.14), transparent 44%),
    linear-gradient(180deg, #1b1536 0%, var(--k05-bg, #0b0918) 100%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.22);
}
.k05-wav-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.k05-wav-name { margin: 0; font-size: 14.5px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-wav-sku { margin-top: 3px; font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 10.5px; color: var(--k05-muted, #b4a9d6); }
.k05-wav-rec {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #0b0918;
  background: linear-gradient(115deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6) 55%, var(--k05-prism-gold, #f6cf57));
  white-space: nowrap;
  flex-shrink: 0;
}
.k05-wav-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k05-border, #2c2452);
}
.k05-wav-price {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--k05-text, #f3eeff);
}
.k05-wav-fov { font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 11px; color: var(--k05-accent-alt, #38f2e6); white-space: nowrap; }
.k05-wav-label { font-size: 11px; font-weight: 600; color: var(--k05-muted, #b4a9d6); margin-bottom: 6px; }
.k05-wav-editions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 12px; }
.k05-wav-ed {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  border-radius: 11px;
  padding: 8px 6px;
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-muted, #b4a9d6);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  min-width: 0;
}
.k05-wav-ed:hover { border-color: rgba(192, 132, 252, 0.52); color: var(--k05-text, #f3eeff); }
.k05-wav-ed[aria-checked="true"] {
  border-color: var(--k05-accent, #c084fc);
  background: linear-gradient(145deg, rgba(192, 132, 252, 0.22), rgba(56, 242, 230, 0.12));
  color: var(--k05-text, #f3eeff);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.25);
}
.k05-wav-ed-title { display: block; font-size: 11.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k05-wav-ed-sub { display: block; margin-top: 2px; font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 10.5px; color: var(--k05-muted, #b4a9d6); }
.k05-wav-ed[aria-checked="true"] .k05-wav-ed-sub { color: var(--k05-accent-alt, #38f2e6); }
.k05-wav-coatings { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 12px; }
.k05-wav-coat {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--k05-border, #2c2452);
  border-radius: 999px;
  padding: 6px 8px;
  background: var(--k05-bg, #0b0918);
  color: var(--k05-muted, #b4a9d6);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  min-width: 0;
}
.k05-wav-coat[aria-checked="true"] { border-color: var(--k05-accent-alt, #38f2e6); color: var(--k05-text, #f3eeff); background: var(--k05-surface-2, #1d173a); }
.k05-wav-gem { width: 11px; height: 11px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(243, 238, 255, 0.35); }
.k05-wav-gem-a { background: conic-gradient(from 40deg, #c084fc, #38f2e6, #c084fc); }
.k05-wav-gem-b { background: conic-gradient(from 90deg, #38f2e6, #f6cf57, #f26bb8, #38f2e6); }
.k05-wav-gem-c { background: conic-gradient(from 180deg, #f26bb8, #c084fc, #f6cf57, #f26bb8); }
.k05-wav-coat-txt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k05-wav-footer { display: flex; align-items: center; gap: 10px; }
.k05-wav-cta {
  appearance: none;
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  border-radius: 12px;
  padding: 10px 14px;
  background: linear-gradient(115deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6));
  color: #0b0918;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-wav-cta:hover { filter: brightness(1.08); }
.k05-wav-note {
  margin-top: 8px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k05-muted, #b4a9d6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-wav-ed:focus-visible, .k05-wav-coat:focus-visible, .k05-wav-cta:focus-visible {
  outline: 2px solid var(--k05-accent-alt, #38f2e6);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k05-wav-root, .k05-wav-root *, .k05-wav-root *::before, .k05-wav-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function PricingSkuCard({
  productName = 'LYRA-H5 空间全息衍射投影仪',
  editions = DEFAULT_EDITIONS,
  coatings = DEFAULT_COATINGS,
  defaultEditionIndex = 1,
  defaultCoatingIndex = 0,
  className = '',
  onOrderCommit
}: PricingSkuCardProps) {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeCoatings = coatings.length > 0 ? coatings : DEFAULT_COATINGS;

  const [edIdx, setEdIdx] = useState<number>(() => Math.max(0, Math.min(defaultEditionIndex, safeEditions.length - 1)));
  const [coatIdx, setCoatIdx] = useState<number>(() => Math.max(0, Math.min(defaultCoatingIndex, safeCoatings.length - 1)));
  const [note, setNote] = useState<string>('含出厂干涉仪波前报告与 36 个月无尘室光路保修');

  const edRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const coatRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeEdIdx = Math.max(0, Math.min(edIdx, safeEditions.length - 1));
  const safeCoatIdx = Math.max(0, Math.min(coatIdx, safeCoatings.length - 1));
  const currentEd = safeEditions[safeEdIdx] ?? FALLBACK_EDITION;
  const currentCoat = safeCoatings[safeCoatIdx] ?? FALLBACK_COATING;

  const total = currentEd.price + currentCoat.delta;
  const priceText = formatRmb(total);
  const skuCode = `LYR-H5-${currentEd.code}-${currentCoat.code}`;

  const handleRadioKey = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
    len: number,
    setIndex: (next: number) => void,
    refs: Array<HTMLButtonElement | null>
  ) => {
    let next = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      next = (idx + 1) % len;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      next = (idx + len - 1) % len;
    } else if (e.key === 'Home') {
      e.preventDefault();
      next = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      next = len - 1;
    } else {
      return;
    }
    setIndex(next);
    refs[next]?.focus({ preventScroll: true });
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-wav-root${className ? ` ${className}` : ''}`} aria-label="全息光学模组 SKU 选配卡">
        <div className="k05-wav-card">
          <div className="k05-wav-header">
            <div>
              <h3 className="k05-wav-name">{productName}</h3>
              <div className="k05-wav-sku">SKU: {skuCode}</div>
            </div>
            <span className="k05-wav-rec">{currentEd.badge}</span>
          </div>

          <div className="k05-wav-price-row">
            <div className="k05-wav-price">{priceText}</div>
            <div className="k05-wav-fov">{currentEd.fov}</div>
          </div>

          <div className="k05-wav-label">波导版本</div>
          <div className="k05-wav-editions" role="radiogroup" aria-label="波导版本">
            {safeEditions.map((ed, idx) => (
              <button
                key={ed.code}
                type="button"
                ref={(el) => {
                  edRefs.current[idx] = el;
                }}
                className="k05-wav-ed"
                role="radio"
                aria-checked={idx === safeEdIdx}
                tabIndex={idx === safeEdIdx ? 0 : -1}
                onClick={() => setEdIdx(idx)}
                onKeyDown={(e) => handleRadioKey(e, idx, safeEditions.length, setEdIdx, edRefs.current)}
              >
                <span className="k05-wav-ed-title">{ed.name}</span>
                <span className="k05-wav-ed-sub">
                  {formatRmb(ed.price)}
                  {ed.recommended ? ' · 推荐' : ''}
                </span>
              </button>
            ))}
          </div>

          <div className="k05-wav-label">光学镀膜方案</div>
          <div className="k05-wav-coatings" role="radiogroup" aria-label="光学镀膜方案">
            {safeCoatings.map((ct, idx) => (
              <button
                key={ct.code}
                type="button"
                ref={(el) => {
                  coatRefs.current[idx] = el;
                }}
                className="k05-wav-coat"
                role="radio"
                aria-checked={idx === safeCoatIdx}
                tabIndex={idx === safeCoatIdx ? 0 : -1}
                onClick={() => setCoatIdx(idx)}
                onKeyDown={(e) => handleRadioKey(e, idx, safeCoatings.length, setCoatIdx, coatRefs.current)}
              >
                <span className={`k05-wav-gem k05-wav-gem-${ct.gemClass}`} aria-hidden="true" />
                <span className="k05-wav-coat-txt">{ct.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="k05-wav-footer">
            <button
              type="button"
              className="k05-wav-cta"
              onClick={() => {
                setNote(`已生成预约单 · ${currentEd.name} / ${currentCoat.name} (${priceText})`);
                onOrderCommit?.(skuCode, total);
              }}
            >
              锁定光学配置 · {priceText}
            </button>
          </div>
          <div className="k05-wav-note" aria-live="polite">
            {note}
          </div>
        </div>
      </section>
    </>
  );
}

export default PricingSkuCard;
