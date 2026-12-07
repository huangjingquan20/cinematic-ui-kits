import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface AcrylicSkuPackage {
  code: string;
  label: string;
  price: number;
  recommended?: boolean;
}

export interface AcrylicSkuTint {
  code: string;
  label: string;
  delta: number;
  swatch: string;
}

export interface PricingSkuCardProps {
  kicker?: string;
  title?: string;
  recommendedBadge?: string;
  packages?: AcrylicSkuPackage[];
  tints?: AcrylicSkuTint[];
  engraveFee?: number;
  defaultPackageIndex?: number;
  defaultTintIndex?: number;
  defaultEngrave?: boolean;
  onConfirm?: (payload: { total: number; serial: string; engrave: boolean }) => void;
  className?: string;
}

const DEFAULT_PACKAGES: AcrylicSkuPackage[] = [
  { code: 'SMP', label: '单板试片', price: 368 },
  { code: 'STD', label: '工坊套装', price: 698, recommended: true },
  { code: 'PRO', label: '展陈全套', price: 1280 },
];

const DEFAULT_TINTS: AcrylicSkuTint[] = [
  { code: 'ICE', label: '冰霜原白', delta: 0, swatch: '#f5f8fc' },
  { code: 'IND', label: '靛蓝激光边', delta: 60, swatch: '#4f46e5' },
  { code: 'CYN', label: '雾青光学边', delta: 80, swatch: '#0c627a' },
];

