import { useState } from 'react';

export type AcousticEditionKey = 'monitor' | 'tube' | 'vinyl';
export type VacuumTubeKey = 'el34' | 'kt88' | '300b';

export interface PricingSkuCardProps {
  initialEdition?: AcousticEditionKey;
  initialTube?: VacuumTubeKey;
  className?: string;
  onReserve?: (payload: { edition: AcousticEditionKey; tube: VacuumTubeKey; totalRmb: number }) => void;
}

interface EditionSpec {
  key: AcousticEditionKey;
  name: string;
  sub: string;
  base: number;
  wood: string;
  warranty: string;
  recommended?: boolean;
}

interface TubeSpec {
  key: VacuumTubeKey;
  label: string;
  deltaLabel: string;
  delta: number;
  watt: string;
  tone: string;
}

const EDITIONS: readonly EditionSpec[] = [
  { key: 'monitor', name: '书架监听', sub: '6.5" 纸盆二分频', base: 6480, wood: '北美黑胡桃', warranty: '3 年整机保' },
  { key: 'tube', name: '胆机套装', sub: '合并胆机 + 书架箱', base: 12800, wood: '22mm 实木胡桃', warranty: '5 年整机保', recommended: true },
  { key: 'vinyl', name: '黑胶参考级', sub: '唱盘 + 分体胆放', base: 24600, wood: '琴漆胡桃 + 实铜', warranty: '终身调音保' },
];

const TUBES: readonly TubeSpec[] = [
  { key: 'el34', label: 'EL34', deltaLabel: '标配', delta: 0, watt: '2×28W · 纯甲类', tone: '温润人声中频' },
  { key: 'kt88', label: 'KT88', deltaLabel: '+¥1,600', delta: 1600, watt: '2×45W · 强力推挽', tone: '宽阔动态低频' },
  { key: '300b', label: '300B', deltaLabel: '+¥4,200', delta: 4200, watt: '2×12W · 直热单端', tone: '殿堂级偶次谐波' },
];

