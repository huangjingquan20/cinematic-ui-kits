import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface KineticEdition {
  id: string;
  label: string;
  price: number;
  recommended?: boolean;
}

export interface KineticColorway {
  id: string;
  label: string;
  shortLabel: string;
  delta: number;
}

export interface PricingSkuCardProps {
  title?: string;
  subtitle?: string;
  recommendedBadge?: string;
  editions?: KineticEdition[];
  sizes?: string[];
  colorways?: KineticColorway[];
  defaultEditionIndex?: number;
  defaultSizeIndex?: number;
  defaultColorIndex?: number;
  onConfirm?: (selection: { edition: string; size: string; colorway: string; total: number }) => void;
  className?: string;
}

const DEFAULT_EDITIONS: KineticEdition[] = [
  { id: 'train', label: '日常训练版', price: 899 },
  { id: 'sub3', label: '破三竞速版', price: 1299, recommended: true },
  { id: 'box', label: '全马礼盒', price: 1699 },
];

const DEFAULT_SIZES: string[] = ['40', '41', '42', '43', '44'];

const DEFAULT_COLORWAYS: KineticColorway[] = [
  { id: 'orange', label: '能量橙', shortLabel: '能量橙', delta: 0 },
  { id: 'lime', label: '电光青柠', shortLabel: '青柠+50', delta: 50 },
  { id: 'night', label: '夜跑黑银', shortLabel: '黑银', delta: 0 },
];