const STYLES = `
.k17-spec-root,
.k17-spec-root *,
.k17-spec-root *::before,
.k17-spec-root *::after {
  box-sizing: border-box;
}
.k17-spec-root {
  position: relative;
  width: 100%;
  max-width: 480px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-spec-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-spec-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k17-spec-title-wrap { min-width: 0; }
.k17-spec-kicker {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-cyan-etch, #0c627a);
  letter-spacing: 0.05em;
}
.k17-spec-title {
  margin: 2px 0 0;
  font-size: 14px;
  font-weight: 700;
}
.k17-spec-badge {
  flex: 0 0 auto;
  padding: 4px 9px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #ffffff;
  background: linear-gradient(180deg, #5b53ec 0%, var(--k17-accent, #4f46e5) 100%);
  border: 1px solid var(--k17-accent-deep, #3730a3);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px 0 var(--k17-accent-deep, #3730a3);
}
.k17-spec-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  margin-bottom: 10px;
  border-radius: 10px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.1);
}
.k17-spec-price {
  font-size: 24px;
  font-weight: 800;
  color: var(--k17-text, #182234);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.k17-spec-price small {
  font-size: 12px;
  font-weight: 600;
  color: var(--k17-muted, #4b5a73);
  margin-left: 3px;
}
.k17-spec-serial {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-accent-deep, #3730a3);
  white-space: nowrap;
}
.k17-spec-group-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--k17-muted, #4b5a73);
  margin-bottom: 5px;
}
.k17-spec-radios {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 9px;
}
.k17-spec-radio {
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 7px 6px;
  border-radius: 9px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-text, #182234);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  text-align: center;
  cursor: pointer;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  transition: border-color 160ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 160ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-spec-radio[aria-checked="true"] {
  border-color: var(--k17-accent, #4f46e5);
  color: var(--k17-accent-deep, #3730a3);
  background: linear-gradient(180deg, #eef0ff 0%, #e4e7ff 100%);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 rgba(79, 70, 229, 0.45);
}
.k17-spec-radio-sub {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  color: var(--k17-muted, #4b5a73);
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}
.k17-spec-tint-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 3px;
  margin-right: 4px;
  vertical-align: middle;
  border: 1px solid rgba(24, 34, 52, 0.24);
}
.k17-spec-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k17-spec-addon {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  background: var(--k17-well, #dde6f0);
  color: var(--k17-text, #182234);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 2px 3px rgba(24, 34, 52, 0.1);
}
.k17-spec-addon[aria-pressed="true"] {
  border-color: var(--k17-accent, #4f46e5);
  color: var(--k17-accent-deep, #3730a3);
  background: rgba(79, 70, 229, 0.12);
}
.k17-spec-addon-dot {
  width: 9px;
  height: 9px;
  border-radius: 3px;
  border: 1.5px solid var(--k17-muted, #4b5a73);
  background: #ffffff;
}
.k17-spec-addon[aria-pressed="true"] .k17-spec-addon-dot {
  background: var(--k17-accent, #4f46e5);
  border-color: var(--k17-accent-deep, #3730a3);
}
.k17-spec-cta {
  appearance: none;
  flex: 1 1 130px;
  padding: 8px 14px;
  border-radius: 9px;
  border: 1px solid var(--k17-accent-deep, #3730a3);
  background: linear-gradient(180deg, #5b53ec 0%, var(--k17-accent, #4f46e5) 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 3px 0 var(--k17-accent-deep, #3730a3);
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-spec-cta:active { transform: translateY(3px); box-shadow: none; }
.k17-spec-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (max-width: 390px) {
  .k17-spec-radios { gap: 4px; }
  .k17-spec-radio { font-size: 10px; padding: 6px 3px; }
}
@media (prefers-reduced-motion: reduce) {
  .k17-spec-root,
  .k17-spec-root * {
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

function formatRmb(amount: number): string {
  return `¥${safeMoney(amount, 0).toLocaleString('en-US')}`;
}

export function PricingSkuCard({
  kicker = 'K17 STUDIO · 磨砂亚克力造物选配',
  title = '折光浮雕模块套装',
  recommendedBadge = '工坊推荐',
  packages = DEFAULT_PACKAGES,
  tints = DEFAULT_TINTS,
  engraveFee = 45,
  defaultPackageIndex = 1,
  defaultTintIndex = 1,
  defaultEngrave = false,
  onConfirm,
  className,
}: PricingSkuCardProps) {
  const safePackages = packages.length > 0 ? packages : DEFAULT_PACKAGES;
  const safeTints = tints.length > 0 ? tints : DEFAULT_TINTS;
  const safeEngraveFee = safeMoney(engraveFee, 0);

  const [pkgIdx, setPkgIdx] = useState<number>(() =>
    clampIdx(defaultPackageIndex, safePackages.length, 1)
  );
  const [tintIdx, setTintIdx] = useState<number>(() =>
    clampIdx(defaultTintIndex, safeTints.length, 1)
  );
  const [hasEngrave, setHasEngrave] = useState<boolean>(defaultEngrave);
  const [lockedFlash, setLockedFlash] = useState<boolean>(false);

  const pkgRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tintRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentPkg = safePackages[pkgIdx] ?? safePackages[0];
  const currentTint = safeTints[tintIdx] ?? safeTints[0];
  const total =
    safeMoney(currentPkg?.price ?? 0, 0) +
    safeMoney(currentTint?.delta ?? 0, 0) +
    (hasEngrave ? safeEngraveFee : 0);
  const serial = `K17-${currentPkg?.code ?? 'STD'}-${currentTint?.code ?? 'IND'}${hasEngrave ? '-ENG' : ''}`;

  const handleRadioKey = (
    idx: number,
    len: number,
    setIndex: (next: number) => void,
    refs: Array<HTMLButtonElement | null>,
    e: KeyboardEvent<HTMLButtonElement>
  ) => {
    let next = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = (idx + 1) % len;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (idx - 1 + len) % len;
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = len - 1;
    } else {
      return;
    }
    e.preventDefault();
    setIndex(next);
    refs[next]?.focus({ preventScroll: true });
  };

  const handleConfirm = () => {
    setLockedFlash(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setLockedFlash(false);
      timerRef.current = null;
    }, 1200);
    if (onConfirm) {
      onConfirm({ total, serial, engrave: hasEngrave });
    }
  };

  return (
    <div className={className ? `k17-spec-root ${className}` : 'k17-spec-root'}>
      <style>{STYLES}</style>
      <div className="k17-spec-head">
        <div className="k17-spec-title-wrap">
          <div className="k17-spec-kicker">{kicker}</div>
          <h3 className="k17-spec-title">{title}</h3>
        </div>
        <span className="k17-spec-badge">{recommendedBadge}</span>
      </div>

      <div className="k17-spec-price-row" aria-live="polite">
        <div className="k17-spec-price">
          <span>{formatRmb(total)}</span>
          <small>含 CNC 倒角</small>
        </div>
        <span className="k17-spec-serial">{serial}</span>
      </div>

      <div className="k17-spec-group-label">规格套餐</div>
      <div className="k17-spec-radios" role="radiogroup" aria-label="规格套餐">
        {safePackages.map((item, idx) => {
          const active = idx === pkgIdx;
          return (
            <button
              key={item.code}
              ref={(el) => {
                pkgRefs.current[idx] = el;
              }}
              type="button"
              className="k17-spec-radio"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setPkgIdx(idx)}
              onKeyDown={(e) => handleRadioKey(idx, safePackages.length, setPkgIdx, pkgRefs.current, e)}
            >
              {item.label}
              <span className="k17-spec-radio-sub">
                {formatRmb(item.price)}
                {item.recommended ? ' · 推荐' : ''}
              </span>
            </button>
          );
        })}
      </div>

      <div className="k17-spec-group-label">铣削透光边色</div>
      <div className="k17-spec-radios" role="radiogroup" aria-label="铣削透光边色">
        {safeTints.map((item, idx) => {
          const active = idx === tintIdx;
          return (
            <button
              key={item.code}
              ref={(el) => {
                tintRefs.current[idx] = el;
              }}
              type="button"
              className="k17-spec-radio"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setTintIdx(idx)}
              onKeyDown={(e) => handleRadioKey(idx, safeTints.length, setTintIdx, tintRefs.current, e)}
            >
              <span className="k17-spec-tint-dot" style={{ background: item.swatch }} aria-hidden="true" />
              {item.label}
              <span className="k17-spec-radio-sub">+{formatRmb(item.delta)}</span>
            </button>
          );
        })}
      </div>

      <div className="k17-spec-bottom">
        <button
          type="button"
          className="k17-spec-addon"
          aria-pressed={hasEngrave}
          onClick={() => setHasEngrave((v) => !v)}
        >
          <span className="k17-spec-addon-dot" aria-hidden="true" />
          <span>激光微雕铭文 (+{formatRmb(safeEngraveFee)})</span>
        </button>
        <button type="button" className="k17-spec-cta" onClick={handleConfirm}>
          {lockedFlash ? `已锁定配置 · ${formatRmb(total)}` : `立即锁单 · ${formatRmb(total)}`}
        </button>
      </div>
    </div>
  );
}

export default PricingSkuCard;
