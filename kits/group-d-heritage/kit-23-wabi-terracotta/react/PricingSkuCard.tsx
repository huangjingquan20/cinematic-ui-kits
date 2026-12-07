import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface VesselEdition {
  readonly name: string;
  readonly sub: string;
  readonly basePrice: number;
  readonly origPrice: number;
  readonly code: string;
  readonly hours: string;
  readonly weight: string;
  readonly recommended?: boolean;
}

export interface ClayBodyOption {
  readonly name: string;
  readonly delta: number;
  readonly code: string;
  readonly swatch: string;
}

export interface PricingSkuCardProps {
  readonly kicker?: string;
  readonly editions?: readonly VesselEdition[];
  readonly clayBodies?: readonly ClayBodyOption[];
  readonly initialEditionIndex?: number;
  readonly initialClayIndex?: number;
  readonly className?: string;
  readonly onOrder?: (sku: string, totalPrice: number) => void;
}

const DEFAULT_EDITIONS: readonly VesselEdition[] = [
  { name: '独枝赤陶瓶', sub: '手拉细口花入 · 单件礼袋', basePrice: 380, origPrice: 460, code: 'VASE1', hours: '48h', weight: '0.6kg', recommended: false },
  { name: '枯山水器物三件套', sub: '主花器 + 荒砂盘 + 香插（推荐）', basePrice: 860, origPrice: 1020, code: 'SET3', hours: '72h', weight: '1.4kg', recommended: true },
  { name: '金缮柴窑孤品匣', sub: '火膛孤品 + 大漆金缮桐木箱', basePrice: 1980, origPrice: 2360, code: 'KINT', hours: '96h', weight: '2.3kg', recommended: false },
];

const DEFAULT_CLAYS: readonly ClayBodyOption[] = [
  { name: '红砂原陶', delta: 0, code: 'RED', swatch: '#b85d3b' },
  { name: '松灰窑变', delta: 120, code: 'ASH', swatch: '#526348' },
  { name: '铁泥焦胎', delta: 240, code: 'IRN', swatch: '#4b3a32' },
];

