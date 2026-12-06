import { useCallback, useEffect, useRef, useState } from 'react';

export interface SonarGaugeMetric {
  id: string;
  label: string;
  target: number;
  pct: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  tone?: 'primary' | 'alt';
}

export interface MetricCounterProps {
  metrics?: SonarGaugeMetric[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: SonarGaugeMetric[] = [
  { id: 'depth', label: '最大潜深', target: 6420, pct: 88, prefix: '-', suffix: ' m', decimals: 0, tone: 'primary' },
  { id: 'lock', label: '回波锁定率', target: 99.94, pct: 96, suffix: ' %', decimals: 2, tone: 'primary' },
  { id: 'latency', label: '相位延迟', target: 0.38, pct: 76, suffix: ' ms', decimals: 2, tone: 'alt' },
];

const CIRC = 2 * Math.PI * 26;

const STYLES = `
.k03-met-root,
.k03-met-root *,
.k03-met-root *::before,
.k03-met-root *::after { box-sizing: border-box; }
.k03-met-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  padding: 12px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(19, 66, 76, 0.8);
}
.k03-met-title-wrap { min-width: 0; }
.k03-met-title {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k03-text, #e2fdf4);
}
.k03-met-sub {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k03-muted, #7eb8b2);
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}
.k03-met-replay {
  appearance: none;
  border: 1px solid rgba(16, 245, 160, 0.45);
  background: rgba(16, 245, 160, 0.1);
  color: var(--k03-accent, #10f5a0);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  padding: 5px 9px;
  border-radius: 3px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.18s ease, color 0.18s ease;
}
.k03-met-replay:hover {
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
}
.k03-met-replay:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-met-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.k03-met-card {
  background: rgba(4, 17, 20, 0.9);
  border: 1px solid rgba(19, 66, 76, 0.88);
  border-radius: 3px;
  padding: 10px 6px 9px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
}
.k03-met-gauge {
  position: relative;
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k03-met-svg { width: 68px; height: 68px; transform: rotate(-90deg); display: block; }
.k03-met-track { fill: none; stroke: rgba(19, 66, 76, 0.72); stroke-width: 5; }
.k03-met-arc { fill: none; stroke: var(--k03-accent, #10f5a0); stroke-width: 5; stroke-linecap: butt; }
.k03-met-card[data-tone="alt"] .k03-met-arc { stroke: var(--k03-accent-alt, #38e8ff); }
.k03-met-pct {
  position: absolute;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k03-text, #e2fdf4);
  font-variant-numeric: tabular-nums;
}
.k03-met-val {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 800;
  color: var(--k03-accent, #10f5a0);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k03-met-card[data-tone="alt"] .k03-met-val { color: var(--k03-accent-alt, #38e8ff); }
.k03-met-lbl { font-size: 10px; color: var(--k03-muted, #7eb8b2); white-space: nowrap; }
@media (max-width: 380px) {
  .k03-met-grid { gap: 6px; }
  .k03-met-card { padding: 8px 4px; }
  .k03-met-gauge, .k03-met-svg { width: 58px; height: 58px; }
  .k03-met-val { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k03-met-root, .k03-met-root *, .k03-met-root *::before, .k03-met-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

function formatMetric(val: number, decimals: number, prefix: string, suffix: string): string {
  const fixed = val.toFixed(decimals);
  const parts = fixed.split('.');
  const whole = (parts[0] ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.length > 1 ? `${prefix}${whole}.${parts[1]}${suffix}` : `${prefix}${whole}${suffix}`;
}

export function MetricCounter({
  metrics = DEFAULT_METRICS,
  durationMs = 900,
  className = '',
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [progress, setProgress] = useState<number>(1);
  const [scanCount, setScanCount] = useState<number>(1);
  const rafRef = useRef<number>(0);

  const runScan = useCallback(
    (incrementCycle: boolean) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (incrementCycle) {
        setScanCount((c) => c + 1);
      }
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !Number.isFinite(durationMs) || durationMs <= 0) {
        setProgress(1);
        return;
      }
      setProgress(0);
      const start = performance.now();
      const tick = (now: number) => {
        const p =
          Number.isFinite(durationMs) && durationMs > 0
            ? Math.max(0, Math.min(1, Math.max(0, now - start) / durationMs))
            : 1;
        setProgress(p);
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = 0;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [durationMs]
  );

  useEffect(() => {
    runScan(false);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [runScan]);

  const eased = 1 - Math.pow(1 - progress, 3);

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-met-root ${className}`.trim()} aria-label="径向弧形遥测仪表卡">
        <div className="k03-met-head">
          <div className="k03-met-title-wrap">
            <div className="k03-met-title">深渊遥测仪表盘 · TELEMETRY DECK</div>
            <div className="k03-met-sub">
              周期 SCAN #{String(scanCount).padStart(2, '0')} · 采样率 40 Hz
            </div>
          </div>
          <button type="button" className="k03-met-replay" onClick={() => runScan(true)}>
            重新扫描
          </button>
        </div>
        <div className="k03-met-grid">
          {safeMetrics.map((m) => {
            const safeTarget = Number.isFinite(m.target) ? m.target : 0;
            const safePct = Number.isFinite(m.pct) ? Math.max(0, Math.min(100, m.pct)) : 0;
            const safeDecimals =
              typeof m.decimals === 'number' && Number.isFinite(m.decimals)
                ? Math.max(0, Math.min(6, Math.trunc(m.decimals)))
                : 0;
            const curVal = safeTarget * eased;
            const curPct = safePct * eased;
            const dashOffset = CIRC * (1 - curPct / 100);
            return (
              <article key={m.id} className="k03-met-card" data-tone={m.tone ?? 'primary'}>
                <div className="k03-met-gauge">
                  <svg className="k03-met-svg" viewBox="0 0 64 64" aria-hidden="true">
                    <circle className="k03-met-track" cx="32" cy="32" r="26" />
                    <circle
                      className="k03-met-arc"
                      cx="32"
                      cy="32"
                      r="26"
                      strokeDasharray={CIRC.toFixed(2)}
                      strokeDashoffset={dashOffset.toFixed(2)}
                    />
                  </svg>
                  <span className="k03-met-pct">{Math.round(curPct)}%</span>
                </div>
                <div className="k03-met-val">
                  {formatMetric(curVal, safeDecimals, m.prefix ?? '', m.suffix ?? '')}
                </div>
                <div className="k03-met-lbl">{m.label}</div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default MetricCounter;
