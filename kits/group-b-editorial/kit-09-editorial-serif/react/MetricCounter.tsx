import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface MetricEntry {
  id: string;
  tag: string;
  target: number;
  decimals: number;
  unit: string;
  description: string;
  fillPercent: number;
}

export interface MetricCounterProps {
  eyebrow?: string;
  replayLabel?: string;
  durationMs?: number;
  metrics?: MetricEntry[];
  className?: string;
}

const DEFAULT_METRICS: MetricEntry[] = [
  { id: 'pages', tag: 'FOLIO 01', target: 186, decimals: 0, unit: '页', description: '全彩手工锁线精印页码', fillPercent: 92 },
  { id: 'readers', tag: 'FOLIO 02', target: 24.8, decimals: 1, unit: '万', description: '全球藏家与买手传阅量', fillPercent: 82 },
  { id: 'retention', tag: 'FOLIO 03', target: 98.4, decimals: 1, unit: '%', description: '年度纸本续订留存率', fillPercent: 97.5 },
];

function formatValue(val: number, decimals: number): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.trunc(decimals))) : 0;
  return safeDec > 0 ? safeVal.toFixed(safeDec) : String(Math.round(safeVal));
}

const STYLES = `
.k09-met-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 18px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-met-root,
.k09-met-root *,
.k09-met-root *::before,
.k09-met-root *::after {
  box-sizing: border-box;
}
.k09-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 9px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 14px;
}
.k09-met-eyebrow {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k09-muted, #635850);
}
.k09-met-replay {
  appearance: none;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-accent, #8c1d2c);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 1px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-met-replay:hover {
  background-color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
}
.k09-met-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.k09-met-col {
  padding: 4px 14px 6px;
  border-right: 1px solid var(--k09-border, #dfd7ca);
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.k09-met-col:first-child { padding-left: 0; }
.k09-met-col:last-child { padding-right: 0; border-right: 0; }
.k09-met-tag {
  font-family: var(--k09-font-mono, monospace);
  font-size: 9.5px;
  color: var(--k09-accent, #8c1d2c);
  letter-spacing: 0.08em;
}
.k09-met-valrow {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.k09-met-num {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 28px;
  line-height: 1.05;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
  font-variant-numeric: tabular-nums;
}
.k09-met-unit {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 12px;
  color: var(--k09-muted, #635850);
}
.k09-met-svg {
  width: 100%;
  height: 10px;
  display: block;
}
.k09-met-track {
  stroke: var(--k09-border, #dfd7ca);
  stroke-width: 1.5;
}
.k09-met-ribbon {
  stroke: var(--k09-accent, #8c1d2c);
  stroke-width: 2.5;
  stroke-linecap: butt;
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
  transition: none;
}
.k09-met-root[data-drawn='true'] .k09-met-ribbon {
  stroke-dashoffset: var(--k09-met-offset, 12);
  transition: stroke-dashoffset 0.9s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-met-desc {
  margin: 0;
  font-size: 11px;
  line-height: 1.45;
  color: var(--k09-muted, #635850);
}
.k09-met-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@container (max-width: 400px) {
  .k09-met-grid { grid-template-columns: 1fr; }
  .k09-met-col {
    padding: 10px 0;
    border-right: 0;
    border-bottom: 1px solid var(--k09-border, #dfd7ca);
  }
  .k09-met-col:first-child { padding-top: 2px; }
  .k09-met-col:last-child { padding-bottom: 2px; border-bottom: 0; }
}
@media (max-width: 440px) {
  .k09-met-root { padding: 13px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-met-root,
  .k09-met-root *,
  .k09-met-root *::before,
  .k09-met-root *::after {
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
  eyebrow = 'COLOPHON METRICS · 第 09 期印制纪要',
  replayLabel = '重演排印',
  durationMs = 920,
  metrics = DEFAULT_METRICS,
  className,
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [values, setValues] = useState<string[]>(() =>
    safeMetrics.map((m) => formatValue(m.target, m.decimals))
  );
  const [drawn, setDrawn] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const countRafRef = useRef(0);
  const drawRaf1Ref = useRef(0);
  const drawRaf2Ref = useRef(0);

  const cancelTimers = useCallback(() => {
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
    cancelTimers();
    const safeDuration =
      Number.isFinite(durationMs) && durationMs > 0 ? Math.max(120, durationMs) : 920;

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setValues(safeMetrics.map((m) => formatValue(m.target, m.decimals)));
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
          return formatValue(safeTarget * eased, m.decimals);
        })
      );
      if (t < 1) {
        countRafRef.current = requestAnimationFrame(step);
      } else {
        countRafRef.current = 0;
      }
    };
    countRafRef.current = requestAnimationFrame(step);
  }, [cancelTimers, durationMs, safeMetrics]);

  useEffect(() => {
    runAnimation();
    return cancelTimers;
  }, [runAnimation, cancelTimers]);

  return (
    <div
      ref={rootRef}
      className={className ? `k09-met-root ${className}` : 'k09-met-root'}
      data-drawn={drawn ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k09-met-head">
        <span className="k09-met-eyebrow">{eyebrow}</span>
        <button type="button" className="k09-met-replay" onClick={runAnimation}>
          {replayLabel}
        </button>
      </div>

      <div className="k09-met-grid">
        {safeMetrics.map((metric, idx) => {
          const clampedPct = Number.isFinite(metric.fillPercent)
            ? Math.max(0, Math.min(100, metric.fillPercent))
            : 0;
          const offset = Math.round(120 * (1 - clampedPct / 100));
          const lineStyle = { '--k09-met-offset': String(offset) } as CSSProperties;
          return (
            <div key={metric.id} className="k09-met-col">
              <span className="k09-met-tag">{metric.tag}</span>
              <div className="k09-met-valrow">
                <span className="k09-met-num">
                  {values[idx] ?? formatValue(metric.target, metric.decimals)}
                </span>
                <span className="k09-met-unit">{metric.unit}</span>
              </div>
              <svg
                className="k09-met-svg"
                viewBox="0 0 120 10"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line className="k09-met-track" x1="0" y1="5" x2="120" y2="5" />
                <line
                  className="k09-met-ribbon"
                  x1="0"
                  y1="5"
                  x2="120"
                  y2="5"
                  style={lineStyle}
                />
              </svg>
              <p className="k09-met-desc">{metric.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
