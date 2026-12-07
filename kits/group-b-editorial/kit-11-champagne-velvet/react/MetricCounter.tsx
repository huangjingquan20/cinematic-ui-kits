import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface WaxSealMetric {
  id: string;
  target: number;
  decimals?: number;
  unit: string;
  label: string;
  note: string;
  fillPercent: number;
}

export interface MetricCounterProps {
  kicker?: string;
  replayLabel?: string;
  metrics?: WaxSealMetric[];
  durationMs?: number;
}

const CIRCUMFERENCE = 188.5;

const DEFAULT_METRICS: WaxSealMetric[] = [
  { id: 'maceration', target: 360, decimals: 0, unit: '天', label: '静置陈酿', note: '紫晶坛暗窖熟成', fillPercent: 86 },
  { id: 'botanical', target: 94.6, decimals: 1, unit: '%', label: '天然花精', note: '格拉斯庄园直采', fillPercent: 94.6 },
  { id: 'coffrets', target: 1200, decimals: 0, unit: '匣', label: '年度手裱', note: '独立编码蜡封', fillPercent: 78 },
];

const STYLES = `
.k11-met-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 50% 0%, rgba(231, 207, 164, 0.11), transparent 62%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 18px 40px rgba(9, 4, 8, 0.48), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-met-root *, .k11-met-root *::before, .k11-met-root *::after {
  box-sizing: border-box;
}
.k11-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.k11-met-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-met-replay {
  appearance: none;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(231, 207, 164, 0.42);
  background-color: var(--k11-surface, #261c22);
  color: var(--k11-accent-bright, #f6e7c8);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: border-color 0.28s ease, background-color 0.28s ease, transform 0.22s ease;
}
.k11-met-replay:hover {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: var(--k11-surface-elevated, #33252d);
}
.k11-met-replay:active {
  transform: scale(0.96);
}
.k11-met-replay:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-met-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.k11-met-tile {
  border-radius: 14px;
  background-color: var(--k11-surface, #261c22);
  border: 1px dashed rgba(231, 207, 164, 0.28);
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  min-width: 0;
}
.k11-met-gauge {
  position: relative;
  width: 72px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k11-met-svg {
  width: 72px;
  height: 72px;
  transform: rotate(-90deg);
  display: block;
}
.k11-met-track {
  fill: none;
  stroke: var(--k11-border, #45333d);
  stroke-width: 3.5;
}
.k11-met-arc {
  fill: none;
  stroke: var(--k11-accent, #e7cfa4);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-dasharray: 188.5;
  stroke-dashoffset: 188.5;
  transition: none;
}
.k11-met-root[data-drawn='false'] .k11-met-arc {
  stroke-dashoffset: 188.5;
  transition: none;
}
.k11-met-root[data-drawn='true'] .k11-met-arc {
  stroke-dashoffset: var(--k11-met-offset, 38);
  transition: stroke-dashoffset 0.9s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
.k11-met-val {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 14px;
  font-weight: 600;
  color: var(--k11-text, #f8f1e9);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.k11-met-unit {
  font-family: inherit;
  font-size: 10px;
  font-weight: 400;
  color: var(--k11-accent, #e7cfa4);
  margin-top: 2px;
}
.k11-met-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--k11-text, #f8f1e9);
}
.k11-met-note {
  font-size: 10px;
  color: var(--k11-muted, #c2adb4);
}
@media (max-width: 440px) {
  .k11-met-root { padding: 12px; }
  .k11-met-grid { grid-template-columns: 1fr; }
  .k11-met-tile { flex-direction: row; text-align: left; padding: 10px 12px; gap: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-met-root *, .k11-met-root *::before, .k11-met-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function safeNumber(n: number | undefined, fallback: number): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback;
}

function formatMetric(value: number, decimals: number): string {
  const safeDec = Math.min(Math.max(0, Math.trunc(decimals)), 4);
  if (safeDec > 0) return value.toFixed(safeDec);
  return Math.round(value).toLocaleString('en-US');
}

export function MetricCounter({
  kicker = 'ATELIER METRICS · 工艺印鉴',
  replayLabel = '重演工艺数据',
  metrics,
  durationMs = 900,
}: MetricCounterProps = {}) {
  const safeMetrics = metrics && metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const safeDuration = Math.max(120, safeNumber(durationMs, 900));

  const [drawn, setDrawn] = useState(false);
  const [values, setValues] = useState<number[]>(() =>
    safeMetrics.map((m) => safeNumber(m.target, 0)),
  );

  const rootRef = useRef<HTMLElement | null>(null);
  const startRafRef = useRef(0);
  const animRafRef = useRef(0);

  const cancelFrames = useCallback(() => {
    if (startRafRef.current) {
      cancelAnimationFrame(startRafRef.current);
      startRafRef.current = 0;
    }
    if (animRafRef.current) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
    }
  }, []);

  const triggerReplay = useCallback(() => {
    cancelFrames();
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValues(safeMetrics.map((m) => safeNumber(m.target, 0)));
      setDrawn(true);
      return;
    }

    setDrawn(false);
    setValues(safeMetrics.map(() => 0));

    startRafRef.current = requestAnimationFrame(() => {
      startRafRef.current = requestAnimationFrame(() => {
        startRafRef.current = 0;
        if (rootRef.current) void rootRef.current.offsetWidth;
        setDrawn(true);
        const startedAt = performance.now();

        const step = (now: number) => {
          const elapsed = Math.max(0, now - startedAt);
          const progress = Math.min(1, elapsed / safeDuration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValues(safeMetrics.map((m) => safeNumber(m.target, 0) * eased));
          if (progress < 1) {
            animRafRef.current = requestAnimationFrame(step);
          } else {
            animRafRef.current = 0;
          }
        };

        animRafRef.current = requestAnimationFrame(step);
      });
    });
  }, [cancelFrames, safeDuration, safeMetrics]);

  useEffect(() => {
    triggerReplay();
    return () => cancelFrames();
  }, [triggerReplay, cancelFrames]);

  return (
    <section
      className="k11-met-root"
      ref={rootRef}
      data-drawn={String(drawn)}
      aria-label="格拉斯工坊工艺数据"
    >
      <style>{STYLES}</style>
      <div className="k11-met-head">
        <span className="k11-met-kicker">{kicker}</span>
        <button type="button" className="k11-met-replay" onClick={triggerReplay}>
          {replayLabel}
        </button>
      </div>

      <div className="k11-met-grid">
        {safeMetrics.map((item, idx) => {
          const pct = Math.min(Math.max(0, safeNumber(item.fillPercent, 75)), 100);
          const offset = Number((CIRCUMFERENCE * (1 - pct / 100)).toFixed(1));
          const currentVal = values[idx] ?? safeNumber(item.target, 0);
          const dec = safeNumber(item.decimals, 0);
          const arcStyle = { '--k11-met-offset': String(offset) } as CSSProperties;

          return (
            <div className="k11-met-tile" key={item.id}>
              <div className="k11-met-gauge">
                <svg className="k11-met-svg" viewBox="0 0 72 72" aria-hidden="true">
                  <circle className="k11-met-track" cx="36" cy="36" r="30" />
                  <circle className="k11-met-arc" cx="36" cy="36" r="30" style={arcStyle} />
                </svg>
                <div className="k11-met-val">
                  <span>{formatMetric(currentVal, dec)}</span>
                  <span className="k11-met-unit">{item.unit}</span>
                </div>
              </div>
              <div>
                <div className="k11-met-label">{item.label}</div>
                <div className="k11-met-note">{item.note}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default MetricCounter;
