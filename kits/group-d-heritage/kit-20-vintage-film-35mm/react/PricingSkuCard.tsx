import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface FilmSkuTier {
  id: string;
  tabLabel: string;
  name: string;
  code: string;
  ticketCode: string;
  price: number;
  originalPrice: number;
  perRollNote: string;
  recommended?: boolean;
  specs: string[];
}

export interface PricingSkuCardProps {
  title?: string;
  subtitle?: string;
  skus?: FilmSkuTier[];
  defaultSkuId?: string;
  onOrder?: (sku: FilmSkuTier) => void;
  className?: string;
}

const DEFAULT_SKUS: FilmSkuTier[] = [
  {
    id: '250d',
    tabLabel: '250D 单卷',
    name: '日光 250D · 单卷冲扫',
    code: '5207 · ISO 250 · 36 EXP',
    ticketCode: '35M-250D',
    price: 128,
    originalPrice: 158,
    perRollNote: '约 ¥128 / 卷',
    recommended: false,
    specs: ['ECN-2 原厂除碳', '哈苏 4K 精扫', '底片恒温回寄'],
  },
  {
    id: '500t',
    tabLabel: '500T 三卷',
    name: '钨丝 500T · 三卷套组',
    code: '5219 · ISO 500 · 108 EXP',
    ticketCode: '35M-500T',
    price: 349,
    originalPrice: 418,
    perRollNote: '约 ¥116 / 卷',
    recommended: true,
    specs: ['电影钨丝红晕', '6K 16-bit 精扫', '附暗房接触印相'],
  },
  {
    id: 'master',
    tabLabel: '大师五卷',
    name: '暗房大师 · 五卷手工放相',
    code: 'MIX · 250D/500T · 180 EXP',
    ticketCode: '35M-MST5',
    price: 699,
    originalPrice: 860,
    perRollNote: '约 ¥140 / 卷',
    recommended: false,
    specs: ['ECN-2 恒温精冲', '8×10 银盐手工放相', '编号暗房档案盒'],
  },
];

