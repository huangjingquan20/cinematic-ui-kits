import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface CodexEditionOption {
  readonly roman: string;
  readonly name: string;
  readonly desc: string;
  readonly basePrice: number;
  readonly origPrice: number;
  readonly code: string;
  readonly recommended?: boolean;
}

export interface ClaspCraftOption {
  readonly name: string;
  readonly delta: number;
  readonly code: string;
}

export interface PricingSkuCardProps {
  readonly subtitle?: string;
  readonly editions?: readonly CodexEditionOption[];
  readonly clasps?: readonly ClaspCraftOption[];
  readonly initialEditionIndex?: number;
  readonly initialClaspIndex?: number;
  readonly className?: string;
  readonly onReserve?: (sku: string, totalPrice: number) => void;
}

const DEFAULT_EDITIONS: readonly CodexEditionOption[] = [
  { roman: 'I', name: '羊皮纸活页散叶', desc: '12 页对开单叶 · 亚麻书衣', basePrice: 420, origPrice: 520, code: 'FOLIO1', recommended: false },
  { roman: 'II', name: '泥金精装复刻本', desc: '128 页锁线精装 · 烫金首字母（推荐）', basePrice: 1180, origPrice: 1420, code: 'CODEX2', recommended: true },
  { roman: 'III', name: '博物馆编号牛皮匣', desc: '全卷复刻 + 植鞣牛皮盒与火漆证', basePrice: 2880, origPrice: 3400, code: 'VAULT3', recommended: false },
];

const DEFAULT_CLASPS: readonly ClaspCraftOption[] = [
  { name: '赤红火漆封绳', delta: 0, code: 'WAX' },
  { name: '铜扣羊皮书壳', delta: 180, code: 'BRZ' },
  { name: '真金箔切口', delta: 460, code: 'GLD' },
];

