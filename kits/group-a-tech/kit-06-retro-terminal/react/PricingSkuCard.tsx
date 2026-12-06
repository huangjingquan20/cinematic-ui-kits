import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface TermChassisTier {
  code: string;
  label: string;
  price: number;
  badge: string;
}

export interface TermBusAddon {
  code: string;
  shortLabel: string;
  delta: number;
}

export interface PricingSkuCardProps {
  scriptTitle?: string;
  tiers?: readonly TermChassisTier[];
  addons?: readonly TermBusAddon[];
  defaultTierIndex?: number;
  defaultAddonIndex?: number;
  className?: string;
  onCommitOrder?: (serial: string, totalRmb: number) => void;
}

const DEFAULT_TIERS: readonly TermChassisTier[] = [
  { code: 'MINI', label: 'TTY-MINI 便携终端', price: 1880, badge: '[ 便携终端 ]' },
  { code: 'RACK', label: 'VT-906 机架主机 (推荐)', price: 3680, badge: '[★ 推荐 · 经典机架]' },
  { code: 'DUAL', label: 'KRNL-X2 双联主控', price: 6480, badge: '[ 集群主控 ]' }
];

const DEFAULT_ADDONS: readonly TermBusAddon[] = [
  { code: 'P1', shortLabel: 'P1 绿磷 +¥0', delta: 0 },
  { code: 'P31', shortLabel: 'P31 快衰 +¥320', delta: 320 },
  { code: 'RS2', shortLabel: '双串口卡 +¥580', delta: 580 }
];

const FALLBACK_TIER: TermChassisTier = {
  code: 'RACK',
  label: 'VT-906 机架主机 (推荐)',
  price: 3680,
  badge: '[★ 推荐 · 经典机架]'
};

const FALLBACK_ADDON: TermBusAddon = { code: 'P1', shortLabel: 'P1 绿磷 +¥0', delta: 0 };

