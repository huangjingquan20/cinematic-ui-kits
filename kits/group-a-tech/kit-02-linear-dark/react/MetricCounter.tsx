import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface TelemetryMetric {
  id: string;
  label: string;
  from: number;
  to: number;
  decimals: number;
  useComma?: boolean;
  unit: string;
  delta: string;
  positive?: boolean;
}

export interface MetricCounterProps {
  metrics?: TelemetryMetric[];
  regionLabel?: string;
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: TelemetryMetric[] = [
  { id: 'p99', label: 'P99 延迟', from: 0, to: 14.2, decimals: 1, unit: 'ms', delta: '-3.8ms' },
  { id: 'deploys', label: '日均部署', from: 0, to: 1284, decimals: 0, useComma: true, unit: '次', delta: '+18.4%' },
  { id: 'sla', label: '构建成功率', from: 90, to: 99.98, decimals: 2, unit: '%', delta: 'SLA 正常', positive: true },
];

const HISTOGRAM_BARS = [
  { x: 2, y: 15, h: 10, fill: '#27272a' },
  { x: 15, y: 12, h: 13, fill: '#27272a' },
  { x: 28, y: 14, h: 11, fill: '#3f3f46' },
  { x: 41, y: 9, h: 16, fill: '#3f3f46' },
  { x: 54, y: 11, h: 14, fill: '#52525b' },
  { x: 67, y: 7, h: 18, fill: '#6366f1' },
  { x: 80, y: 9, h: 16, fill: '#818cf8' },
  { x: 93, y: 5, h: 20, fill: '#818cf8' },
  { x: 106, y: 6, h: 19, fill: '#a5b4fc' },
  { x: 119, y: 2, h: 23, fill: '#c7d2fe' },
];

const STYLES = `
.k02-root[data-k02-r-metrics],
.k02-root[data-k02-r-metrics] *,
.k02-root[data-k02-r-metrics] *::before,
.k02-root[data-k02-r-metrics] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-metrics] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-success: #34d399;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-tel-frame {
  width: 100%;
  max-width: 548px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-tel-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; background: var(--k02-surface); border-bottom: 1px solid var(--k02-hairline); }
.k02-tel-region { display: inline-flex; align-items: center; gap: 7px; font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-2); }
.k02-tel-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--k02-success); }
.k02-tel-replay {
  appearance: none;
  height: 26px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface-2);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 11.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.k02-tel-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  font-family: var(--k02-font-mono);
  font-size: 9.5px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.k02-tel-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--k02-hairline); }
.k02-tel-cell { padding: 14px 13px 13px; background: var(--k02-bg); display: flex; flex-direction: column; gap: 8px; }
.k02-tel-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k02-tel-label { font-size: 11.5px; color: var(--k02-text-2); }
.k02-tel-delta { font-family: var(--k02-font-mono); font-size: 10px; color: var(--k02-accent-soft); }
.k02-tel-delta--ok { color: var(--k02-success); }
.k02-tel-val { display: flex; align-items: baseline; gap: 4px; }
.k02-tel-num { font-family: var(--k02-font-mono); font-variant-numeric: tabular-nums; font-size: 22px; font-weight: 600; color: var(--k02-text); }
.k02-tel-unit { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-text-3); }
.k02-tel-chart { width: 100%; height: 26px; display: block; }
.k02-tel-step { fill: none; stroke: var(--k02-accent); stroke-width: 1.5; stroke-dasharray: 180; animation: k02-step-draw 0.9s var(--k02-ease); }
.k02-tel-bar { transform-origin: bottom; transform-box: fill-box; animation: k02-bar-rise 0.8s var(--k02-ease); }
.k02-tel-ticks { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3px; height: 26px; align-items: end; }
.k02-tel-tick { height: 12px; border-radius: 2px; background: rgba(255, 255, 255, 0.08); }
.k02-tel-tick--on { background: var(--k02-success); }
.k02-tel-foot { padding: 8px 14px; background: var(--k02-surface); border-top: 1px solid var(--k02-hairline); display: flex; align-items: center; justify-content: space-between; font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); }
.k02-root[data-k02-r-metrics] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@keyframes k02-step-draw { from { stroke-dashoffset: 180; } to { stroke-dashoffset: 0; } }
@keyframes k02-bar-rise { from { transform: scaleY(0.08); } to { transform: scaleY(1); } }
@media (max-width: 420px) { .k02-tel-strip { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .k02-tel-step { animation: none; stroke-dashoffset: 0; } .k02-tel-bar { animation: none; transform: scaleY(1); } }
`;

export function MetricCounter({
  metrics = DEFAULT_METRICS,
  regionLabel = 'TELEMETRY · PROD-CN-EAST',
  durationMs = 900,
  className = '',
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [values, setValues] = useState<number[]>(() => safeMetrics.map((m) => m.from));
  const [runs, setRuns] = useState(0);
  const [status, setStatus] = useState('近 24h 滑动窗口 · 全部节点健康');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const metricsRef = useRef(safeMetrics);
  metricsRef.current = safeMetrics;

  const play = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setRuns((r) => r + 1);

    const list = metricsRef.current;
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setValues(list.map((m) => m.to));
      setStatus('已尊重减弱动效 · 直接呈现终值');
      return;
    }

    setStatus('正在重算 24h 工程遥测窗口...');
    const t0 = performance.now();
    const tick = (now: number) => {
      const currentList = metricsRef.current;
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setValues(currentList.map((m) => m.from + (m.to - m.from) * eased));
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setValues(currentList.map((m) => m.to));
        setStatus('近 24h 滑动窗口 · 全部节点健康');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [durationMs]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      play();
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    let seen = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!seen && entries.some((entry) => entry.isIntersecting)) {
          seen = true;
          io.disconnect();
          play();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [play]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      play();
    }
  };

