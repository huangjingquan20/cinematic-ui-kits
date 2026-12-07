import React, { useState } from 'react';

export interface PricingEdition {
  id: string;
  name: string;
  basePrice: number;
  caliber: string;
  caseMaterial: string;
  serial: string;
  recommended?: boolean;
}

export interface PricingStrap {
  id: string;
  name: string;
  swatch: string;
  delta: number;
}

export interface PricingSkuCardProps {
  editions?: PricingEdition[];
  straps?: PricingStrap[];
  defaultEditionId?: string;
  defaultStrapId?: string;
  onReserve?: (selection: { editionId: string; strapId: string; totalPrice: number }) => void;
  className?: string;
}

const DEFAULT_EDITIONS: PricingEdition[] = [
  {
    id: 'steel',
    name: '曜石精钢版',
    basePrice: 12800,
    caliber: 'AU-08S 自动上链 · 48H 动储',
    caseMaterial: '316L 黑曜微喷精钢',
    serial: '编号 NO. 088 / 300',
  },
  {
    id: 'gold',
    name: '18K 鎏金版',
    basePrice: 26800,
    caliber: 'AU-08G 黄金摆陀 · 72H 动储',
    caseMaterial: '18K 拉丝香槟鎏金',
    serial: '编号 NO. 019 / 088',
    recommended: true,
  },
  {
    id: 'tourbillon',
    name: '陀飞轮典藏',
    basePrice: 48800,
    caliber: 'AU-08T 飞行陀飞轮 · 96H 动储',
    caseMaterial: '18K 实金雕花与曜石珐琅',
    serial: '编号 NO. 003 / 012',
  },
];

const DEFAULT_STRAPS: PricingStrap[] = [
  { id: 'alligator', name: '曜石鳄鱼皮', swatch: '#141210', delta: 0 },
  { id: 'bracelet', name: '拉丝黑金链', swatch: 'linear-gradient(135deg,#24201b,#d4af37)', delta: 2400 },
  { id: 'velvet', name: '勃艮第丝绒', swatch: '#4b1d24', delta: 1200 },
];

