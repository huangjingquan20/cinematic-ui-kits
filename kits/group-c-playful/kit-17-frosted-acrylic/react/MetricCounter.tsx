import { useCallback, useEffect, useRef, useState } from 'react';

export interface AcrylicGaugeMetric {
  code: string;
  label: string;
  target: number;
  decimals: number;
  unit: string;
  fillPercent: number;
  tone?: 'indigo' | 'cyan' | 'mint';
}

export interface MetricCounterProps {
  title?: string;
  replayLabel?: string;
  metrics?: AcrylicGaugeMetric[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: AcrylicGaugeMetric[] = [
  { code: 'OPT-01', label: '折射率标定', target: 1.49, decimals: 2, unit: 'nD', fillPercent: 76, tone: 'indigo' },
  { code: 'OPT-02', label: '面光匀光率', target: 92.4, decimals: 1, unit: '%', fillPercent: 92, tone: 'cyan' },
  { code: 'CNC-03', label: '铣削公差', target: 0.05, decimals: 2, unit: 'mm', fillPercent: 88, tone: 'mint' },
];

const STYLES = `
.k17-gauge-root,
.k17-gauge-root *,
.k17-gauge-root *::before,
.k17-gauge-root *::after {
  box-sizing: border-box;
}
.k17-gauge-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 15px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-gauge-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-gauge-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.k17-gauge-title { font-size: 13px; font-weight: 700; }
.k17-gauge-replay {
  appearance: none;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-accent-deep, #3730a3);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-gauge-replay:active { transform: translateY(2px); box-shadow: none; }
.k17-gauge-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.k17-gauge-card {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 8px;
  align-items: end;
  padding: 10px;
  border-radius: 11px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, var(--k17-surface, #f5f8fc) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  min-width: 0;
}
.k17-gauge-column {
  position: relative;
  height: 78px;
  border-radius: 7px;
  overflow: hidden;
  background:
    repeating-linear-gradient(180deg, transparent 0 9px, rgba(75, 90, 115, 0.22) 9px 10px),
    linear-gradient(180deg, #d5e0ec 0%, var(--k17-well, #dde6f0) 100%);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.14);
  display: flex;
  align-items: flex-end;
}
.k17-gauge-fill {
  width: 100%;
  border-radius: 0 0 6px 6px;
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.28) 0 2px, transparent 2px 5px),
    linear-gradient(180deg, #6366f1 0%, var(--k17-accent, #4f46e5) 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
  transition: height 560ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-gauge-fill-cyan {
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.26) 0 2px, transparent 2px 5px),
    linear-gradient(180deg, #0e7490 0%, var(--k17-cyan-etch, #0c627a) 100%);
}
.k17-gauge-fill-mint {
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.26) 0 2px, transparent 2px 5px),
    linear-gradient(180deg, #059669 0%, var(--k17-mint-status, #046c4e) 100%);
}
.k17-gauge-meta { min-width: 0; }
.k17-gauge-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 9px;
  font-weight: 700;
  color: var(--k17-muted, #4b5a73);
  letter-spacing: 0.05em;
}
.k17-gauge-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.15;
  margin: 4px 0 2px;
  color: var(--k17-text, #182234);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.k17-gauge-unit {
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-accent, #4f46e5);
  margin-left: 2px;
}
.k17-gauge-name {
  font-size: 11px;
  font-weight: 600;
  color: var(--k17-muted, #4b5a73);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-gauge-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k17-gauge-grid { grid-template-columns: minmax(0, 1fr); gap: 7px; }
  .k17-gauge-column { height: 46px; }
}
@media (prefers-reduced-motion: reduce) {
  .k17-gauge-root,
  .k17-gauge-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function MetricCounter({
  title = '光学台浮雕柱状指标',
  replayLabel = '校准重测',
  metrics = DEFAULT_METRICS,
  durationMs = 760,
  className,
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [progress, setProgress] = useState<number>(0);
  const [filled, setFilled] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const kickRafRef = useRef<number | null>(null);
  const startedRef = useRef<boolean>(false);

  const runAnimation = useCallback(() => {
    startedRef.current = true;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (kickRafRef.current !== null) {
      window.cancelAnimationFrame(kickRafRef.current);
      kickRafRef.current = null;
    }

    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !Number.isFinite(durationMs) || durationMs <= 0) {
      setProgress(1);
      setFilled(true);
      return;
    }

    setProgress(0);
    setFilled(false);
    const start = performance.now();

    kickRafRef.current = window.requestAnimationFrame(() => {
      setFilled(true);
      kickRafRef.current = null;
    });

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setProgress(1);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [durationMs]);

  useEffect(() => {
    const node = rootRef.current;
    let io: IntersectionObserver | null = null;

    if (node && typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !startedRef.current) {
              runAnimation();
              io?.disconnect();
            }
          }
        },
        { threshold: 0.15 }
      );
      io.observe(node);
    }

    const fallbackTimer = window.setTimeout(() => {
      if (!startedRef.current) runAnimation();
    }, 200);

    return () => {
      window.clearTimeout(fallbackTimer);
      io?.disconnect();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (kickRafRef.current !== null) window.cancelAnimationFrame(kickRafRef.current);
    };
  }, [runAnimation]);

  return (
    <div ref={rootRef} className={className ? `k17-gauge-root ${className}` : 'k17-gauge-root'}>
      <style>{STYLES}</style>
      <div className="k17-gauge-head">
        <span className="k17-gauge-title">{title}</span>
        <button type="button" className="k17-gauge-replay" onClick={runAnimation}>
          {replayLabel}
        </button>
      </div>

      <div className="k17-gauge-grid" aria-live="polite">
        {safeMetrics.map((item) => {
          const fillClass =
            item.tone === 'cyan'
              ? 'k17-gauge-fill k17-gauge-fill-cyan'
              : item.tone === 'mint'
                ? 'k17-gauge-fill k17-gauge-fill-mint'
                : 'k17-gauge-fill';
          const pct = Number.isFinite(item.fillPercent)
            ? Math.max(0, Math.min(100, item.fillPercent))
            : 0;
          const safeTarget = Number.isFinite(item.target) ? item.target : 0;
          const safeDecimals = Number.isFinite(item.decimals)
            ? Math.max(0, Math.min(6, Math.trunc(item.decimals)))
            : 0;
          return (
            <div key={item.code} className="k17-gauge-card">
              <div className="k17-gauge-column" aria-hidden="true">
                <div className={fillClass} style={{ height: filled ? `${pct}%` : '0%' }} />
              </div>
              <div className="k17-gauge-meta">
                <div className="k17-gauge-code">{item.code}</div>
                <div className="k17-gauge-val">
                  <span>{(safeTarget * progress).toFixed(safeDecimals)}</span>
                  <span className="k17-gauge-unit">{item.unit}</span>
                </div>
                <div className="k17-gauge-name">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