const STYLES = `
.k23-shelf-root,
.k23-shelf-root *,
.k23-shelf-root *::before,
.k23-shelf-root *::after {
  box-sizing: border-box;
}
.k23-shelf-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 22px 14px 20px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 16px 32px -18px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-shelf-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}
.k23-shelf-title-wrap {
  min-width: 0;
  flex: 1 1 auto;
}
.k23-shelf-kicker {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
  letter-spacing: 0.06em;
  margin-bottom: 3px;
}
.k23-shelf-title {
  margin: 0;
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 16.5px;
  line-height: 1.3;
  color: var(--k23-text, #2c221d);
}
.k23-shelf-rec {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 10px 8px 12px 9px;
  background-color: var(--k23-accent-alt, #526348);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.k23-shelf-rec[data-active="false"] {
  background-color: var(--k23-surface-deep, #e6dcd0);
  color: var(--k23-muted, #5e4e44);
}
.k23-shelf-split {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;
}
.k23-shelf-claycol {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  padding: 10px;
  border-radius: 14px 10px 16px 12px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
}
.k23-shelf-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--k23-muted, #5e4e44);
  margin-bottom: 4px;
}
.k23-shelf-swatches {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k23-shelf-swatch {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-bg, #f2ebe3);
  color: var(--k23-text, #2c221d);
  padding: 6px 8px;
  border-radius: 10px 7px 11px 8px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  cursor: pointer;
  text-align: left;
  transition: border-color 170ms ease, background-color 170ms ease, color 170ms ease;
}
.k23-shelf-swatch[aria-checked="true"] {
  border-color: var(--k23-accent-deep, #964628);
  background-color: var(--k23-accent-deep, #964628);
  color: #ffffff;
}
.k23-shelf-swatch-l {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.k23-shelf-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(44, 34, 29, 0.28);
}
.k23-shelf-swatch[aria-checked="true"] .k23-shelf-dot {
  border-color: rgba(255, 255, 255, 0.8);
}
.k23-shelf-delta {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  flex-shrink: 0;
}
.k23-shelf-meta {
  padding-top: 7px;
  border-top: 1px dashed var(--k23-border, #d4c5b5);
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k23-muted, #5e4e44);
  line-height: 1.5;
}
.k23-shelf-main {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.k23-shelf-tiers {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k23-shelf-tier {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-text, #2c221d);
  padding: 8px 10px;
  border-radius: 12px 9px 14px 10px;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  transition: border-color 170ms ease, background-color 170ms ease, box-shadow 170ms ease;
}
.k23-shelf-tier[aria-checked="true"] {
  border-color: var(--k23-accent, #b85d3b);
  background-color: #fffaf3;
  box-shadow: inset 3px 0 0 var(--k23-accent-deep, #964628);
}
.k23-shelf-tier-name {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-shelf-tier-sub {
  display: block;
  font-size: 11px;
  color: var(--k23-muted, #5e4e44);
  margin-top: 1px;
}
.k23-shelf-tier-price {
  flex-shrink: 0;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
}
.k23-shelf-ledger {
  padding: 10px 12px;
  border-radius: 14px 10px 16px 11px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
}
.k23-shelf-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.k23-shelf-price-now {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 24px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
  line-height: 1;
}
.k23-shelf-price-orig {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--k23-muted, #5e4e44);
  text-decoration: line-through;
  margin-left: 6px;
}
.k23-shelf-sku {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k23-accent-deep, #964628);
}
.k23-shelf-cta {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k23-btn-bot, #8a3d20);
  background: linear-gradient(180deg, var(--k23-btn-top, #a44d2d) 0%, var(--k23-btn-bot, #8a3d20) 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  padding: 9px 14px;
  border-radius: 12px 9px 14px 10px;
  cursor: pointer;
  box-shadow: 0 8px 16px -8px rgba(138, 61, 32, 0.6);
  transition: transform 160ms ease, filter 160ms ease;
}
.k23-shelf-cta:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
}
.k23-shelf-cta:active {
  transform: translateY(1px);
}
.k23-shelf-cta:focus-visible,
.k23-shelf-swatch:focus-visible,
.k23-shelf-tier:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-shelf-receipt {
  margin-top: 8px;
  font-size: 11.5px;
  color: var(--k23-accent-alt, #526348);
  font-weight: 600;
  min-height: 17px;
}
@media (max-width: 440px) {
  .k23-shelf-root {
    padding: 12px 10px;
  }
  .k23-shelf-split {
    grid-template-columns: 1fr;
  }
  .k23-shelf-swatches {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .k23-shelf-swatch {
    flex-direction: column;
    align-items: flex-start;
    padding: 6px;
    font-size: 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-shelf-root,
  .k23-shelf-root *,
  .k23-shelf-root *::before,
  .k23-shelf-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function sanitizePrice(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

function fmtRmb(value: number): string {
  return `¥${sanitizePrice(value).toLocaleString('zh-CN')}`;
}

function clampIdx(idx: number, len: number): number {
  if (len <= 0 || !Number.isFinite(idx)) return 0;
  return Math.max(0, Math.min(len - 1, Math.floor(idx)));
}

export function PricingSkuCard({
  kicker = 'SUYAO KILN · 荒土柴烧器物选配',
  editions = DEFAULT_EDITIONS,
  clayBodies = DEFAULT_CLAYS,
  initialEditionIndex = 1,
  initialClayIndex = 0,
  className = '',
  onOrder,
}: PricingSkuCardProps = {}) {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeClays = clayBodies.length > 0 ? clayBodies : DEFAULT_CLAYS;

  const [tierIdx, setTierIdx] = useState<number>(() =>
    clampIdx(initialEditionIndex, safeEditions.length),
  );
  const [clayIdx, setClayIdx] = useState<number>(() =>
    clampIdx(initialClayIndex, safeClays.length),
  );
  const [receipt, setReceipt] = useState<string>('支持 72 小时柴烧出窑实拍选件');

  const tierRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const clayRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeTierIdx = clampIdx(tierIdx, safeEditions.length);
  const activeClayIdx = clampIdx(clayIdx, safeClays.length);
  const edition = safeEditions[activeTierIdx] ?? DEFAULT_EDITIONS[1];
  const clay = safeClays[activeClayIdx] ?? DEFAULT_CLAYS[0];

  if (!edition || !clay) return null;

  const safeDelta = sanitizePrice(clay.delta);
  const total = sanitizePrice(edition.basePrice) + safeDelta;
  const origTotal = sanitizePrice(edition.origPrice) + safeDelta;
  const sku = `SY-${edition.code}-${clay.code}`;

  const onRadioKey = (
    e: KeyboardEvent<HTMLButtonElement>,
    curr: number,
    len: number,
    setter: (v: number) => void,
    refs: Array<HTMLButtonElement | null>,
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (curr + 1) % len;
      setter(next);
      refs[next]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (curr - 1 + len) % len;
      setter(prev);
      refs[prev]?.focus({ preventScroll: true });
    }
  };

  return (
    <div className={`k23-kiln-root k23-shelf-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k23-shelf-top">
        <div className="k23-shelf-title-wrap">
          <div className="k23-shelf-kicker">{kicker}</div>
          <h3 className="k23-shelf-title">{edition.name}</h3>
        </div>
        <span className="k23-shelf-rec" data-active={edition.recommended ? 'true' : 'false'}>
          {edition.recommended ? '窑主推荐' : '手工定制'}
        </span>
      </div>

      <div className="k23-shelf-split">
        <div className="k23-shelf-claycol">
          <div>
            <div className="k23-shelf-label">胎土与落灰</div>
            <div className="k23-shelf-swatches" role="radiogroup" aria-label="胎土与落灰选配">
              {safeClays.map((item, idx) => {
                const checked = idx === activeClayIdx;
                return (
                  <button
                    key={item.code}
                    ref={(el) => {
                      clayRefs.current[idx] = el;
                    }}
                    type="button"
                    className="k23-shelf-swatch"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => setClayIdx(idx)}
                    onKeyDown={(e) =>
                      onRadioKey(e, activeClayIdx, safeClays.length, setClayIdx, clayRefs.current)
                    }
                  >
                    <span className="k23-shelf-swatch-l">
                      <span className="k23-shelf-dot" style={{ backgroundColor: item.swatch }} />
                      <span>{item.name}</span>
                    </span>
                    <span className="k23-shelf-delta">+{fmtRmb(item.delta)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="k23-shelf-meta">
            烧程 {edition.hours} · 净重 {edition.weight} · 胎土：{clay.name}
          </div>
        </div>

        <div className="k23-shelf-main">
          <div className="k23-shelf-tiers" role="radiogroup" aria-label="器物版本选配">
            {safeEditions.map((item, idx) => {
              const checked = idx === activeTierIdx;
              return (
                <button
                  key={item.code}
                  ref={(el) => {
                    tierRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k23-shelf-tier"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => setTierIdx(idx)}
                  onKeyDown={(e) =>
                    onRadioKey(e, activeTierIdx, safeEditions.length, setTierIdx, tierRefs.current)
                  }
                >
                  <span>
                    <span className="k23-shelf-tier-name">{item.name}</span>
                    <span className="k23-shelf-tier-sub">{item.sub}</span>
                  </span>
                  <span className="k23-shelf-tier-price">{fmtRmb(item.basePrice)}</span>
                </button>
              );
            })}
          </div>

          <div className="k23-shelf-ledger">
            <div className="k23-shelf-price-row">
              <div>
                <span className="k23-shelf-price-now">{fmtRmb(total)}</span>
                <span className="k23-shelf-price-orig">{fmtRmb(origTotal)}</span>
              </div>
              <span className="k23-shelf-sku">{sku}</span>
            </div>
            <button
              type="button"
              className="k23-shelf-cta"
              onClick={() => {
                const snapTotal = fmtRmb(total);
                setReceipt(`已锁定窑单 ${sku}（${edition.name} / ${clay.name} ${snapTotal}）`);
                if (onOrder) onOrder(sku, total);
              }}
            >
              预订此窑器 · {fmtRmb(total)}
            </button>
            <div className="k23-shelf-receipt" role="status" aria-live="polite">
              {receipt}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PricingSkuCard;
