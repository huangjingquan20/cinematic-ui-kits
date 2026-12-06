import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface SonarTierOption {
  id: string;
  name: string;
  price: number;
  code: string;
  elements: string;
  recommended?: boolean;
}

export interface SonarBandOption {
  id: string;
  label: string;
  delta: number;
  code: string;
}

export interface PricingSkuCardProps {
  tiers?: SonarTierOption[];
  bands?: SonarBandOption[];
  defaultTierIndex?: number;
  defaultBandIndex?: number;
  onDeploy?: (sku: string, totalPrice: number) => void;
  className?: string;
}

const DEFAULT_TIERS: SonarTierOption[] = [
  { id: 'single', name: '单阵节点', price: 2980, code: 'S1', elements: '16 阵元' },
  { id: 'multi', name: '多波束阵列', price: 6800, code: 'M2', elements: '64 阵元', recommended: true },
  { id: 'station', name: '深海科考站', price: 14800, code: 'L4', elements: '256 阵元' },
];

const DEFAULT_BANDS: SonarBandOption[] = [
  { id: 'mid', label: '中频 14kHz', delta: 0, code: '14K' },
  { id: 'full', label: '全谱 80kHz', delta: 1200, code: '80K' },
];

const STYLES = `
.k03-prc-root,
.k03-prc-root *,
.k03-prc-root *::before,
.k03-prc-root *::after { box-sizing: border-box; }
.k03-prc-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(175deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-prc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k03-prc-kicker {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--k03-muted, #7eb8b2);
  margin-bottom: 2px;
}
.k03-prc-price-row { display: flex; align-items: baseline; gap: 6px; }
.k03-prc-price {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 24px;
  font-weight: 800;
  color: var(--k03-accent, #10f5a0);
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.k03-prc-unit { font-size: 11px; color: var(--k03-muted, #7eb8b2); white-space: nowrap; }
.k03-prc-rec {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 2px;
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 0 14px rgba(16, 245, 160, 0.32);
}
.k03-prc-rec-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--k03-ink-on-accent, #041114);
  animation: k03-prc-pulse 1.8s ease-in-out infinite;
}
@keyframes k03-prc-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.7); }
}
.k03-prc-label {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  letter-spacing: 0.06em;
  margin-bottom: 5px;
}
.k03-prc-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k03-prc-tier {
  position: relative;
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.88);
  color: var(--k03-text, #e2fdf4);
  border-radius: 3px;
  padding: 7px 6px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.18s ease, background-color 0.18s ease;
}
.k03-prc-tier:hover { border-color: rgba(16, 245, 160, 0.55); }
.k03-prc-tier[aria-checked="true"] {
  border-color: var(--k03-accent, #10f5a0);
  background: rgba(16, 245, 160, 0.13);
  box-shadow: inset 0 0 0 1px rgba(16, 245, 160, 0.25);
}
.k03-prc-tier-name {
  font-size: 11px;
  font-weight: 700;
  color: var(--k03-text, #e2fdf4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-prc-tier-sub {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
.k03-prc-tier[aria-checked="true"] .k03-prc-tier-sub { color: var(--k03-accent, #10f5a0); }
.k03-prc-tier-tag {
  position: absolute;
  top: -1px;
  right: -1px;
  padding: 1px 4px;
  font-size: 9px;
  font-weight: 800;
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  border-radius: 0 2px 0 2px;
}
.k03-prc-bands { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k03-prc-band {
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.85);
  color: var(--k03-muted, #7eb8b2);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  padding: 6px 8px;
  border-radius: 3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  white-space: nowrap;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}
.k03-prc-band[aria-checked="true"] {
  border-color: var(--k03-accent-alt, #38e8ff);
  background: rgba(56, 232, 255, 0.12);
  color: var(--k03-text, #e2fdf4);
}
.k03-prc-specs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }
.k03-prc-chip {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  background: rgba(8, 32, 38, 0.9);
  border: 1px solid rgba(19, 66, 76, 0.85);
  padding: 2px 6px;
  border-radius: 2px;
}
.k03-prc-cta {
  width: 100%;
  appearance: none;
  border: 1px solid var(--k03-accent, #10f5a0);
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  padding: 9px 12px;
  border-radius: 3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transition: transform 0.14s ease, box-shadow 0.18s ease;
}
.k03-prc-cta:hover { box-shadow: 0 0 18px rgba(16, 245, 160, 0.36); }
.k03-prc-cta:active { transform: scale(0.99); }
.k03-prc-code { font-family: var(--k03-mono, ui-monospace, monospace); font-size: 10px; opacity: 0.88; }
.k03-prc-note {
  margin-top: 7px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-accent-alt, #38e8ff);
  min-height: 14px;
}
.k03-prc-tier:focus-visible,
.k03-prc-band:focus-visible,
.k03-prc-cta:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k03-prc-root, .k03-prc-root *, .k03-prc-root *::before, .k03-prc-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k03-prc-rec-dot { animation: none !important; }
}
`;

