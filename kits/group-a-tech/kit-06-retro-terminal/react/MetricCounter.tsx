import { useCallback, useEffect, useRef, useState } from 'react';

export interface KernelBenchMetric {
  id: string;
  keyLabel: string;
  target: number;
  decimals: number;
  suffix: string;
  comma?: boolean;
  filledCells: number;
  note: string;
  amber?: boolean;
}

export interface MetricCounterProps {
  header?: string;
  rows?: readonly KernelBenchMetric[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ROWS: readonly KernelBenchMetric[] = [
  {
    id: 'uptime',
    keyLabel: 'UPTIME_SLA',
    target: 99.98,
    decimals: 2,
    suffix: '%',
    filledCells: 16,
    note: '412d 09h 18m'
  },
  {
    id: 'clock',
    keyLabel: 'BUS_CLK',
    target: 14.32,
    decimals: 2,
    suffix: ' MHz',
    filledCells: 13,
    note: 'XTAL LOCKED',
    amber: true
  },
  {
    id: 'ops',
    keyLabel: 'OPS/SEC',
    target: 64280,
    decimals: 0,
    suffix: '',
    comma: true,
    filledCells: 14,
    note: 'DMA BURST OK'
  }
];

function formatCellBar(filled: number, width: number): string {
  const safe = Math.max(0, Math.min(width, filled));
  return `[${'█'.repeat(safe)}${'░'.repeat(width - safe)}]`;
}

function formatMetric(value: number, decimals: number, useComma?: boolean): string {
  const fixed = value.toFixed(decimals);
  if (!useComma) return fixed;
  const [intPart = '0', decPart] = fixed.split('.');
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
}

const SYS_CSS = `
.k06-sys-root {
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
.k06-sys-root, .k06-sys-root *, .k06-sys-root *::before, .k06-sys-root *::after { box-sizing: border-box; }
.k06-sys-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 9px;
  margin-bottom: 10px;
  border-bottom: 1px dashed var(--k06-border, #19381d);
}
.k06-sys-title { margin: 0; font-size: 12px; font-weight: 700; color: var(--k06-accent, #39ff14); text-shadow: 0 0 6px rgba(57, 255, 20, 0.3); }
.k06-sys-ctrls { display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0; }
.k06-sys-run { font-size: 10.5px; color: var(--k06-accent-alt, #ffb000); }
.k06-sys-btn {
  appearance: none;
  border: 1px solid var(--k06-accent, #39ff14);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-accent, #39ff14);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 0;
  cursor: pointer;
  box-shadow: 0 2px 0 #19381d;
}
.k06-sys-btn:hover { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); }
.k06-sys-btn:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
.k06-sys-table { display: flex; flex-direction: column; gap: 8px; }
.k06-sys-row { padding: 9px 10px; background: var(--k06-bg, #050a05); border: 1px solid var(--k06-border, #19381d); }
.k06-sys-row-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 5px; }
.k06-sys-key { font-size: 11px; font-weight: 700; color: var(--k06-muted, #7ec989); }
.k06-sys-val { font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--k06-text, #dcfce2); }
.k06-sys-bar-line { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
.k06-sys-ascii { color: var(--k06-accent, #39ff14); text-shadow: 0 0 6px rgba(57, 255, 20, 0.35); letter-spacing: 0.04em; white-space: nowrap; }
.k06-sys-row[data-amber="1"] .k06-sys-ascii { color: var(--k06-accent-alt, #ffb000); text-shadow: 0 0 6px rgba(255, 176, 0, 0.35); }
.k06-sys-note { font-size: 10px; color: var(--k06-muted, #7ec989); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (prefers-reduced-motion: reduce) {
  .k06-sys-root, .k06-sys-root *, .k06-sys-root *::before, .k06-sys-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function MetricCounter({
  header = 'SYSSTAT // KERN-84 TELEMETRY',
  rows = DEFAULT_ROWS,
  durationMs = 820,
  className = ''
}: MetricCounterProps) {
  const safeRows = rows.length > 0 ? rows : DEFAULT_ROWS;
  const [ratio, setRatio] = useState<number>(0);
  const [benchRun, setBenchRun] = useState<number>(1);
  const hostRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<number>(0);

  const startBench = useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || durationMs <= 0) {
      setRatio(1);
      return;
    }
    setRatio(0);
    const t0 = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      setRatio(p);
      if (p < 1) {
        frameRef.current = requestAnimationFrame(loop);
      } else {
        frameRef.current = 0;
      }
    };
    frameRef.current = requestAnimationFrame(loop);
  }, [durationMs]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver !== 'undefined') {
      let triggered = false;
      const obs = new IntersectionObserver(
        (entries) => {
          if (!triggered && entries[0]?.isIntersecting) {
            triggered = true;
            startBench();
            obs.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      obs.observe(el);
      return () => {
        obs.disconnect();
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
    }
    startBench();
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [startBench]);

  const eased = 1 - Math.pow(1 - ratio, 2);

  return (
    <>
      <style>{SYS_CSS}</style>
      <section ref={hostRef} className={`k06-sys-root${className ? ` ${className}` : ''}`} aria-label="ASCII 进度块内核指标台">
        <div className="k06-sys-head">
          <h3 className="k06-sys-title">{header}</h3>
          <div className="k06-sys-ctrls">
            <span className="k06-sys-run">BENCH #{benchRun < 10 ? `0${benchRun}` : String(benchRun)}</span>
            <button
              type="button"
              className="k06-sys-btn"
              onClick={() => {
                setBenchRun((n) => n + 1);
                startBench();
              }}
            >
              [ &gt; RE_BENCH ]
            </button>
          </div>
        </div>

        <div className="k06-sys-table">
          {safeRows.map((row) => (
            <div key={row.id} className="k06-sys-row" data-amber={row.amber ? '1' : '0'}>
              <div className="k06-sys-row-top">
                <span className="k06-sys-key">{row.keyLabel}</span>
                <span className="k06-sys-val">
                  {formatMetric(row.target * eased, row.decimals, row.comma)}
                  {row.suffix}
                </span>
              </div>
              <div className="k06-sys-bar-line">
                <span className="k06-sys-ascii">{formatCellBar(Math.round(row.filledCells * eased), 16)}</span>
                <span className="k06-sys-note">{row.note}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default MetricCounter;