function fmtCurrency(val: number): string {
  return `¥${String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

const ORDER_CSS = `
.k06-bus-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 13px;
  border-radius: 2px;
  background-color: var(--k06-surface, #0b160c);
  background-image: repeating-linear-gradient(
    0deg,
    rgba(57, 255, 20, 0.032) 0px,
    rgba(57, 255, 20, 0.032) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.7), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-bus-root, .k06-bus-root *, .k06-bus-root *::before, .k06-bus-root *::after { box-sizing: border-box; }
.k06-bus-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px dashed var(--k06-border, #19381d); }
.k06-bus-script { font-size: 12px; font-weight: 700; color: var(--k06-accent, #39ff14); text-shadow: 0 0 6px rgba(57, 255, 20, 0.3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-bus-rec { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); font-size: 10.5px; font-weight: 800; padding: 2px 7px; white-space: nowrap; flex-shrink: 0; }
.k06-bus-summary { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 9px 0; border-bottom: 1px dashed var(--k06-border, #19381d); }
.k06-bus-total { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--k06-text, #dcfce2); }
.k06-bus-serial { font-size: 10.5px; color: var(--k06-accent-alt, #ffb000); white-space: nowrap; }
.k06-bus-sec { margin-top: 9px; font-size: 10px; color: var(--k06-muted, #7ec989); letter-spacing: 0.04em; }
.k06-bus-rows { display: flex; flex-direction: column; gap: 4px; margin-top: 5px; }
.k06-bus-row {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-bg, #050a05);
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 11px;
  padding: 6px 8px;
  border-radius: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
}
.k06-bus-row:hover { color: var(--k06-text, #dcfce2); border-color: var(--k06-phosphor-dim, #1db954); }
.k06-bus-row[aria-checked="true"] { background: var(--k06-surface-2, #102112); border-color: var(--k06-accent, #39ff14); color: var(--k06-text, #dcfce2); }
.k06-bus-row-l { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.k06-bus-row-r { color: var(--k06-accent, #39ff14); font-weight: 700; flex-shrink: 0; white-space: nowrap; }
.k06-bus-upgrades { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; margin-top: 5px; }
.k06-bus-up {
  appearance: none;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-bg, #050a05);
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 10.5px;
  padding: 6px 5px;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}
.k06-bus-up[aria-checked="true"] { border-color: var(--k06-accent-alt, #ffb000); color: var(--k06-accent-alt, #ffb000); background: var(--k06-surface-2, #102112); }
.k06-bus-cta {
  appearance: none;
  margin-top: 10px;
  width: 100%;
  border: 1px solid var(--k06-accent, #39ff14);
  background: var(--k06-accent, #39ff14);
  color: var(--k06-bg, #050a05);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  padding: 8px 10px;
  border-radius: 0;
  cursor: pointer;
  box-shadow: 0 3px 0 #155c1e;
}
.k06-bus-cta:hover { background: #6aff4d; }
.k06-bus-cta:active { transform: translateY(2px); box-shadow: 0 1px 0 #155c1e; }
.k06-bus-po { margin-top: 8px; font-size: 10px; color: var(--k06-muted, #7ec989); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-bus-row:focus-visible, .k06-bus-up:focus-visible, .k06-bus-cta:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k06-bus-root, .k06-bus-root *, .k06-bus-root *::before, .k06-bus-root *::after {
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
  scriptTitle = './ORDER.SH --RACK-REQUISITION',
  tiers = DEFAULT_TIERS,
  addons = DEFAULT_ADDONS,
  defaultTierIndex = 1,
  defaultAddonIndex = 0,
  className = '',
  onCommitOrder
}: PricingSkuCardProps) {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const safeAddons = addons.length > 0 ? addons : DEFAULT_ADDONS;

  const [tierIdx, setTierIdx] = useState<number>(() => Math.max(0, Math.min(defaultTierIndex, safeTiers.length - 1)));
  const [addonIdx, setAddonIdx] = useState<number>(() => Math.max(0, Math.min(defaultAddonIndex, safeAddons.length - 1)));
  const [poSeq, setPoSeq] = useState<number>(8400);
  const [receipt, setReceipt] = useState<string>('READY :: 附出厂 RS-232 线束与 5 年阴极射线管质保');

  const tierRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const addonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeTierIdx = Math.max(0, Math.min(tierIdx, safeTiers.length - 1));
  const safeAddonIdx = Math.max(0, Math.min(addonIdx, safeAddons.length - 1));
  const tier = safeTiers[safeTierIdx] ?? FALLBACK_TIER;
  const addon = safeAddons[safeAddonIdx] ?? FALLBACK_ADDON;

  const total = tier.price + addon.delta;
  const rmb = fmtCurrency(total);
  const serial = `VT06-${tier.code}-${addon.code}`;

  const moveRadio = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
    len: number,
    setter: (v: number) => void,
    refs: Array<HTMLButtonElement | null>
  ) => {
    let next = idx;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      next = (idx + 1) % len;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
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
    setter(next);
    refs[next]?.focus({ preventScroll: true });
  };

  return (
    <>
      <style>{ORDER_CSS}</style>
      <section className={`k06-bus-root${className ? ` ${className}` : ''}`} aria-label="复古终端机架硬件选配单">
        <div className="k06-bus-head">
          <span className="k06-bus-script">{scriptTitle}</span>
          <span className="k06-bus-rec">{tier.badge}</span>
        </div>

        <div className="k06-bus-summary">
          <span className="k06-bus-total">TOTAL: {rmb}</span>
          <span className="k06-bus-serial">{serial}</span>
        </div>

        <div className="k06-bus-sec">-- CHASSIS TIER (选定终端主机型号) --</div>
        <div className="k06-bus-rows" role="radiogroup" aria-label="终端主机型号">
          {safeTiers.map((t, idx) => {
            const checked = idx === safeTierIdx;
            return (
              <button
                key={t.code}
                type="button"
                ref={(el) => {
                  tierRefs.current[idx] = el;
                }}
                className="k06-bus-row"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setTierIdx(idx)}
                onKeyDown={(e) => moveRadio(e, idx, safeTiers.length, setTierIdx, tierRefs.current)}
              >
                <span className="k06-bus-row-l">
                  {checked ? '[x] ' : '[ ] '}
                  {t.label}
                </span>
                <span className="k06-bus-row-r">{fmtCurrency(t.price)}</span>
              </button>
            );
          })}
        </div>

        <div className="k06-bus-sec">-- CRT TUBE / BUS ADD-ON (荧光管与总线升级) --</div>
        <div className="k06-bus-upgrades" role="radiogroup" aria-label="荧光管与总线升级">
          {safeAddons.map((u, idx) => {
            const checked = idx === safeAddonIdx;
            return (
              <button
                key={u.code}
                type="button"
                ref={(el) => {
                  addonRefs.current[idx] = el;
                }}
                className="k06-bus-up"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setAddonIdx(idx)}
                onKeyDown={(e) => moveRadio(e, idx, safeAddons.length, setAddonIdx, addonRefs.current)}
              >
                {u.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="k06-bus-cta"
          onClick={() => {
            const nextPo = poSeq + 1;
            setPoSeq(nextPo);
            setReceipt(`[OK] PO#${nextPo} QUEUED :: ${serial} (${rmb})`);
            onCommitOrder?.(serial, total);
          }}
        >
          [ &gt; COMMIT_ORDER · {rmb} ]
        </button>

        <div className="k06-bus-po" aria-live="polite">
          {receipt}
        </div>
      </section>
    </>
  );
}

export default PricingSkuCard;