const STYLES = `
.k22-sku-root,
.k22-sku-root *,
.k22-sku-root *::before,
.k22-sku-root *::after {
  box-sizing: border-box;
}
.k22-sku-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 15px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.028) 0,
      rgba(212, 168, 83, 0.028) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #312219 0%, #1c130e 65%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 18px 36px rgba(10, 6, 3, 0.56), inset 0 1px 0 rgba(239, 208, 141, 0.18);
  overflow: hidden;
  overflow: clip;
}
.k22-sku-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding-bottom: 10px; margin-bottom: 11px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); }
.k22-sku-brand { min-width: 0; }
.k22-sku-kicker { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; letter-spacing: 0.09em; color: var(--k22-accent, #d4a853); margin-bottom: 2px; }
.k22-sku-title { margin: 0; font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 16px; font-weight: 700; color: var(--k22-text, #f5ecdf); }
.k22-sku-plaque { text-align: right; padding: 5px 9px; border-radius: 6px; background: linear-gradient(180deg, #f3e4c2, #dfc28a); border: 1px solid #966c23; color: #1c120a; flex-shrink: 0; }
.k22-sku-price { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 19px; font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums; white-space: nowrap; }
.k22-sku-watt { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; color: #4f3615; white-space: nowrap; }
.k22-sku-label { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; letter-spacing: 0.06em; color: var(--k22-text-muted, #c2ab8f); margin-bottom: 6px; }
.k22-sku-editions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 10px; }
.k22-sku-card {
  position: relative;
  appearance: none;
  width: 100%;
  min-width: 0;
  text-align: left;
  padding: 9px 7px;
  border-radius: 7px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28));
  color: var(--k22-text-muted, #c2ab8f);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k22-sku-card:hover { border-color: var(--k22-accent, #d4a853); color: var(--k22-text, #f5ecdf); }
.k22-sku-card[aria-checked="true"] {
  background: linear-gradient(180deg, rgba(212, 168, 83, 0.2), rgba(42, 29, 22, 0.94));
  border-color: var(--k22-accent-bright, #efd08d);
  color: var(--k22-text, #f5ecdf);
}
.k22-sku-medal {
  position: absolute;
  top: -1px;
  right: 6px;
  padding: 1px 6px 2px;
  border-radius: 0 0 5px 5px;
  background: linear-gradient(180deg, #f3d796, #bd8b30);
  color: #1c1209;
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 9px;
  font-weight: 800;
}
.k22-sku-card-name { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k22-sku-card-sub { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k22-sku-tubes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 10px; }
.k22-sku-tube {
  appearance: none;
  min-width: 0;
  padding: 6px;
  border-radius: 6px;
  background: #231812;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28));
  color: var(--k22-text-muted, #c2ab8f);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.k22-sku-tube[aria-checked="true"] { background: rgba(245, 158, 11, 0.18); border-color: var(--k22-amber, #f59e0b); color: var(--k22-accent-bright, #efd08d); font-weight: 700; }
.k22-sku-specs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 11px; }
.k22-sku-spec { padding: 6px 7px; border-radius: 6px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.22)); min-width: 0; }
.k22-sku-spec-k { display: block; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k22-text-muted, #c2ab8f); }
.k22-sku-spec-v { display: block; font-size: 11px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k22-sku-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k22-sku-cta {
  appearance: none;
  flex: 1 1 auto;
  border: 1px solid #f2d798;
  border-radius: 7px;
  background: linear-gradient(180deg, #ecd08d 0%, #c8973a 56%, #a87b29 100%);
  color: #1c1209;
  padding: 9px 12px;
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
}
.k22-sku-cta:hover { filter: brightness(1.07); }
.k22-sku-note { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-amber, #f59e0b); white-space: nowrap; flex-shrink: 0; }
.k22-sku-root button:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
@media (max-width: 390px) {
  .k22-sku-root { padding: 11px; }
  .k22-sku-card { padding-top: 17px; }
  .k22-sku-price { font-size: 17px; }
  .k22-sku-tube { font-size: 9.5px; padding: 5px 4px; }
  .k22-sku-foot { flex-direction: column; align-items: stretch; }
  .k22-sku-note { text-align: center; }
}
@media (prefers-reduced-motion: reduce) {
  .k22-sku-root *,
  .k22-sku-root *::before,
  .k22-sku-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

const DEFAULT_EDITION: EditionSpec = {
  key: 'tube',
  name: '胆机套装',
  sub: '合并胆机 + 书架箱',
  base: 12800,
  wood: '22mm 实木胡桃',
  warranty: '5 年整机保',
  recommended: true,
};

const DEFAULT_TUBE: TubeSpec = {
  key: 'el34',
  label: 'EL34',
  deltaLabel: '标配',
  delta: 0,
  watt: '2×28W · 纯甲类',
  tone: '温润人声中频',
};

export function PricingSkuCard({
  initialEdition = 'tube',
  initialTube = 'el34',
  className = '',
  onReserve,
}: PricingSkuCardProps = {}) {
  const [editionKey, setEditionKey] = useState<AcousticEditionKey>(initialEdition);
  const [tubeKey, setTubeKey] = useState<VacuumTubeKey>(initialTube);
  const [reserveNote, setReserveNote] = useState<{ count: number; tubeLabel: string } | null>(null);

  const activeEd = EDITIONS.find((e) => e.key === editionKey) ?? DEFAULT_EDITION;
  const activeTube = TUBES.find((t) => t.key === tubeKey) ?? DEFAULT_TUBE;
  const total = activeEd.base + activeTube.delta;

  const handleReserve = () => {
    const next = (reserveNote?.count ?? 0) + 1;
    setReserveNote({ count: next, tubeLabel: activeTube.label });
    onReserve?.({ edition: activeEd.key, tube: activeTube.key, totalRmb: total });
  };

  return (
    <div className={`k22-sku-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-sku-head">
        <div className="k22-sku-brand">
          <div className="k22-sku-kicker">KRONEN ATELIER · BESPOKE HI-FI</div>
          <h3 className="k22-sku-title">胡桃木黄铜声学系统选配</h3>
        </div>
        <div className="k22-sku-plaque" aria-live="polite">
          <div className="k22-sku-price">¥{total.toLocaleString('en-US')}</div>
          <div className="k22-sku-watt">{activeTube.watt}</div>
        </div>
      </div>

      <div className="k22-sku-label">声学版本 EDITION</div>
      <div className="k22-sku-editions" role="radiogroup" aria-label="声学套装版本">
        {EDITIONS.map((ed) => (
          <button
            key={ed.key}
            type="button"
            className="k22-sku-card"
            role="radio"
            aria-checked={editionKey === ed.key}
            onClick={() => setEditionKey(ed.key)}
          >
            {ed.recommended && <span className="k22-sku-medal">推荐</span>}
            <span className="k22-sku-card-name">{ed.name}</span>
            <span className="k22-sku-card-sub">{ed.sub}</span>
          </button>
        ))}
      </div>

      <div className="k22-sku-label">真空管搭配 VACUUM TUBE</div>
      <div className="k22-sku-tubes" role="radiogroup" aria-label="真空管选配">
        {TUBES.map((tb) => (
          <button
            key={tb.key}
            type="button"
            className="k22-sku-tube"
            role="radio"
            aria-checked={tubeKey === tb.key}
            onClick={() => setTubeKey(tb.key)}
          >
            <span>{tb.label}</span>
            <span>{tb.deltaLabel}</span>
          </button>
        ))}
      </div>

      <div className="k22-sku-specs">
        <div className="k22-sku-spec">
          <span className="k22-sku-spec-k">音色取向</span>
          <span className="k22-sku-spec-v">{activeTube.tone}</span>
        </div>
        <div className="k22-sku-spec">
          <span className="k22-sku-spec-k">箱体木料</span>
          <span className="k22-sku-spec-v">{activeEd.wood}</span>
        </div>
        <div className="k22-sku-spec">
          <span className="k22-sku-spec-k">质保年限</span>
          <span className="k22-sku-spec-v">{activeEd.warranty}</span>
        </div>
      </div>

      <div className="k22-sku-foot">
        <button type="button" className="k22-sku-cta" onClick={handleReserve}>
          预订私人试听机位
        </button>
        <span className="k22-sku-note" aria-live="polite">
          {reserveNote ? `已登记 #${String(reserveNote.count).padStart(2, '0')} · ${reserveNote.tubeLabel}` : '现货工坊手工装配'}
        </span>
      </div>
    </div>
  );
}

export default PricingSkuCard;
