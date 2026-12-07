import { useEffect, useRef, useState } from 'react';

export interface PrintFormatOption {
  id: string;
  shortName: string;
  fullName: string;
  price: number;
  recommended?: boolean;
}

export interface PaperMountOption {
  id: string;
  label: string;
  delta: number;
}

export interface PricingSkuCardProps {
  editionCode?: string;
  title?: string;
  formats?: PrintFormatOption[];
  mounts?: PaperMountOption[];
  defaultFormatIndex?: number;
  defaultMountIndex?: number;
  onReserve?: (selection: { format: PrintFormatOption; mount: PaperMountOption; total: number }) => void;
}

const DEFAULT_FORMATS: PrintFormatOption[] = [
  { id: '8x10', shortName: '8×10" 接触样片', fullName: '8×10" 接触样片', price: 420 },
  { id: '16x20', shortName: '16×20" 展览版', fullName: '16×20" 展览银盐版', price: 1280, recommended: true },
  { id: '24x30', shortName: '24×30" 收藏幅', fullName: '24×30" 收藏大画幅', price: 3200 },
];

const DEFAULT_MOUNTS: PaperMountOption[] = [
  { id: 'glossy', label: '硫酸钡亮面', delta: 0 },
  { id: 'selenium', label: '硒调色哑光', delta: 220 },
  { id: 'alu', label: '黑铝无酸装裱', delta: 580 },
];

const STYLES = `
.k12-order-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-order-root *, .k12-order-root *::before, .k12-order-root *::after {
  box-sizing: border-box;
}
.k12-order-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--k12-accent, #111111);
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k12-order-code {
  display: block;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k12-muted, #52524e);
}
.k12-order-title {
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--k12-accent, #111111);
}
.k12-order-total-box { text-align: right; }
.k12-order-total {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 22px;
  font-weight: 700;
  color: var(--k12-accent, #111111);
  line-height: 1.1;
}
.k12-order-serial {
  display: block;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k12-muted, #52524e);
}
.k12-order-cols {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}
.k12-order-col-label {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k12-muted, #52524e);
  margin-bottom: 6px;
}
.k12-order-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k12-order-opt {
  appearance: none;
  position: relative;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--k12-border, #d0d0ca);
  border-radius: 0;
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-text, #151514);
  font-family: inherit;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  cursor: pointer;
  min-width: 0;
  transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
}
.k12-order-opt:hover { border-color: var(--k12-accent, #111111); }
.k12-order-opt[aria-pressed='true'] {
  background-color: var(--k12-accent, #111111);
  border-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-order-opt:focus-visible, .k12-order-submit:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-order-opt-main {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font-size: 12px;
  font-weight: 600;
}
.k12-order-rec {
  padding: 1px 5px;
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 9px;
  font-weight: 700;
  flex-shrink: 0;
}
.k12-order-opt[aria-pressed='true'] .k12-order-rec {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
}
.k12-order-opt-price {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  flex-shrink: 0;
}
.k12-order-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--k12-border, #d0d0ca);
  flex-wrap: wrap;
}
.k12-order-spec {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k12-muted, #52524e);
}
.k12-order-submit {
  appearance: none;
  padding: 8px 16px;
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}
.k12-order-submit:hover {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
}
.k12-order-submit:active { transform: translateY(1px); }
@media (max-width: 440px) {
  .k12-order-root { padding: 10px; }
  .k12-order-cols { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-order-root *, .k12-order-root *::before, .k12-order-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampOpt(raw: number | undefined, len: number, fallback: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return Math.min(Math.max(0, fallback), len - 1);
  }
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

function cleanYen(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

export function PricingSkuCard({
  editionCode = 'ARCHIVAL EDITION SHEET · ED. 04/25',
  title = '手工银盐签名版画',
  formats,
  mounts,
  defaultFormatIndex = 1,
  defaultMountIndex = 0,
  onReserve,
}: PricingSkuCardProps = {}) {
  const safeFormats = formats && formats.length > 0 ? formats : DEFAULT_FORMATS;
  const safeMounts = mounts && mounts.length > 0 ? mounts : DEFAULT_MOUNTS;

  const [fmtIdx, setFmtIdx] = useState(() => clampOpt(defaultFormatIndex, safeFormats.length, 1));
  const [mntIdx, setMntIdx] = useState(() => clampOpt(defaultMountIndex, safeMounts.length, 0));
  const [reserved, setReserved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const boundedFmt = Math.min(Math.max(0, fmtIdx), safeFormats.length - 1);
  const boundedMnt = Math.min(Math.max(0, mntIdx), safeMounts.length - 1);
  const activeFmt = safeFormats[boundedFmt] ?? safeFormats[0];
  const activeMnt = safeMounts[boundedMnt] ?? safeMounts[0];

  const total = cleanYen(activeFmt?.price ?? 0) + cleanYen(activeMnt?.delta ?? 0);
  const yenStr = `¥${total.toLocaleString('en-US')}`;

  const handleReserve = () => {
    if (!activeFmt || !activeMnt) return;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setReserved(true);
    onReserve?.({ format: activeFmt, mount: activeMnt, total });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setReserved(false);
    }, 2200);
  };

  return (
    <section className="k12-order-root" aria-label="银盐版画收藏规格征订">
      <style>{STYLES}</style>
      <div className="k12-order-head">
        <div>
          <span className="k12-order-code">{editionCode}</span>
          <h3 className="k12-order-title">{title}</h3>
        </div>
        <div className="k12-order-total-box">
          <div className="k12-order-total" aria-live="polite">
            {yenStr}
          </div>
          <span className="k12-order-serial">
            {activeFmt?.fullName ?? ''} · {activeMnt?.label ?? ''}
          </span>
        </div>
      </div>

      <div className="k12-order-cols">
        <div>
          <div className="k12-order-col-label">01 · PRINT FORMAT 画幅</div>
          <div className="k12-order-stack" role="group" aria-label="印相画幅选择">
            {safeFormats.map((fmt, idx) => (
              <button
                key={fmt.id}
                type="button"
                className="k12-order-opt"
                aria-pressed={idx === boundedFmt}
                onClick={() => setFmtIdx(idx)}
              >
                <span className="k12-order-opt-main">
                  <span>{fmt.shortName}</span>
                  {fmt.recommended ? <span className="k12-order-rec">推荐</span> : null}
                </span>
                <span className="k12-order-opt-price">¥{cleanYen(fmt.price).toLocaleString('en-US')}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="k12-order-col-label">02 · PAPER &amp; MOUNT 装裱</div>
          <div className="k12-order-stack" role="group" aria-label="相纸与装裱选择">
            {safeMounts.map((mnt, idx) => (
              <button
                key={mnt.id}
                type="button"
                className="k12-order-opt"
                aria-pressed={idx === boundedMnt}
                onClick={() => setMntIdx(idx)}
              >
                <span className="k12-order-opt-main">
                  <span>{mnt.label}</span>
                </span>
                <span className="k12-order-opt-price">+¥{cleanYen(mnt.delta).toLocaleString('en-US')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="k12-order-foot">
        <span className="k12-order-spec">
          {reserved ? '已锁定暗房印相排期 · 72h 内寄出样片' : '背面铅笔亲签 · 附暗房冲印证书'}
        </span>
        <button type="button" className="k12-order-submit" onClick={handleReserve}>
          {reserved ? `已预留 ED. 04/25 · ${yenStr}` : '预留签名版号'}
        </button>
      </div>
    </section>
  );
}

export default PricingSkuCard;