const STYLES = `
.k08-pricing-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-gold-foil: linear-gradient(125deg, #9b7a24 0%, #f5e19a 36%, #d4af37 64%, #8b6919 100%);
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 470px;
  margin: 0 auto;
  padding: 10px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-pricing-stage, .k08-pricing-stage *, .k08-pricing-stage *::before, .k08-pricing-stage *::after { box-sizing: border-box; }
.k08-pricing-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-pricing { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 14px 15px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.54), inset 0 0 0 1px rgba(212, 175, 55, 0.15); }
.k08-pricing-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k08-pricing-kicker { display: block; font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; }
.k08-pricing-title { margin: 2px 0 1px; font-family: var(--k08-font-serif); font-size: 16px; font-weight: 600; color: var(--k08-text); letter-spacing: 0.03em; }
.k08-pricing-serial { font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 10px; color: var(--k08-muted); letter-spacing: 0.08em; }
.k08-pricing-crest { padding: 4px 10px; background: var(--k08-gold-foil); color: #0b0a09; font-family: var(--k08-font-serif); font-size: 10px; font-weight: 700; letter-spacing: 0.08em; flex-shrink: 0; clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px); }
.k08-pricing-crest.k08-is-subtle { background: rgba(212, 175, 55, 0.12); color: var(--k08-gold-soft); }
.k08-pricing-editions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 10px; }
.k08-pricing-ed { position: relative; appearance: none; border: 1px solid var(--k08-border); background: #13110e; color: var(--k08-text); padding: 8px 7px; border-radius: 2px; text-align: left; cursor: pointer; transition: border-color 320ms var(--k08-ease), background-color 320ms var(--k08-ease), box-shadow 320ms var(--k08-ease); }
.k08-pricing-ed:hover { border-color: rgba(212, 175, 55, 0.45); }
.k08-pricing-ed.k08-is-active { border-color: var(--k08-accent); background: rgba(212, 175, 55, 0.11); box-shadow: inset 0 0 0 1px rgba(243, 223, 155, 0.24); }
.k08-pricing-ed-top { display: flex; align-items: center; justify-content: space-between; gap: 3px; margin-bottom: 3px; }
.k08-pricing-ed-name { font-family: var(--k08-font-serif); font-size: 11.5px; font-weight: 600; color: var(--k08-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k08-pricing-rec { font-size: 9px; padding: 1px 4px; background: var(--k08-gold-foil); color: #0b0a09; font-weight: 700; border-radius: 1px; flex-shrink: 0; }
.k08-pricing-ed-price { display: block; font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 11px; color: var(--k08-gold-soft); }
.k08-pricing-straps { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; padding: 8px 0; border-top: 1px solid rgba(212, 175, 55, 0.16); border-bottom: 1px solid rgba(212, 175, 55, 0.16); margin-bottom: 10px; }
.k08-pricing-strap-lbl { font-size: 10px; letter-spacing: 0.14em; color: var(--k08-muted); }
.k08-pricing-strap-list { display: flex; flex-wrap: wrap; gap: 6px; }
.k08-pricing-strap { appearance: none; border: 1px solid var(--k08-border); background: #13110e; color: var(--k08-text); padding: 4px 8px; border-radius: 2px; font-size: 10.5px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: border-color 280ms var(--k08-ease), background-color 280ms var(--k08-ease); }
.k08-pricing-strap.k08-is-active { border-color: var(--k08-gold-soft); background: rgba(212, 175, 55, 0.12); color: var(--k08-gold-soft); }
.k08-pricing-swatch { width: 10px; height: 10px; border-radius: 50%; border: 1px solid rgba(243, 223, 155, 0.55); display: inline-block; }
.k08-pricing-strap-delta { font-variant-numeric: lining-nums tabular-nums; font-size: 9.5px; color: var(--k08-muted); }
.k08-pricing-summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.k08-pricing-total { font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 26px; font-weight: 600; color: var(--k08-gold-soft); letter-spacing: 0.02em; line-height: 1.1; animation: k08-price-glow 420ms var(--k08-ease); }
@keyframes k08-price-glow { 0% { opacity: 0.45; transform: translateY(3px); } 100% { opacity: 1; transform: translateY(0); } }
.k08-pricing-specs { text-align: right; font-size: 10.5px; color: var(--k08-muted); line-height: 1.45; }
.k08-pricing-specs strong { color: var(--k08-text); font-weight: 500; }
.k08-pricing-cta { position: relative; overflow: hidden; width: 100%; appearance: none; border: 0; background: var(--k08-gold-foil); color: #0b0a09; padding: 10px 14px; font-family: var(--k08-font-serif); font-size: 13px; font-weight: 700; letter-spacing: 0.08em; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px); transition: filter 320ms var(--k08-ease), background 320ms var(--k08-ease), color 320ms var(--k08-ease); }
.k08-pricing-cta:hover { filter: brightness(1.06); }
.k08-pricing-cta[aria-pressed="true"] { background: linear-gradient(165deg, #211c14 0%, #14110c 100%); color: var(--k08-gold-soft); box-shadow: inset 0 0 0 1px rgba(212, 175, 55, 0.55); }
.k08-pricing-note { margin: 7px 0 0; min-height: 15px; text-align: center; font-family: var(--k08-font-serif); font-size: 10.5px; color: var(--k08-accent); letter-spacing: 0.04em; }
@media (prefers-reduced-motion: reduce) {
  .k08-pricing-stage, .k08-pricing-stage *, .k08-pricing-stage *::before, .k08-pricing-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function PricingSkuCard({
  editions = DEFAULT_EDITIONS,
  straps = DEFAULT_STRAPS,
  defaultEditionId = 'gold',
  defaultStrapId = 'alligator',
  onReserve,
  className = '',
}: PricingSkuCardProps): React.ReactElement {
  const safeEditions = editions.length > 0 ? editions : DEFAULT_EDITIONS;
  const safeStraps = straps.length > 0 ? straps : DEFAULT_STRAPS;

  const [editionId, setEditionId] = useState<string>(
    safeEditions.some((e) => e.id === defaultEditionId) ? defaultEditionId : safeEditions[0].id
  );
  const [strapId, setStrapId] = useState<string>(
    safeStraps.some((s) => s.id === defaultStrapId) ? defaultStrapId : safeStraps[0].id
  );
  const [reserved, setReserved] = useState<boolean>(false);

  const activeEd = safeEditions.find((e) => e.id === editionId) || safeEditions[0];
  const activeStrap = safeStraps.find((s) => s.id === strapId) || safeStraps[0];
  const totalPrice = activeEd.basePrice + activeStrap.delta;

  const handleToggleReserve = () => {
    const next = !reserved;
    setReserved(next);
    if (next) {
      onReserve?.({ editionId: activeEd.id, strapId: activeStrap.id, totalPrice });
    }
  };

  return (
    <div className={['k08-stage', 'k08-pricing-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-pricing" aria-label="Maison Aurelia 高定腕表 SKU 选配">
        <header className="k08-pricing-head">
          <div>
            <span className="k08-pricing-kicker">MAISON AURELIA · CALIBRE AU-08</span>
            <h3 className="k08-pricing-title">曜金典藏系列</h3>
            <span className="k08-pricing-serial">{activeEd.serial}</span>
          </div>
          <span className={activeEd.recommended ? 'k08-pricing-crest' : 'k08-pricing-crest k08-is-subtle'}>
            {activeEd.recommended ? '◆ 推荐 · 藏家首选' : '◆ 限量定制配额'}
          </span>
        </header>

        <div className="k08-pricing-editions" role="radiogroup" aria-label="选择腕表版本">
          {safeEditions.map((ed) => {
            const active = ed.id === activeEd.id;
            return (
              <button
                key={ed.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={active ? 'k08-pricing-ed k08-is-active' : 'k08-pricing-ed'}
                onClick={() => {
                  setEditionId(ed.id);
                  setReserved(false);
                }}
              >
                <div className="k08-pricing-ed-top">
                  <span className="k08-pricing-ed-name">{ed.name}</span>
                  {ed.recommended ? <span className="k08-pricing-rec">推荐</span> : null}
                </div>
                <span className="k08-pricing-ed-price">¥{ed.basePrice.toLocaleString('en-US')}</span>
              </button>
            );
          })}
        </div>

        <div className="k08-pricing-straps" role="radiogroup" aria-label="选择表带材质">
          <span className="k08-pricing-strap-lbl">表带臻选</span>
          <div className="k08-pricing-strap-list">
            {safeStraps.map((strap) => {
              const active = strap.id === activeStrap.id;
              return (
                <button
                  key={strap.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={active ? 'k08-pricing-strap k08-is-active' : 'k08-pricing-strap'}
                  onClick={() => {
                    setStrapId(strap.id);
                    setReserved(false);
                  }}
                >
                  <span className="k08-pricing-swatch" style={{ background: strap.swatch }} aria-hidden="true" />
                  <span>{strap.name}</span>
                  <span className="k08-pricing-strap-delta">+¥{strap.delta.toLocaleString('en-US')}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="k08-pricing-summary" aria-live="polite">
          <span key={`${activeEd.id}-${activeStrap.id}`} className="k08-pricing-total">
            ¥{totalPrice.toLocaleString('en-US')}
          </span>
          <div className="k08-pricing-specs">
            <div>
              机芯：<strong>{activeEd.caliber}</strong>
            </div>
            <div>
              配置：
              <strong>
                {activeEd.caseMaterial} / {activeStrap.name}
              </strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="k08-pricing-cta"
          aria-pressed={reserved}
          onClick={handleToggleReserve}
        >
          <span>{reserved ? '✓ 已登记尊享预约 · 点击可调整配额' : '预约私人品鉴 · 锁定配额'}</span>
        </button>
        <p className="k08-pricing-note" aria-live="polite">
          {reserved
            ? '已登记尊享预约 · 专属席位已保留（日内瓦礼宾顾问将在 24 小时内致电）'
            : '日内瓦工坊直递 · 尊享终身礼宾校准'}
        </p>
      </section>
    </div>
  );
}

export default PricingSkuCard;