function formatRmb(num: number): string {
  const safe = Number.isFinite(num) ? num : 0;
  return `¥${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function clampIdx(v: number, len: number, fallback: number): number {
  if (len <= 0) return 0;
  const safeFallback = Math.max(0, Math.min(len - 1, fallback));
  return Number.isFinite(v) ? Math.max(0, Math.min(len - 1, Math.trunc(v))) : safeFallback;
}

export function PricingSkuCard({
  tiers = DEFAULT_TIERS,
  bands = DEFAULT_BANDS,
  defaultTierIndex = 1,
  defaultBandIndex = 0,
  onDeploy,
  className = '',
}: PricingSkuCardProps) {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeBands = bands.length > 0 ? bands : DEFAULT_BANDS;
  const [tierIdx, setTierIdx] = useState<number>(() => clampIdx(defaultTierIndex, safeTiers.length, 1));
  const [bandIdx, setBandIdx] = useState<number>(() => clampIdx(defaultBandIndex, safeBands.length, 0));
  const [confirmed, setConfirmed] = useState<string>('');
  const tierRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bandRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeTierIdx = clampIdx(tierIdx, safeTiers.length, 1);
  const safeBandIdx = clampIdx(bandIdx, safeBands.length, 0);
  const activeTier = safeTiers[safeTierIdx] ?? safeTiers[0]!;
  const activeBand = safeBands[safeBandIdx] ?? safeBands[0]!;
  const total =
    (Number.isFinite(activeTier.price) ? activeTier.price : 0) +
    (Number.isFinite(activeBand.delta) ? activeBand.delta : 0);
  const sku = `ABY-${activeTier.code}-${activeBand.code}`;
  const formatted = formatRmb(total);

  const handleTierKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % safeTiers.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + safeTiers.length) % safeTiers.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeTiers.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setTierIdx(next);
      setConfirmed('');
      tierRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleBandKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % safeBands.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + safeBands.length) % safeBands.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = safeBands.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setBandIdx(next);
      setConfirmed('');
      bandRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-prc-root ${className}`.trim()} aria-label="声呐阵列规格选配卡">
        <div className="k03-prc-top">
          <div>
            <div className="k03-prc-kicker">ABYSSAL-03 · 声呐阵列选配</div>
            <div className="k03-prc-price-row">
              <span className="k03-prc-price">{formatted}</span>
              <span className="k03-prc-unit">/ 套 · 含标定</span>
            </div>
          </div>
          <span className="k03-prc-rec">
            <span className="k03-prc-rec-dot" aria-hidden="true" />
            <span>推荐 · 阵列首选</span>
          </span>
        </div>

        <div className="k03-prc-label">阵列规模 TIER</div>
        <div className="k03-prc-tiers" role="radiogroup" aria-label="阵列规格">
          {safeTiers.map((t, idx) => {
            const checked = idx === safeTierIdx;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tierRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                className="k03-prc-tier"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  setTierIdx(idx);
                  setConfirmed('');
                }}
                onKeyDown={(e) => handleTierKeyDown(idx, e)}
              >
                {t.recommended ? <span className="k03-prc-tier-tag">推荐</span> : null}
                <span className="k03-prc-tier-name">{t.name}</span>
                <span className="k03-prc-tier-sub">{formatRmb(t.price)}</span>
              </button>
            );
          })}
        </div>

        <div className="k03-prc-label">工作频段 BAND</div>
        <div className="k03-prc-bands" role="radiogroup" aria-label="声学频段">
          {safeBands.map((b, idx) => {
            const checked = idx === safeBandIdx;
            return (
              <button
                key={b.id}
                ref={(el) => {
                  bandRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                className="k03-prc-band"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  setBandIdx(idx);
                  setConfirmed('');
                }}
                onKeyDown={(e) => handleBandKeyDown(idx, e)}
              >
                <span>{b.label}</span>
                <span>+{formatRmb(b.delta)}</span>
              </button>
            );
          })}
        </div>

        <div className="k03-prc-specs">
          <span className="k03-prc-chip">{activeTier.elements}相控</span>
          <span className="k03-prc-chip">耐压 7000m</span>
          <span className="k03-prc-chip">精度 ±0.02°</span>
        </div>

        <button
          type="button"
          className="k03-prc-cta"
          onClick={() => {
            setConfirmed(`✓ 已锁定配置单 ${sku}（合计 ${formatted}）`);
            onDeploy?.(sku, total);
          }}
        >
          <span>生成部署清单 · {formatted}</span>
          <span className="k03-prc-code">{sku}</span>
        </button>
        <div className="k03-prc-note" aria-live="polite">
          {confirmed}
        </div>
      </section>
    </>
  );
}

export default PricingSkuCard;
