import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface SteleMetric {
  id: string;
  code: string;
  target: number;
  decimals: number;
  useComma?: boolean;
  unit: string;
  label: string;
  fillPercent: number;
}

export interface MetricCounterProps {
  kicker?: string;
  replayLabel?: string;
  durationMs?: number;
  metrics?: SteleMetric[];
  className?: string;
}

const DEFAULT_METRICS: SteleMetric[] = [
  { id: 'area', code: 'AREA · 01', target: 1680, decimals: 0, useComma: true, unit: '㎡', label: '天然采光展厅面积', fillPercent: 88 },
  { id: 'mass', code: 'MASS · 02', target: 42.5, decimals: 1, useComma: false, unit: '吨', label: '罗马原生洞石砌筑', fillPercent: 74 },
  { id: 'lux', code: 'LUX · 03', target: 97.2, decimals: 1, useComma: false, unit: '%', label: '无眩光漫射达标率', fillPercent: 95 },
];

function formatNumber(val: number, decimals: number, useComma?: boolean): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.trunc(decimals))) : 0;
  if (safeDec > 0) return safeVal.toFixed(safeDec);
  const rounded = Math.round(safeVal);
  return useComma ? rounded.toLocaleString('en-US') : String(rounded);
}

const STYLES = `
.k10-met-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k10-met-root,
.k10-met-root *,
.k10-met-root *::before,
.k10-met-root *::after {
  box-sizing: border-box;
}
.k10-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 13px;
}
.k10-met-kicker {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-accent, #7c634b);
}
.k10-met-replay {
  appearance: none;
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: 999px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 11px;
  padding: 4px 11px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: border-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-met-replay:hover {
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-met-steles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.k10-met-stele {
  padding: 12px 11px;
  border-radius: 8px;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: 0 3px 10px rgba(38, 35, 32, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.k10-met-info {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
}
.k10-met-code {
  font-family: var(--k10-font-mono, monospace);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--k10-accent, #7c634b);
}
.k10-met-val {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.05;
  color: var(--k10-text, #262320);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k10-met-unit {
  font-size: 11px;
  font-weight: 500;
  color: var(--k10-muted, #5c554c);
  margin-left: 2px;
}
.k10-met-label {
  margin: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--k10-muted, #5c554c);
}
.k10-met-colsvg {
  width: 14px;
  height: 76px;
  flex-shrink: 0;
  align-self: center;
  display: block;
}
.k10-met-shaft {
  stroke: var(--k10-trough, #e0d7c7);
  stroke-width: 6;
  stroke-linecap: round;
}
.k10-met-pillar {
  stroke: var(--k10-accent, #7c634b);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-dasharray: 64;
  stroke-dashoffset: 64;
  transition: none;
}
.k10-met-root[data-drawn='true'] .k10-met-pillar {
  stroke-dashoffset: var(--k10-met-offset, 8);
  transition: stroke-dashoffset 0.92s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-met-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 430px) {
  .k10-met-steles { grid-template-columns: 1fr; }
  .k10-met-colsvg { height: 54px; }
}
@media (max-width: 440px) {
  .k10-met-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-met-root,
  .k10-met-root *,
  .k10-met-root *::before,
  .k10-met-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function MetricCounter({
  kicker = 'LITHOS ARCHIVE · 建筑与展陈数据',
  replayLabel = '重置测量',
  durationMs = 950,
  metrics = DEFAULT_METRICS,
  className,
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [values, setValues] = useState<string[]>(() =>
    safeMetrics.map((m) => formatNumber(m.target, m.decimals, m.useComma))
  );
  const [drawn, setDrawn] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const countRafRef = useRef(0);
  const drawRaf1Ref = useRef(0);
  const drawRaf2Ref = useRef(0);

  const cancelAll = useCallback(() => {
    if (countRafRef.current) {
      cancelAnimationFrame(countRafRef.current);
      countRafRef.current = 0;
    }
    if (drawRaf1Ref.current) {
      cancelAnimationFrame(drawRaf1Ref.current);
      drawRaf1Ref.current = 0;
    }
    if (drawRaf2Ref.current) {
      cancelAnimationFrame(drawRaf2Ref.current);
      drawRaf2Ref.current = 0;
    }
  }, []);

  const runAnimation = useCallback(() => {
    cancelAll();
    const safeDuration =
      Number.isFinite(durationMs) && durationMs > 0 ? Math.max(120, durationMs) : 950;

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setValues(safeMetrics.map((m) => formatNumber(m.target, m.decimals, m.useComma)));
      setDrawn(true);
      return;
    }

    setDrawn(false);
    drawRaf1Ref.current = requestAnimationFrame(() => {
      drawRaf1Ref.current = 0;
      void rootRef.current?.offsetWidth;
      drawRaf2Ref.current = requestAnimationFrame(() => {
        drawRaf2Ref.current = 0;
        setDrawn(true);
      });
    });

    const start = performance.now();
    const step = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / safeDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValues(
        safeMetrics.map((m) => {
          const safeTarget = Number.isFinite(m.target) ? m.target : 0;
          return formatNumber(safeTarget * eased, m.decimals, m.useComma);
        })
      );
      if (t < 1) {
        countRafRef.current = requestAnimationFrame(step);
      } else {
        countRafRef.current = 0;
      }
    };
    countRafRef.current = requestAnimationFrame(step);
  }, [cancelAll, durationMs, safeMetrics]);

  useEffect(() => {
    runAnimation();
    return cancelAll;
  }, [runAnimation, cancelAll]);

  return (
    <div
      ref={rootRef}
      className={className ? `k10-met-root ${className}` : 'k10-met-root'}
      data-drawn={drawn ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k10-met-head">
        <span className="k10-met-kicker">{kicker}</span>
        <button type="button" className="k10-met-replay" onClick={runAnimation}>
          {replayLabel}
        </button>
      </div>

      <div className="k10-met-steles">
        {safeMetrics.map((metric, idx) => {
          const pct = Number.isFinite(metric.fillPercent)
            ? Math.max(0, Math.min(100, metric.fillPercent))
            : 0;
          const offset = Math.round(64 * (1 - pct / 100));
          const lineStyle = { '--k10-met-offset': String(offset) } as CSSProperties;
          return (
            <div key={metric.id} className="k10-met-stele">
              <div className="k10-met-info">
                <span className="k10-met-code">{metric.code}</span>
                <div className="k10-met-val">
                  <span>
                    {values[idx] ?? formatNumber(metric.target, metric.decimals, metric.useComma)}
                  </span>
                  <span className="k10-met-unit">{metric.unit}</span>
                </div>
                <p className="k10-met-label">{metric.label}</p>
              </div>
              <svg className="k10-met-colsvg" viewBox="0 0 14 76" aria-hidden="true">
                <line className="k10-met-shaft" x1="7" y1="70" x2="7" y2="6" />
                <line
                  className="k10-met-pillar"
                  x1="7"
                  y1="70"
                  x2="7"
                  y2="6"
                  style={lineStyle}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