  const formatMetric = (m: TelemetryMetric, val: number) =>
    m.useComma ? Math.round(val).toLocaleString('en-US') : val.toFixed(m.decimals);

  return (
    <div
      ref={rootRef}
      className={`k02-root k02-stage ${className}`.trim()}
      data-k02-r-metrics=""
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <style>{STYLES}</style>
      <section className="k02-tel-frame" aria-label="工程遥测精度指标带">
        <div className="k02-tel-head">
          <span className="k02-tel-region">
            <span className="k02-tel-dot" aria-hidden="true" />
            {regionLabel}
          </span>
          <button type="button" className="k02-tel-replay" aria-label="重新采样工程遥测指标" onClick={play}>
            <span>重播</span>
            <kbd className="k02-tel-kbd">R</kbd>
          </button>
        </div>

        <div className="k02-tel-strip">
          {safeMetrics.map((m, idx) => (
            <article key={m.id} className="k02-tel-cell" aria-label={`${m.label} ${m.to} ${m.unit}`}>
              <div className="k02-tel-top">
                <span className="k02-tel-label">{m.label}</span>
                <span className={`k02-tel-delta${m.positive ? ' k02-tel-delta--ok' : ''}`}>{m.delta}</span>
              </div>
              <div className="k02-tel-val">
                <span className="k02-tel-num">{formatMetric(m, values[idx] ?? m.from)}</span>
                <span className="k02-tel-unit">{m.unit}</span>
              </div>
              {idx === 0 ? (
                <svg key={`step-${runs}`} className="k02-tel-chart" viewBox="0 0 130 26" aria-hidden="true">
                  <path className="k02-tel-step" d="M2 7 H24 V12 H48 V9 H74 V17 H100 V15 H126 V21" />
                  <circle cx="126" cy="21" r="2.4" fill="#c7d2fe" />
                </svg>
              ) : idx === 1 ? (
                <svg key={`hist-${runs}`} className="k02-tel-chart" viewBox="0 0 130 26" aria-hidden="true">
                  {HISTOGRAM_BARS.map((bar) => (
                    <rect key={bar.x} className="k02-tel-bar" x={bar.x} y={bar.y} width="8" height={bar.h} rx="1.5" fill={bar.fill} />
                  ))}
                </svg>
              ) : (
                <div className="k02-tel-ticks" aria-hidden="true">
                  {Array.from({ length: 12 }, (_, t) => (
                    <span key={t} className={`k02-tel-tick${t < 11 ? ' k02-tel-tick--on' : ''}`} />
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="k02-tel-foot" role="status" aria-live="polite">
          <span>{status}</span>
          <span>RUN #{Math.max(1, runs)}</span>
        </div>
      </section>
    </div>
  );
}

export default MetricCounter;