const STYLES = `
.k24-tariff-root,
.k24-tariff-root *,
.k24-tariff-root *::before,
.k24-tariff-root *::after {
  box-sizing: border-box;
}
.k24-tariff-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 16px 32px -18px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-tariff-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
  margin-bottom: 11px;
}
.k24-tariff-titles {
  min-width: 0;
  flex: 1 1 auto;
}
.k24-tariff-sub {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-gold-ink, #75520e);
  letter-spacing: 0.06em;
  margin-bottom: 3px;
}
.k24-tariff-title {
  margin: 0;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 16px;
  line-height: 1.3;
  color: var(--k24-text, #231a12);
}
.k24-tariff-medal {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 3px;
  background-color: var(--k24-gold-leaf, #c49a38);
  border: 1px solid var(--k24-gold-ink, #75520e);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.k24-tariff-medal[data-rec="false"] {
  background-color: var(--k24-surface-deep, #e3d3ad);
  color: var(--k24-muted, #574636);
  border-color: var(--k24-border, #ccb98e);
}
.k24-tariff-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}
.k24-tariff-row {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-text, #231a12);
  padding: 8px 10px;
  border-radius: 4px;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  transition: border-color 160ms ease, background-color 160ms ease;
}
.k24-tariff-row[aria-checked="true"] {
  border-color: var(--k24-accent, #8f251b);
  background-color: #fdf8eb;
  box-shadow: inset 3px 0 0 var(--k24-accent, #8f251b);
}
.k24-tariff-row-l {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k24-tariff-num {
  flex-shrink: 0;
  width: 24px;
  text-align: center;
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
  border-right: 1px solid var(--k24-border, #ccb98e);
  padding-right: 6px;
}
.k24-tariff-name {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-tariff-desc {
  display: block;
  font-size: 11px;
  color: var(--k24-muted, #574636);
}
.k24-tariff-base {
  flex-shrink: 0;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
}
.k24-tariff-clasp-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--k24-muted, #574636);
  margin-bottom: 5px;
}
.k24-tariff-clasps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 11px;
}
.k24-tariff-clasp {
  appearance: none;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-text, #231a12);
  padding: 6px 7px;
  border-radius: 4px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k24-tariff-clasp[aria-checked="true"] {
  background-color: var(--k24-lapis, #243b6b);
  border-color: var(--k24-lapis, #243b6b);
  color: #ffffff;
}
.k24-tariff-clasp-delta {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10px;
  opacity: 0.9;
}
.k24-tariff-foot {
  padding: 10px 12px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
}
.k24-tariff-total-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.k24-tariff-price {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 24px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
  line-height: 1;
}
.k24-tariff-strike {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--k24-muted, #574636);
  text-decoration: line-through;
  margin-left: 6px;
}
.k24-tariff-sku {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-gold-ink, #75520e);
}
.k24-tariff-cta {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k24-accent-deep, #6e1b13);
  background-color: var(--k24-accent, #8f251b);
  color: #ffffff;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13px;
  font-weight: 700;
  padding: 9px 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 160ms ease, transform 160ms ease;
}
.k24-tariff-cta:hover {
  background-color: var(--k24-accent-deep, #6e1b13);
  transform: translateY(-1px);
}
.k24-tariff-cta:focus-visible,
.k24-tariff-row:focus-visible,
.k24-tariff-clasp:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-tariff-receipt {
  margin-top: 7px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--k24-lapis, #243b6b);
  min-height: 17px;
}
@media (max-width: 420px) {
  .k24-tariff-root {
    padding: 12px 10px;
  }
  .k24-tariff-clasp {
    font-size: 10.5px;
    padding: 5px 4px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-tariff-root,
  .k24-tariff-root *,
  .k24-tariff-root *::before,
  .k24-tariff-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function sanitizePrice(v: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
}

function fmtRmb(v: number): string {
  return `¥${sanitizePrice(v).toLocaleString('zh-CN')}`;
}

function clampIdx(idx: number, len: number): number {
  if (len <= 0 || !Number.isFinite(idx)) return 0;
  return Math.max(0, Math.min(len - 1, Math.floor(idx)));
}

export function PricingSkuCard({
  subtitle = 'SCRIPTORIUM AUREUM · 典藏复刻目録',
  editions = DEFAULT_EDITIONS,
  clasps = DEFAULT_CLASPS,
  initialEditionIndex = 1,
  initialClaspIndex = 0,
  className = '',
  onReserve,
}: PricingSkuCardProps = {}) {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeClasps = clasps.length > 0 ? clasps : DEFAULT_CLASPS;

  const [tierIdx, setTierIdx] = useState<number>(() =>
    clampIdx(initialEditionIndex, safeEditions.length),
  );
  const [claspIdx, setClaspIdx] = useState<number>(() =>
    clampIdx(initialClaspIndex, safeClasps.length),
  );
  const [receipt, setReceipt] = useState<string>('每册附圣咏抄本馆火漆编号藏书票');

  const tierRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const claspRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const boundedTier = clampIdx(tierIdx, safeEditions.length);
  const boundedClasp = clampIdx(claspIdx, safeClasps.length);
  const edition = safeEditions[boundedTier] ?? DEFAULT_EDITIONS[1];
  const clasp = safeClasps[boundedClasp] ?? DEFAULT_CLASPS[0];

  if (!edition || !clasp) return null;

  const safeDelta = sanitizePrice(clasp.delta);
  const total = sanitizePrice(edition.basePrice) + safeDelta;
  const origTotal = sanitizePrice(edition.origPrice) + safeDelta;
  const sku = `SA-${edition.code}-${clasp.code}`;

  const handleRadioKey = (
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
    <div className={`k24-codex-root k24-tariff-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k24-tariff-head">
        <div className="k24-tariff-titles">
          <div className="k24-tariff-sub">{subtitle}</div>
          <h3 className="k24-tariff-title">{edition.name}</h3>
        </div>
        <span className="k24-tariff-medal" data-rec={edition.recommended ? 'true' : 'false'}>
          {edition.recommended ? '典藏推荐' : '馆藏限定'}
        </span>
      </div>

      <div className="k24-tariff-rows" role="radiogroup" aria-label="羊皮卷复刻版本">
        {safeEditions.map((item, idx) => {
          const checked = idx === boundedTier;
          return (
            <button
              key={item.code}
              ref={(el) => {
                tierRefs.current[idx] = el;
              }}
              type="button"
              className="k24-tariff-row"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setTierIdx(idx)}
              onKeyDown={(e) =>
                handleRadioKey(e, boundedTier, safeEditions.length, setTierIdx, tierRefs.current)
              }
            >
              <span className="k24-tariff-row-l">
                <span className="k24-tariff-num">{item.roman}</span>
                <span>
                  <span className="k24-tariff-name">{item.name}</span>
                  <span className="k24-tariff-desc">{item.desc}</span>
                </span>
              </span>
              <span className="k24-tariff-base">{fmtRmb(item.basePrice)}</span>
            </button>
          );
        })}
      </div>

      <div className="k24-tariff-clasp-label">装帧扣饰工艺</div>
      <div className="k24-tariff-clasps" role="radiogroup" aria-label="装帧扣饰工艺">
        {safeClasps.map((item, idx) => {
          const checked = idx === boundedClasp;
          return (
            <button
              key={item.code}
              ref={(el) => {
                claspRefs.current[idx] = el;
              }}
              type="button"
              className="k24-tariff-clasp"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setClaspIdx(idx)}
              onKeyDown={(e) =>
                handleRadioKey(e, boundedClasp, safeClasps.length, setClaspIdx, claspRefs.current)
              }
            >
              <span>{item.name}</span>
              <span className="k24-tariff-clasp-delta">+{fmtRmb(item.delta)}</span>
            </button>
          );
        })}
      </div>

      <div className="k24-tariff-foot">
        <div className="k24-tariff-total-line">
          <div>
            <span className="k24-tariff-price">{fmtRmb(total)}</span>
            <span className="k24-tariff-strike">{fmtRmb(origTotal)}</span>
          </div>
          <span className="k24-tariff-sku">{sku}</span>
        </div>
        <button
          type="button"
          className="k24-tariff-cta"
          onClick={() => {
            const snapTotal = fmtRmb(total);
            setReceipt(`已立案编目 ${sku}（${edition.name} / ${clasp.name} ${snapTotal}）`);
            if (onReserve) onReserve(sku, total);
          }}
        >
          登记馆藏复刻 · {fmtRmb(total)}
        </button>
        <div className="k24-tariff-receipt" role="status" aria-live="polite">
          {receipt}
        </div>
      </div>
    </div>
  );
}

export default PricingSkuCard;
