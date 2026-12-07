import { useCallback, useEffect, useRef, useState } from 'react';

export interface ArchiveMetricItem {
  readonly roman: string;
  readonly label: string;
  readonly target: number;
  readonly decimals: number;
  readonly prefix: string;
  readonly suffix: string;
  readonly ratio: number;
  readonly stroke: string;
}

export interface MetricCounterProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly items?: readonly ArchiveMetricItem[];
  readonly durationMs?: number;
  readonly className?: string;
}

const LINE_LEN = 112;

const DEFAULT_ITEMS: readonly ArchiveMetricItem[] = [
  { roman: 'CAPUT I', label: '成书年代考证', target: 1348, decimals: 0, prefix: 'AD ', suffix: '', ratio: 0.86, stroke: '#8f251b' },
  { roman: 'CAPUT II', label: '对开小牛皮页', target: 428, decimals: 0, prefix: '', suffix: ' 叶', ratio: 0.78, stroke: '#243b6b' },
  { roman: 'CAPUT III', label: '矿物金彩留存', target: 98.6, decimals: 1, prefix: '', suffix: '%', ratio: 0.95, stroke: '#75520e' },
];

const STYLES = `
.k24-ledger-root,
.k24-ledger-root *,
.k24-ledger-root *::before,
.k24-ledger-root *::after {
  box-sizing: border-box;
}
.k24-ledger-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-ledger-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
  margin-bottom: 12px;
}
.k24-ledger-title {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-ledger-sub {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k24-gold-ink, #75520e);
  margin-top: 2px;
}
.k24-ledger-replay {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k24-accent, #8f251b);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-accent, #8f251b);
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 700;
  padding: 5px 11px;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}
.k24-ledger-replay:hover {
  background-color: var(--k24-accent, #8f251b);
  color: #ffffff;
}
.k24-ledger-replay:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-ledger-banner {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
}
.k24-ledger-col {
  padding: 13px 10px 12px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.k24-ledger-col + .k24-ledger-col {
  border-left: 1px solid var(--k24-border, #ccb98e);
}
.k24-ledger-roman {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k24-gold-ink, #75520e);
}
.k24-ledger-num {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-size: 21px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}
.k24-ledger-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--k24-muted, #574636);
}
.k24-ledger-flourish {
  width: 100%;
  height: 14px;
  margin-top: 4px;
  display: block;
}
@media (max-width: 420px) {
  .k24-ledger-root {
    padding: 12px 10px;
  }
  .k24-ledger-col {
    padding: 10px 6px;
  }
  .k24-ledger-num {
    font-size: 16.5px;
  }
  .k24-ledger-label {
    font-size: 10.5px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-ledger-root,
  .k24-ledger-root *,
  .k24-ledger-root *::before,
  .k24-ledger-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function fmtValue(val: number, dec: number, pre: string, suf: string): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(dec) ? Math.max(0, Math.min(6, Math.floor(dec))) : 0;
  if (safeDec > 0) return `${pre}${safeVal.toFixed(safeDec)}${suf}`;
  return `${pre}${Math.round(safeVal)}${suf}`;
}

export function MetricCounter({
  title = '典藏书库 · 编目统计卷',
  subtitle = 'INDEX CODICUM · ARCHIVUM',
  items = DEFAULT_ITEMS,
  durationMs = 920,
  className = '',
}: MetricCounterProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 920;
  const durationRef = useRef<number>(safeDuration);
  durationRef.current = safeDuration;

  const rafRef = useRef<number | null>(null);
  const [progress, setProgress] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 1;
    }
    return 0;
  });

  const recount = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    const totalMs = durationRef.current;

    const frame = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / totalMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    recount();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [recount]);

  return (
    <div className={`k24-codex-root k24-ledger-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k24-ledger-head">
        <div>
          <div className="k24-ledger-title">{title}</div>
          <div className="k24-ledger-sub">{subtitle}</div>
        </div>
        <button type="button" className="k24-ledger-replay" onClick={recount}>
          重校卷目
        </button>
      </div>

      <div className="k24-ledger-banner">
        {safeItems.map((item) => {
          const safeRatio = Number.isFinite(item.ratio) ? Math.max(0, Math.min(1, item.ratio)) : 0.8;
          const offset = LINE_LEN * (1 - safeRatio * progress);
          return (
            <div key={item.roman} className="k24-ledger-col">
              <span className="k24-ledger-roman">{item.roman}</span>
              <span className="k24-ledger-num">
                {fmtValue(item.target * progress, item.decimals, item.prefix, item.suffix)}
              </span>
              <span className="k24-ledger-label">{item.label}</span>
              <svg className="k24-ledger-flourish" viewBox="0 0 120 14" fill="none" aria-hidden="true">
                <path d="M4 7h112" stroke="#e3d3ad" strokeWidth="3" strokeLinecap="round" />
                <path
                  d="M4 7h112"
                  stroke={item.stroke}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={String(LINE_LEN)}
                  strokeDashoffset={offset.toFixed(2)}
                />
                <path d="M112 3l4 4-4 4-4-4 4-4Z" fill="#c49a38" />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
