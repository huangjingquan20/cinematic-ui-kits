import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export type CandyPackKey = 'p6' | 'p12' | 'p24';

export interface PricingSkuCardProps {
  title?: string;
  initialPack?: CandyPackKey;
  className?: string;
  onLockOrder?: (payload: { pack: CandyPackKey; mix: string; couponApplied: boolean; total: number }) => void;
}

const PACKS: Record<CandyPackKey, { label: string; shortLabel: string; cans: number; price: number; perks: string[] }> = {
  p6: {
    label: '6 罐尝鲜',
    shortLabel: '6 罐尝鲜',
    cans: 6,
    price: 59,
    perks: ['330mL × 6 罐便携尝鲜盒', '下单即赠气泡开罐器 1 枚'],
  },
  p12: {
    label: '12 罐拼箱',
    shortLabel: '12 罐 · 推荐',
    cans: 12,
    price: 108,
    perks: ['330mL × 12 罐冰袋冷链直发', '随箱赠送限定多巴胺贴纸 1 套'],
  },
  p24: {
    label: '24 罐囤货',
    shortLabel: '24 罐囤货',
    cans: 24,
    price: 198,
    perks: ['330mL × 24 罐聚会囤货双箱', '享买 2 送 1 同款青柠体验装'],
  },
};

const PACK_KEYS: CandyPackKey[] = ['p6', 'p12', 'p24'];
const MIXES = ['招牌混拼', '全莓爆珠', '青柠爽口'];

