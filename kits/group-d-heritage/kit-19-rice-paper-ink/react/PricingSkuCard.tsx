import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface SkuEdition {
  id: string;
  name: string;
  code: string;
  price: number;
  originalPrice: number;
  recommended?: boolean;
  specs: string[];
}

export interface SkuGlaze {
  id: string;
  name: string;
  label: string;
  code: string;
  swatch: string;
  delta: number;
}

export interface PricingSkuCardProps {
  title?: string;
  editions?: SkuEdition[];
  glazes?: SkuGlaze[];
  defaultEditionId?: string;
  defaultGlazeId?: string;
  onOrder?: (payload: { editionId: string; glazeId: string; price: number }) => void;
  className?: string;
}

const DEFAULT_EDITIONS: SkuEdition[] = [
  {
    id: 'solo',
    name: '独酌版',
    code: 'SOLO',
    price: 368,
    originalPrice: 428,
    recommended: false,
    specs: ['一壶二杯（手拉坯）', '胡桃木茶托', '宣纸手抄茶笺'],
  },
  {
    id: 'duo',
    name: '对饮礼盒',
    code: 'DUO',
    price: 688,
    originalPrice: 798,
    recommended: true,
    specs: ['一壶四杯加公道杯', '泾县宣纸题跋册', '桐木榫卯收藏箱'],
  },
  {
    id: 'master',
    name: '大师典藏',
    code: 'MST',
    price: 1280,
    originalPrice: 1520,
    recommended: false,
    specs: ['非遗传承人落款盖碗', '柴烧青瓷八件套', '编号朱砂收藏证书'],
  },
];

const DEFAULT_GLAZES: SkuGlaze[] = [
  { id: 'celadon', name: '粉青', label: '粉青釉', code: 'CEL', swatch: '#7e9689', delta: 0 },
  { id: 'moon', name: '月白', label: '月白釉', code: 'MOO', swatch: '#dfd9cc', delta: 40 },
  { id: 'ink', name: '铁胎墨', label: '铁胎墨', code: 'INK', swatch: '#3b3530', delta: 80 },
];