const STYLES = `
.k18-gear-root,
.k18-gear-root *,
.k18-gear-root *::before,
.k18-gear-root *::after {
  box-sizing: border-box;
}
.k18-gear-root {
  position: relative;
  width: 100%;
  max-width: 480px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-gear-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-gear-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
}
.k18-gear-title { margin: 0; font-size: 14px; font-weight: 800; }
.k18-gear-sub {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  color: var(--k18-muted, #9aa4b2);
  margin-top: 2px;
}
.k18-gear-ribbon {
  flex: 0 0 auto;
  padding: 3px 9px;
  border-radius: 5px;
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-size: 10px;
  font-weight: 900;
  transform: skewX(-10deg);
}
.k18-gear-ribbon span { display: inline-block; transform: skewX(10deg); }
.k18-gear-price-bar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
  margin-bottom: 9px;
}
.k18-gear-price {
  font-size: 24px;
  font-weight: 900;
  color: var(--k18-volt-lime, #bef264);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.k18-gear-stock {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k18-accent-bright, #ff7a33);
  white-space: nowrap;
}
.k18-gear-label {
  font-size: 10px;
  font-weight: 700;
  color: var(--k18-muted, #9aa4b2);
  margin-bottom: 4px;
}
.k18-gear-editions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 8px;
}
.k18-gear-radio {
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 6px 4px;
  border-radius: 8px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease;
}
.k18-gear-radio[aria-checked="true"] {
  background: var(--k18-accent, #ff5500);
  border-color: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-gear-radio-price {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  opacity: 0.88;
  margin-top: 1px;
  font-variant-numeric: tabular-nums;
}
.k18-gear-split-row {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 9px;
}
.k18-gear-sizes {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
}
.k18-gear-size-btn {
  appearance: none;
  padding: 5px 2px;
  border-radius: 6px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-bg, #111315);
  color: var(--k18-muted, #9aa4b2);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.k18-gear-size-btn[aria-checked="true"] {
  background: var(--k18-volt-lime, #bef264);
  border-color: var(--k18-volt-lime, #bef264);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-gear-colors {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
}
.k18-gear-color-btn {
  appearance: none;
  padding: 5px 3px;
  border-radius: 6px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-bg, #111315);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-gear-color-btn[aria-checked="true"] {
  border-color: var(--k18-accent, #ff5500);
  background: rgba(255, 85, 0, 0.18);
  color: var(--k18-accent-bright, #ff7a33);
}
.k18-gear-cta {
  appearance: none;
  width: 100%;
  padding: 9px 14px;
  border-radius: 9px;
  border: 1px solid var(--k18-accent-deep, #c93e00);
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: inherit;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--k18-accent-deep, #c93e00);
  transition: transform 180ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 160ms ease;
}
.k18-gear-cta:active { transform: translateY(3px); box-shadow: none; }
.k18-gear-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k18-gear-split-row { grid-template-columns: minmax(0, 1fr); }
  .k18-gear-radio { font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k18-gear-root,
  .k18-gear-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

function clampIdx(value: number, len: number, fallback: number): number {
  if (len <= 0) return 0;
  const safeFallback = Math.max(0, Math.min(Math.trunc(fallback), len - 1));
  return Number.isFinite(value)
    ? Math.max(0, Math.min(Math.trunc(value), len - 1))
    : safeFallback;
}

function safeMoney(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

function formatRmb(n: number): string {
  return `¥${safeMoney(n, 0).toLocaleString('en-US')}`;
}

export function PricingSkuCard({
  title = 'NITRO-STRIDE 碳板竞速战靴',
  subtitle = 'K18 LAB · MARATHON SERIES',
  recommendedBadge = '竞速推荐',
  editions = DEFAULT_EDITIONS,
  sizes = DEFAULT_SIZES,
  colorways = DEFAULT_COLORWAYS,
  defaultEditionIndex = 1,
  defaultSizeIndex = 2,
  defaultColorIndex = 0,
  onConfirm,
  className,
}: PricingSkuCardProps) {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeSizes = sizes.length > 0 ? sizes : DEFAULT_SIZES;
  const safeColors = colorways.length > 0 ? colorways : DEFAULT_COLORWAYS;

  const [edIdx, setEdIdx] = useState<number>(() =>
    clampIdx(defaultEditionIndex, safeEditions.length, 1)
  );
  const [sizeIdx, setSizeIdx] = useState<number>(() =>
    clampIdx(defaultSizeIndex, safeSizes.length, 2)
  );
  const [colorIdx, setColorIdx] = useState<number>(() =>
    clampIdx(defaultColorIndex, safeColors.length, 0)
  );
  const [flash, setFlash] = useState<boolean>(false);

  const edRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sizeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const colorRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const curEd = safeEditions[edIdx] ?? safeEditions[0];
  const curSize = safeSizes[sizeIdx] ?? safeSizes[0] ?? '42';
  const curColor = safeColors[colorIdx] ?? safeColors[0];
  const total = safeMoney(curEd?.price ?? 0, 0) + safeMoney(curColor?.delta ?? 0, 0);

  const handleRadioKey = (
    idx: number,
    len: number,
    setter: (next: number) => void,
    refs: Array<HTMLButtonElement | null>,
    e: KeyboardEvent<HTMLButtonElement>
  ) => {
    let next = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % len;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + len) % len;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = len - 1;
    else return;
    e.preventDefault();
    setter(next);
    refs[next]?.focus({ preventScroll: true });
  };

  const handleConfirm = () => {
    setFlash(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setFlash(false);
      timerRef.current = null;
    }, 1200);
    if (onConfirm) {
      onConfirm({
        edition: curEd?.label ?? '',
        size: curSize,
        colorway: curColor?.label ?? '',
        total,
      });
    }
  };

  return (
    <div className={className ? `k18-gear-root ${className}` : 'k18-gear-root'}>
      <style>{STYLES}</style>
      <div className="k18-gear-head">
        <div>
          <h3 className="k18-gear-title">{title}</h3>
          <div className="k18-gear-sub">{subtitle}</div>
        </div>
        <span className="k18-gear-ribbon">
          <span>{recommendedBadge}</span>
        </span>
      </div>

      <div className="k18-gear-price-bar" aria-live="polite">
        <span className="k18-gear-price">{formatRmb(total)}</span>
        <span className="k18-gear-stock">
          EU {curSize} · {curColor?.label ?? ''} · {curSize === '44' ? '仅余 3 双' : '现货速发'}
        </span>
      </div>

      <div className="k18-gear-label">赛事版本</div>
      <div className="k18-gear-editions" role="radiogroup" aria-label="赛事版本">
        {safeEditions.map((ed, idx) => {
          const active = idx === edIdx;
          return (
            <button
              key={ed.id}
              ref={(el) => {
                edRefs.current[idx] = el;
              }}
              type="button"
              className="k18-gear-radio"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setEdIdx(idx)}
              onKeyDown={(e) => handleRadioKey(idx, safeEditions.length, setEdIdx, edRefs.current, e)}
            >
              {ed.label}
              <span className="k18-gear-radio-price">
                {formatRmb(ed.price)}
                {ed.recommended ? '·推荐' : ''}
              </span>
            </button>
          );
        })}
      </div>

      <div className="k18-gear-split-row">
        <div>
          <div className="k18-gear-label">EU 尺码</div>
          <div className="k18-gear-sizes" role="radiogroup" aria-label="EU 鞋码">
            {safeSizes.map((eu, idx) => {
              const active = idx === sizeIdx;
              return (
                <button
                  key={eu}
                  ref={(el) => {
                    sizeRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k18-gear-size-btn"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setSizeIdx(idx)}
                  onKeyDown={(e) => handleRadioKey(idx, safeSizes.length, setSizeIdx, sizeRefs.current, e)}
                >
                  {eu}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="k18-gear-label">赛道配色</div>
          <div className="k18-gear-colors" role="radiogroup" aria-label="赛道配色">
            {safeColors.map((col, idx) => {
              const active = idx === colorIdx;
              return (
                <button
                  key={col.id}
                  ref={(el) => {
                    colorRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k18-gear-color-btn"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setColorIdx(idx)}
                  onKeyDown={(e) => handleRadioKey(idx, safeColors.length, setColorIdx, colorRefs.current, e)}
                >
                  {col.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button type="button" className="k18-gear-cta" onClick={handleConfirm}>
        {flash ? `已锁定战靴 · ${formatRmb(total)}` : `立即锁码出发 · ${formatRmb(total)}`}
      </button>
    </div>
  );
}

export default PricingSkuCard;