const STYLES = `
.k16-sku-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 430px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
[data-canvas-theme="dark"] .k16-sku-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-sku-stage *, .k16-sku-stage *::before, .k16-sku-stage *::after { box-sizing: border-box; }
.k16-sku-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.k16-sku-title { margin: 0; font-size: 15.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-sku-sub { margin: 2px 0 0; font-size: 11.5px; font-weight: 600; color: var(--k16-muted, #6d4764); }
.k16-sku-rec { padding: 4px 10px; border-radius: 999px; background: var(--k16-lemon, #ffe047); color: var(--k16-text, #2a0f24); font-size: 11px; font-weight: 900; flex-shrink: 0; box-shadow: 0 3px 0 var(--k16-lemon-lip, #d4b000); }
.k16-sku-pricewrap { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.k16-sku-price { font-size: 28px; font-weight: 900; color: var(--k16-accent-deep, #c4126b); font-variant-numeric: tabular-nums; line-height: 1; }
.k16-sku-unit { padding: 3px 8px; border-radius: 999px; background: var(--k16-mint, #6ef2c4); color: var(--k16-text, #2a0f24); font-size: 11px; font-weight: 900; font-variant-numeric: tabular-nums; }
.k16-sku-packs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k16-sku-pack {
  appearance: none;
  border: 2px solid var(--k16-border, #f5b8d9);
  padding: 8px 5px;
  border-radius: 16px;
  background: var(--k16-surface, #fffbfd);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  box-shadow: 0 3px 0 #f4bcd9;
  transition: transform 220ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), border-color 180ms ease;
}
.k16-sku-pack:active { transform: translateY(2px) scale(0.96); }
.k16-sku-pack[aria-checked="true"] { background: var(--k16-tray, #ffe9f4); border-color: var(--k16-accent-deep, #c4126b); box-shadow: 0 3px 0 var(--k16-accent-deep, #c4126b); }
.k16-sku-pack:focus-visible, .k16-sku-mix:focus-visible, .k16-sku-coupon:focus-visible, .k16-sku-cta:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-sku-pname { font-size: 11.5px; font-weight: 900; }
.k16-sku-pnum { font-size: 12px; font-weight: 900; color: var(--k16-accent-deep, #c4126b); font-variant-numeric: tabular-nums; }
.k16-sku-mixrow { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.k16-sku-mixes { display: inline-flex; gap: 5px; flex-wrap: wrap; }
.k16-sku-mix {
  appearance: none;
  border: 1.5px solid var(--k16-border, #f5b8d9);
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--k16-surface, #fffbfd);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}
.k16-sku-mix[aria-checked="true"] { background: var(--k16-grape, #7c2ae8); border-color: var(--k16-grape-lip, #5516ad); color: #ffffff; }
.k16-sku-coupon {
  appearance: none;
  border: 1.5px solid #e6c300;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--k16-lemon, #ffe047);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
}
.k16-sku-coupon[aria-pressed="true"] { background: var(--k16-accent, #ff3d9a); border-color: #c4126b; color: var(--k16-accent-ink, #2a0f24); }
.k16-sku-perks { margin: 0; padding: 9px 12px; list-style: none; border-radius: 16px; background: var(--k16-tray, #ffe9f4); display: flex; flex-direction: column; gap: 4px; }
.k16-sku-perk { font-size: 11.5px; font-weight: 700; color: var(--k16-text, #2a0f24); display: flex; align-items: center; gap: 6px; }
.k16-sku-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--k16-accent-deep, #c4126b); flex-shrink: 0; }
.k16-sku-cta {
  position: relative;
  appearance: none;
  border: 0;
  width: 100%;
  padding: 12px 14px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 5px 0 #7b0741, 0 10px 18px rgba(196, 18, 107, 0.24);
  transition: transform 240ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
.k16-sku-cta:hover { transform: translateY(-1px); }
.k16-sku-cta:active { transform: translateY(2px) scale(0.97); }
.k16-sku-note { font-size: 11.5px; font-weight: 700; color: var(--k16-muted, #6d4764); text-align: center; min-height: 16px; }
@media (max-width: 420px) {
  .k16-sku-stage { padding: 13px; border-radius: 20px; }
  .k16-sku-price { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-sku-stage, .k16-sku-stage *, .k16-sku-stage *::before, .k16-sku-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

const DEFAULT_NOTE = '破损漏气拍照即赔 · 24h 发出';
const WARN_NOTE = '6 罐装未满 ¥99，切换 12 罐立享减 ¥10！';

export function PricingSkuCard({
  title = 'FIZZPOP 爆珠气泡汽水箱',
  initialPack = 'p12',
  className = '',
  onLockOrder,
}: PricingSkuCardProps) {
  const [pack, setPack] = useState<CandyPackKey>(initialPack);
  const [mix, setMix] = useState('招牌混拼');
  const [useCoupon, setUseCoupon] = useState(false);
  const [note, setNote] = useState(DEFAULT_NOTE);
  const packRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mixRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const item = PACKS[pack];
  const eligible = item.price >= 99;
  const couponApplied = useCoupon && eligible;
  const total = item.price - (couponApplied ? 10 : 0);
  const perCan = (total / item.cans).toFixed(1);

  const selectPack = (nextPack: CandyPackKey) => {
    setPack(nextPack);
    if (PACKS[nextPack].price >= 99) {
      setNote((prev) => (prev === WARN_NOTE ? DEFAULT_NOTE : prev));
    }
  };

  const handlePackKey = (idx: number, ev: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (idx + 1) % PACK_KEYS.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (idx - 1 + PACK_KEYS.length) % PACK_KEYS.length;
    if (next >= 0) {
      ev.preventDefault();
      const nextPack = PACK_KEYS[next];
      if (nextPack) selectPack(nextPack);
      packRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleMixKey = (idx: number, ev: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (idx + 1) % MIXES.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (idx - 1 + MIXES.length) % MIXES.length;
    if (next >= 0) {
      ev.preventDefault();
      const nextMix = MIXES[next];
      if (nextMix) setMix(nextMix);
      mixRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <div className={`k16-sku-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k16-sku-head">
        <div>
          <h3 className="k16-sku-title">{title}</h3>
          <p className="k16-sku-sub">
            {`${item.label} · ${mix}${couponApplied ? ' · 已用满99减10券' : ''}`}
          </p>
        </div>
        <span className="k16-sku-rec">快闪推荐</span>
      </div>

      <div className="k16-sku-pricewrap" aria-live="polite">
        <span className="k16-sku-price">{`¥${total}`}</span>
        <span className="k16-sku-unit">{`折合 ¥${perCan}/罐`}</span>
      </div>

      <div className="k16-sku-packs" role="radiogroup" aria-label="气泡水规格箱型">
        {PACK_KEYS.map((key, idx) => (
          <button
            key={key}
            ref={(el) => {
              packRefs.current[idx] = el;
            }}
            type="button"
            className="k16-sku-pack"
            role="radio"
            aria-checked={pack === key}
            tabIndex={pack === key ? 0 : -1}
            onClick={() => selectPack(key)}
            onKeyDown={(ev) => handlePackKey(idx, ev)}
          >
            <span className="k16-sku-pname">{PACKS[key].shortLabel}</span>
            <span className="k16-sku-pnum">{`¥${PACKS[key].price}`}</span>
          </button>
        ))}
      </div>

      <div className="k16-sku-mixrow">
        <div className="k16-sku-mixes" role="radiogroup" aria-label="口味拼箱组合">
          {MIXES.map((name, idx) => (
            <button
              key={name}
              ref={(el) => {
                mixRefs.current[idx] = el;
              }}
              type="button"
              className="k16-sku-mix"
              role="radio"
              aria-checked={mix === name}
              tabIndex={mix === name ? 0 : -1}
              onClick={() => setMix(name)}
              onKeyDown={(ev) => handleMixKey(idx, ev)}
            >
              {name}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="k16-sku-coupon"
          aria-pressed={couponApplied}
          onClick={() => {
            if (!eligible) {
              setNote(WARN_NOTE);
              return;
            }
            setUseCoupon((prev) => !prev);
          }}
        >
          {!eligible ? '满99可用券' : couponApplied ? '已减 ¥10' : '满99减10'}
        </button>
      </div>

      <ul className="k16-sku-perks">
        {item.perks.map((perk) => (
          <li key={perk} className="k16-sku-perk">
            <span className="k16-sku-dot" aria-hidden="true" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="k16-sku-cta"
        onClick={() => {
          setNote(`已锁单：${item.label}（${mix}）¥${total}`);
          if (onLockOrder) onLockOrder({ pack, mix, couponApplied, total });
        }}
      >
        {`立刻锁价抢购 · ¥${total}`}
      </button>

      <div className="k16-sku-note" aria-live="polite">
        {note}
      </div>
    </div>
  );
}

export default PricingSkuCard;