const STYLES = `
.k19-sku-root,
.k19-sku-root *,
.k19-sku-root *::before,
.k19-sku-root *::after {
  box-sizing: border-box;
}
.k19-sku-root {
  position: relative;
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  padding: 11px 14px 10px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.75), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-sku-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-sku-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k19-sku-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-sku-heading {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.k19-sku-kicker {
  font-family: var(--k19-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--k19-muted, #625950);
}
.k19-sku-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k19-text, #1c1917);
}
.k19-sku-corner {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.k19-sku-rec {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 7px;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.42);
  transform: rotate(-2.5deg);
  transition: opacity 200ms ease, transform 200ms ease;
}
.k19-sku-rec[data-visible="false"] {
  opacity: 0.35;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-muted, #625950);
  border-color: var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  box-shadow: none;
  transform: rotate(0deg);
}
.k19-sku-price-bar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.k19-sku-price-group {
  display: flex;
  align-items: baseline;
  gap: 7px;
}
.k19-sku-price {
  font-family: var(--k19-font-serif, "Songti SC", Georgia, serif);
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  color: var(--k19-accent, #b83227);
  font-variant-numeric: tabular-nums;
}
.k19-sku-orig {
  font-size: 12px;
  color: var(--k19-muted, #625950);
  text-decoration: line-through;
  font-variant-numeric: tabular-nums;
}
.k19-sku-tag {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-celadon, #4b6358);
  padding: 2px 6px;
  background: var(--k19-celadon-soft, rgba(75, 99, 88, 0.11));
  border-radius: 2px;
}
.k19-sku-editions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.k19-sku-ed-btn {
  appearance: none;
  padding: 7px 6px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-ink-mid, #3b3530);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-sm, 2px);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease;
}
.k19-sku-ed-btn:hover {
  border-color: var(--k19-text, #1c1917);
}
.k19-sku-ed-btn[aria-checked="true"] {
  background: var(--k19-text, #1c1917);
  color: var(--k19-surface, #fbf8f2);
  border-color: var(--k19-text, #1c1917);
}
.k19-sku-ed-name {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 12.5px;
  font-weight: 700;
}
.k19-sku-ed-sub {
  font-family: var(--k19-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  opacity: 0.78;
  font-variant-numeric: tabular-nums;
}
.k19-sku-glaze-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-sm, 2px);
}
.k19-sku-glaze-label {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-muted, #625950);
  flex-shrink: 0;
}
.k19-sku-glazes {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  justify-content: flex-end;
}
.k19-sku-glaze-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 6px 3px 5px;
  background: transparent;
  color: var(--k19-ink-mid, #3b3530);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-sm, 2px);
  font-size: 10.5px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 180ms ease, background-color 180ms ease;
}
.k19-sku-glaze-btn[aria-checked="true"] {
  border-color: var(--k19-accent, #b83227);
  background: var(--k19-seal-wash, rgba(184, 50, 39, 0.1));
  color: var(--k19-text, #1c1917);
  font-weight: 600;
}
.k19-sku-swatch {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1px solid rgba(28, 25, 23, 0.28);
  flex-shrink: 0;
}
.k19-sku-specs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.k19-sku-spec-item {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--k19-ink-mid, #3b3530);
}
.k19-sku-spec-mark {
  width: 5px;
  height: 5px;
  background: var(--k19-celadon, #4b6358);
  transform: rotate(45deg);
  flex-shrink: 0;
}
.k19-sku-cta {
  appearance: none;
  width: 100%;
  padding: 10px 14px;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: var(--k19-radius-md, 4px);
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(251, 248, 242, 0.3);
  transition: background-color 180ms ease, transform 160ms ease;
}
.k19-sku-cta:hover {
  background: var(--k19-accent-deep, #94251c);
}
.k19-sku-cta:active {
  transform: translateY(1.5px) scale(0.99);
}
.k19-sku-status {
  min-height: 16px;
  font-size: 11.5px;
  color: var(--k19-celadon, #4b6358);
  text-align: center;
  font-family: var(--k19-font-serif, "Songti SC", serif);
}
.k19-sku-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-sku-root *,
  .k19-sku-root *::before,
  .k19-sku-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

function formatRmb(amount: number): string {
  return `¥${amount.toLocaleString('zh-CN')}`;
}

export function PricingSkuCard({
  title = '寒山青瓷工夫茶具礼盒',
  editions = DEFAULT_EDITIONS,
  glazes = DEFAULT_GLAZES,
  defaultEditionId = 'duo',
  defaultGlazeId = 'celadon',
  onOrder,
  className = '',
}: PricingSkuCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-sku-${uid}`;
  const [editionId, setEditionId] = useState<string>(defaultEditionId);
  const [glazeId, setGlazeId] = useState<string>(defaultGlazeId);
  const [status, setStatus] = useState<string>('');
  const timerRef = useRef<number | null>(null);
  const edRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const glRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const edition = editions.find((e) => e.id === editionId) ?? editions[0];
  const glaze = glazes.find((g) => g.id === glazeId) ?? glazes[0];
  const total = (edition?.price ?? 0) + (glaze?.delta ?? 0);
  const totalOrig = (edition?.originalPrice ?? 0) + (glaze?.delta ?? 0);

  const handleEditionKey = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (editions.length === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = e.key === 'ArrowRight'
        ? (idx + 1) % editions.length
        : (idx - 1 + editions.length) % editions.length;
      const nextEdition = editions[nextIdx];
      if (nextEdition) {
        setEditionId(nextEdition.id);
        edRefs.current[nextIdx]?.focus();
      }
    }
  };

  const handleGlazeKey = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (glazes.length === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = e.key === 'ArrowRight'
        ? (idx + 1) % glazes.length
        : (idx - 1 + glazes.length) % glazes.length;
      const nextGlaze = glazes[nextIdx];
      if (nextGlaze) {
        setGlazeId(nextGlaze.id);
        glRefs.current[nextIdx]?.focus();
      }
    }
  };

  const handleOrder = () => {
    if (!edition || !glaze) return;
    setStatus(`已入匣 · 静候雅赏 ✓（${formatRmb(total)}）`);
    onOrder?.({ editionId: edition.id, glazeId: glaze.id, price: total });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('');
      timerRef.current = null;
    }, 2600);
  };

  return (
    <div className={`k19-sku-root ${className}`.trim()} data-k19-pricing="">
      <style>{STYLES}</style>
      <svg className="k19-sku-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-sku-wrap">
        <div className="k19-sku-top">
          <div className="k19-sku-heading">
            <span className="k19-sku-kicker">
              龙泉手作 · SY-{edition?.code}-{glaze?.code}
            </span>
            <h3 className="k19-sku-title">{title}</h3>
          </div>
          <div className="k19-sku-corner">
            <span className="k19-sku-rec" data-visible={edition?.recommended ? 'true' : 'false'}>
              {edition?.recommended ? '推荐' : '雅选'}
            </span>
          </div>
        </div>

        <div className="k19-sku-price-bar">
          <div className="k19-sku-price-group">
            <span className="k19-sku-price">{formatRmb(total)}</span>
            <span className="k19-sku-orig">{formatRmb(totalOrig)}</span>
          </div>
          <span className="k19-sku-tag">{glaze?.label} · 含礼匣</span>
        </div>

        <div className="k19-sku-editions" role="radiogroup" aria-label="选择套装规格">
          {editions.map((ed, idx) => (
            <button
              key={ed.id}
              ref={(node) => {
                edRefs.current[idx] = node;
              }}
              type="button"
              role="radio"
              className="k19-sku-ed-btn"
              aria-checked={ed.id === edition?.id}
              onClick={() => setEditionId(ed.id)}
              onKeyDown={(e) => handleEditionKey(idx, e)}
            >
              <span className="k19-sku-ed-name">{ed.name}</span>
              <span className="k19-sku-ed-sub">{formatRmb(ed.price)}</span>
            </button>
          ))}
        </div>

        <div className="k19-sku-glaze-row">
          <span className="k19-sku-glaze-label">窑变釉色</span>
          <div className="k19-sku-glazes" role="radiogroup" aria-label="选择釉色">
            {glazes.map((gl, idx) => (
              <button
                key={gl.id}
                ref={(node) => {
                  glRefs.current[idx] = node;
                }}
                type="button"
                role="radio"
                className="k19-sku-glaze-btn"
                aria-checked={gl.id === glaze?.id}
                onClick={() => setGlazeId(gl.id)}
                onKeyDown={(e) => handleGlazeKey(idx, e)}
              >
                <span className="k19-sku-swatch" style={{ background: gl.swatch }} aria-hidden="true" />
                <span>{gl.delta > 0 ? `${gl.name} +¥${gl.delta}` : gl.name}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="k19-sku-specs">
          {(edition?.specs ?? []).map((spec) => (
            <li key={spec} className="k19-sku-spec-item">
              <span className="k19-sku-spec-mark" aria-hidden="true" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>

        <button type="button" className="k19-sku-cta" onClick={handleOrder}>
          加入雅集匣 · {formatRmb(total)}
        </button>
        <div className="k19-sku-status" role="status" aria-live="polite">
          {status}
        </div>
      </div>
    </div>
  );
}

export default PricingSkuCard;