const STYLES = `
.k20-sku-root,
.k20-sku-root *,
.k20-sku-root *::before,
.k20-sku-root *::after {
  box-sizing: border-box;
}
.k20-sku-root {
  position: relative;
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.28));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.88);
  overflow: hidden;
}
.k20-sku-sprocket {
  height: 11px;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(180deg, #0d0b0a 0 2px, transparent 2px 9px, #0d0b0a 9px 11px),
    repeating-linear-gradient(90deg, transparent 0 6px, #251f1a 6px 14px, transparent 14px 22px);
  border-bottom: 1px solid rgba(232, 156, 74, 0.16);
}
.k20-sku-body {
  padding: 12px 14px 13px;
  background:
    radial-gradient(110% 80% at 90% 0%, rgba(245, 158, 11, 0.1), transparent 58%),
    var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k20-sku-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.k20-sku-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.k20-sku-code {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k20-accent, #e89c4a);
}
.k20-sku-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--k20-text, #f3e9dc);
}
.k20-stamp-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  background: rgba(232, 156, 74, 0.14);
  color: var(--k20-halation, #f59e0b);
  border: 1.5px solid var(--k20-brass, #c89b54);
  border-radius: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.22);
  transform: rotate(-3deg);
  flex-shrink: 0;
  transition: opacity 180ms ease, transform 180ms ease;
}
.k20-stamp-badge[data-recommended="false"] {
  opacity: 0.42;
  transform: rotate(0deg);
  box-shadow: none;
  color: var(--k20-text-muted, #b5a28f);
  border-color: var(--k20-border-subtle, rgba(243, 233, 220, 0.18));
}
.k20-sku-tiers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.k20-tier-btn {
  appearance: none;
  padding: 7px 6px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text-muted, #b5a28f);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.14));
  border-radius: var(--k20-radius-sm, 4px);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease;
}
.k20-tier-btn:hover {
  border-color: rgba(232, 156, 74, 0.5);
  color: var(--k20-text, #f3e9dc);
}
.k20-tier-btn[aria-checked="true"] {
  background: rgba(232, 156, 74, 0.16);
  border-color: var(--k20-accent, #e89c4a);
  color: var(--k20-text, #f3e9dc);
  box-shadow: inset 0 0 0 1px rgba(245, 158, 11, 0.35);
}
.k20-tier-name { font-size: 12px; font-weight: 700; }
.k20-tier-iso {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  color: var(--k20-accent, #e89c4a);
}
.k20-price-stage {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
  border-radius: var(--k20-radius-sm, 4px);
}
.k20-price-main { display: flex; align-items: baseline; gap: 8px; }
.k20-price-val {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 12px rgba(245, 158, 11, 0.34);
  font-variant-numeric: tabular-nums;
}
.k20-price-orig {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 12px;
  color: var(--k20-sepia, #8f7965);
  text-decoration: line-through;
  font-variant-numeric: tabular-nums;
}
.k20-price-unit {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k20-text-muted, #b5a28f);
}
.k20-spec-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.k20-spec-item {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--k20-text, #f3e9dc);
}
.k20-spec-dot {
  width: 6px;
  height: 6px;
  border-radius: 1px;
  background: var(--k20-accent, #e89c4a);
  flex-shrink: 0;
}
.k20-cta-btn {
  appearance: none;
  width: 100%;
  padding: 10px 14px;
  background: linear-gradient(180deg, #e89c4a 0%, #c87b2d 100%);
  color: #161311;
  border: 1px solid #f5b96b;
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  cursor: pointer;
  box-shadow: 0 8px 20px -10px rgba(245, 158, 11, 0.55);
  transition: transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    filter 160ms ease;
}
.k20-cta-btn:hover { filter: brightness(1.06); }
.k20-cta-btn:active { transform: translateY(1.5px) scale(0.99); }
.k20-ticket-echo {
  min-height: 15px;
  text-align: center;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k20-halation, #f59e0b);
}
.k20-sku-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-sku-root *,
  .k20-sku-root *::before,
  .k20-sku-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export function PricingSkuCard({
  title,
  subtitle,
  skus = DEFAULT_SKUS,
  defaultSkuId = '500t',
  onOrder,
  className = '',
}: PricingSkuCardProps) {
  const [skuId, setSkuId] = useState<string>(defaultSkuId);
  const [receipt, setReceipt] = useState<string>('');
  const timerRef = useRef<number | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeSku = skus.find((s) => s.id === skuId) ?? skus[0];

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (skus.length === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = e.key === 'ArrowRight'
        ? (idx + 1) % skus.length
        : (idx - 1 + skus.length) % skus.length;
      const nextSku = skus[nextIdx];
      if (nextSku) {
        setSkuId(nextSku.id);
        btnRefs.current[nextIdx]?.focus();
      }
    }
  };

  const handleBuy = () => {
    if (!activeSku) return;
    setReceipt(`已生成工单 #${activeSku.ticketCode} ✓`);
    onOrder?.(activeSku);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setReceipt('');
      timerRef.current = null;
    }, 2200);
  };

  return (
    <div className={`k20-sku-root ${className}`.trim()} data-k20-pricing="">
      <style>{STYLES}</style>
      <div className="k20-sku-sprocket" aria-hidden="true" />

      <div className="k20-sku-body">
        <div className="k20-sku-head">
          <div className="k20-sku-meta">
            <span className="k20-sku-code">{subtitle ?? activeSku?.code}</span>
            <h3 className="k20-sku-title">{title ?? activeSku?.name}</h3>
          </div>
          <span
            className="k20-stamp-badge"
            data-recommended={activeSku?.recommended ? 'true' : 'false'}
          >
            {activeSku?.recommended ? '推荐 · 暗房首选' : '35MM LAB'}
          </span>
        </div>

        <div className="k20-sku-tiers" role="radiogroup" aria-label="选择 35mm 胶卷与冲扫套组">
          {skus.map((sku, idx) => (
            <button
              key={sku.id}
              ref={(node) => {
                btnRefs.current[idx] = node;
              }}
              type="button"
              role="radio"
              className="k20-tier-btn"
              aria-checked={sku.id === activeSku?.id}
              onClick={() => setSkuId(sku.id)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            >
              <span className="k20-tier-name">{sku.tabLabel}</span>
              <span className="k20-tier-iso">¥{sku.price}</span>
            </button>
          ))}
        </div>

        {activeSku && (
          <>
            <div className="k20-price-stage" aria-live="polite">
              <div className="k20-price-main">
                <span className="k20-price-val">¥{activeSku.price}</span>
                <span className="k20-price-orig">¥{activeSku.originalPrice}</span>
              </div>
              <span className="k20-price-unit">{activeSku.perRollNote}</span>
            </div>

            <ul className="k20-spec-list">
              {activeSku.specs.map((spec) => (
                <li key={spec} className="k20-spec-item">
                  <span className="k20-spec-dot" aria-hidden="true" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>

            <button type="button" className="k20-cta-btn" onClick={handleBuy}>
              加入暗房冲洗单 · ¥{activeSku.price}
            </button>
            <div className="k20-ticket-echo" role="status" aria-live="polite">
              {receipt}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PricingSkuCard;
