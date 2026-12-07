import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface DensitometerMetric {
  id: string;
  channel: string;
  target: number;
  decimals?: number;
  unit: string;
  label: string;
  sublabel: string;
  stepsOutOfTen: number;
}

export interface MetricCounterProps {
  kicker?: string;
  resetLabel?: string;
  metrics?: DensitometerMetric[];
  durationMs?: number;
}

const DEFAULT_METRICS: DensitometerMetric[] = [
  { id: 'dmax', channel: 'CH-01 · BLACK', target: 2.28, decimals: 2, unit: 'D-max', label: '极黑反射密度', sublabel: 'KRST 硒调色实测', stepsOutOfTen: 9 },
  { id: 'zones', channel: 'CH-02 · RANGE', target: 11, decimals: 0, unit: '级', label: '分区影调跨度', sublabel: 'Zone 0 至 Zone X', stepsOutOfTen: 10 },
  { id: 'archive', channel: 'CH-03 · ARCHIVE', target: 120, decimals: 0, unit: '年', label: '馆藏抗褪色', sublabel: '60 分钟流水脱硫', stepsOutOfTen: 8 },
];

const CUT_TICKS = [12, 24, 36, 48, 60, 72, 84, 96, 108] as const;

const STYLES = `
.k12-dens-root {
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
.k12-dens-root *, .k12-dens-root *::before, .k12-dens-root *::after {
  box-sizing: border-box;
}
.k12-dens-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k12-border, #d0d0ca);
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.k12-dens-kicker {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-dens-reset {
  appearance: none;
  padding: 5px 11px;
  border: 1px solid var(--k12-accent, #111111);
  border-radius: 0;
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}
.k12-dens-reset:hover {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-dens-reset:active { transform: translateY(1px); }
.k12-dens-reset:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-dens-ledger {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
}
.k12-dens-cell {
  padding: 12px 10px;
  border-right: 1px solid var(--k12-border, #d0d0ca);
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.k12-dens-cell:last-child { border-right: none; }
.k12-dens-code {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 9px;
  letter-spacing: 0.1em;
  color: var(--k12-muted, #52524e);
}
.k12-dens-num-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}
.k12-dens-num {
  font-size: 22px;
  font-weight: 700;
  color: var(--k12-accent, #111111);
  line-height: 1;
}
.k12-dens-unit {
  font-size: 11px;
  font-weight: 600;
  color: var(--k12-muted, #52524e);
}
.k12-dens-bar-svg {
  width: 100%;
  height: 14px;
  display: block;
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface-recessed, #e7e7e2);
}
.k12-dens-meter {
  stroke: var(--k12-accent, #111111);
  stroke-width: 14;
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
  transition: none;
}
.k12-dens-root[data-drawn='false'] .k12-dens-meter {
  stroke-dashoffset: 120;
  transition: none;
}
.k12-dens-root[data-drawn='true'] .k12-dens-meter {
  stroke-dashoffset: var(--k12-dens-offset, 12);
  transition: stroke-dashoffset 0.78s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-dens-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--k12-text, #151514);
}
.k12-dens-sub {
  font-size: 10px;
  color: var(--k12-muted, #52524e);
}
@media (max-width: 440px) {
  .k12-dens-root { padding: 10px; }
  .k12-dens-ledger { grid-template-columns: 1fr; }
  .k12-dens-cell { border-right: none; border-bottom: 1px solid var(--k12-border, #d0d0ca); }
  .k12-dens-cell:last-child { border-bottom: none; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-dens-root *, .k12-dens-root *::before, .k12-dens-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function finiteOr(raw: number | undefined, fallback: number): number {
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;
}

function formatReadout(val: number, decimals: number): string {
  const d = Math.min(Math.max(0, Math.trunc(decimals)), 4);
  return d > 0 ? val.toFixed(d) : String(Math.round(val));
}

export function MetricCounter({
  kicker = 'DENSITOMETER LEDGER · 分区密测',
  resetLabel = '重置测光',
  metrics,
  durationMs = 780,
}: MetricCounterProps = {}) {
  const safeMetrics = metrics && metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const safeDuration = Math.max(120, finiteOr(durationMs, 780));

  const [drawn, setDrawn] = useState(false);
  const [readouts, setReadouts] = useState<number[]>(() =>
    safeMetrics.map((m) => finiteOr(m.target, 0)),
  );

  const rootRef = useRef<HTMLElement | null>(null);
  const bootRafRef = useRef(0);
  const loopRafRef = useRef(0);

  const stopLoops = useCallback(() => {
    if (bootRafRef.current) {
      cancelAnimationFrame(bootRafRef.current);
      bootRafRef.current = 0;
    }
    if (loopRafRef.current) {
      cancelAnimationFrame(loopRafRef.current);
      loopRafRef.current = 0;
    }
  }, []);

  const runMeasure = useCallback(() => {
    stopLoops();
    const reduce =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      setReadouts(safeMetrics.map((m) => finiteOr(m.target, 0)));
      setDrawn(true);
      return;
    }

    setDrawn(false);
    setReadouts(safeMetrics.map(() => 0));

    bootRafRef.current = requestAnimationFrame(() => {
      bootRafRef.current = requestAnimationFrame(() => {
        bootRafRef.current = 0;
        if (rootRef.current) void rootRef.current.offsetWidth;
        setDrawn(true);
        const start = performance.now();

        const tick = (now: number) => {
          const dt = Math.max(0, now - start);
          const ratio = Math.min(1, dt / safeDuration);
          const eased = 1 - Math.pow(1 - ratio, 4);
          setReadouts(safeMetrics.map((m) => finiteOr(m.target, 0) * eased));
          if (ratio < 1) {
            loopRafRef.current = requestAnimationFrame(tick);
          } else {
            loopRafRef.current = 0;
          }
        };

        loopRafRef.current = requestAnimationFrame(tick);
      });
    });
  }, [stopLoops, safeDuration, safeMetrics]);

  useEffect(() => {
    runMeasure();
    return () => stopLoops();
  }, [runMeasure, stopLoops]);

  return (
    <section
      className="k12-dens-root"
      ref={rootRef}
      data-drawn={String(drawn)}
      aria-label="暗房分区密度计指标"
    >
      <style>{STYLES}</style>
      <div className="k12-dens-head">
        <span className="k12-dens-kicker">{kicker}</span>
        <button type="button" className="k12-dens-reset" onClick={runMeasure}>
          {resetLabel}
        </button>
      </div>

      <div className="k12-dens-ledger">
        {safeMetrics.map((m, idx) => {
          const steps = Math.min(10, Math.max(0, Math.round(finiteOr(m.stepsOutOfTen, 8))));
          const offset = 120 - steps * 12;
          const val = readouts[idx] ?? finiteOr(m.target, 0);
          const dec = finiteOr(m.decimals, 0);
          const barStyle = { '--k12-dens-offset': String(offset) } as CSSProperties;

          return (
            <div className="k12-dens-cell" key={m.id}>
              <span className="k12-dens-code">{m.channel}</span>
              <div className="k12-dens-num-row">
                <span className="k12-dens-num">{formatReadout(val, dec)}</span>
                <span className="k12-dens-unit">{m.unit}</span>
              </div>
              <svg className="k12-dens-bar-svg" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                <line className="k12-dens-meter" x1="0" y1="7" x2="120" y2="7" style={barStyle} />
                <g stroke="#fbfbf9" strokeWidth="2">
                  {CUT_TICKS.map((x) => (
                    <line key={x} x1={x} y1="0" x2={x} y2="14" />
                  ))}
                </g>
              </svg>
              <span className="k12-dens-label">{m.label}</span>
              <span className="k12-dens-sub">{m.sublabel}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default MetricCounter;
