import { useCallback, useEffect, useRef, useState } from 'react';

export interface KineticTelemetryMetric {
  id: string;
  label: string;
  target: number;
  decimals: number;
  unit: string;
  tag: string;
  barPercent: number;
  tone?: 'orange' | 'lime';
}

export interface MetricCounterProps {
  title?: string;
  replayLabel?: string;
  metrics?: KineticTelemetryMetric[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: KineticTelemetryMetric[] = [
  { id: 'rebound', label: '中底能量回馈', target: 89.2, decimals: 1, unit: '%', tag: 'PB +4.1%', barPercent: 89, tone: 'orange' },
  { id: 'weight', label: '单只竞赛鞋重', target: 186, decimals: 0, unit: 'g', tag: 'EU 42', barPercent: 92, tone: 'lime' },
  { id: 'cadence', label: '黄金步频标定', target: 184, decimals: 0, unit: 'spm', tag: 'ZONE 4', barPercent: 84, tone: 'orange' },
  { id: 'marathon', label: '全马实测标定', target: 42.195, decimals: 3, unit: 'km', tag: 'SUB-3', barPercent: 96, tone: 'lime' },
];

const STYLES = `
.k18-timer-root,
.k18-timer-root *,
.k18-timer-root *::before,
.k18-timer-root *::after {
  box-sizing: border-box;
}
.k18-timer-root {
  width: 100%;
  max-width: 520px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-timer-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-timer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k18-timer-title { font-size: 13px; font-weight: 800; }
.k18-timer-replay {
  appearance: none;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--k18-accent, #ff5500);
  background: var(--k18-accent, #ff5500);
  color: var(--k18-ink-on-accent, #0e1012);
  font-family: inherit;
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-timer-replay:active { transform: scale(0.94); }
.k18-timer-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.k18-timer-tile {
  padding: 10px;
  border-radius: 9px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  min-width: 0;
}
.k18-timer-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}
.k18-timer-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 20px;
  font-weight: 900;
  color: var(--k18-text, #f3f5f7);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.k18-timer-unit {
  font-size: 11px;
  font-weight: 800;
  color: var(--k18-accent-bright, #ff7a33);
  margin-left: 2px;
}
.k18-timer-tag {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 9px;
  font-weight: 800;
  color: var(--k18-volt-lime, #bef264);
}
.k18-timer-label {
  margin-top: 3px;
  font-size: 11px;
  color: var(--k18-muted, #9aa4b2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-timer-track {
  margin-top: 7px;
  height: 6px;
  border-radius: 4px;
  background: var(--k18-bg, #111315);
  overflow: hidden;
}
.k18-timer-bar {
  height: 100%;
  background: repeating-linear-gradient(-55deg, var(--k18-accent, #ff5500) 0 8px, var(--k18-accent-bright, #ff7a33) 8px 13px);
  transition: width 620ms cubic-bezier(0.22, 1.35, 0.36, 1);
}
.k18-timer-bar-lime {
  background: repeating-linear-gradient(-55deg, var(--k18-volt-lime, #bef264) 0 8px, #d9f99d 8px 13px);
}
.k18-timer-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (max-width: 390px) {
  .k18-timer-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .k18-timer-root,
  .k18-timer-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function MetricCounter({
  title = '耐力分段计时遥测面板',
  replayLabel = '重新冲刺',
  metrics = DEFAULT_METRICS,
  durationMs = 740,
  className,
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [progress, setProgress] = useState<number>(0);
  const [filled, setFilled] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const kickRafRef = useRef<number | null>(null);
  const startedRef = useRef<boolean>(false);

  const startRun = useCallback(() => {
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
    const t0 = performance.now();

    kickRafRef.current = window.requestAnimationFrame(() => {
      setFilled(true);
      kickRafRef.current = null;
    });

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const ease = 1 - Math.pow(1 - p, 3);
      setProgress(ease);
      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setProgress(1);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [durationMs]);

  useEffect(() => {
    const node = rootRef.current;
    let io: IntersectionObserver | null = null;

    if (node && typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !startedRef.current) {
              startRun();
              io?.disconnect();
            }
          }
        },
        { threshold: 0.15 }
      );
      io.observe(node);
    }

    const fallback = window.setTimeout(() => {
      if (!startedRef.current) startRun();
    }, 200);

    return () => {
      window.clearTimeout(fallback);
      io?.disconnect();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (kickRafRef.current !== null) window.cancelAnimationFrame(kickRafRef.current);
    };
  }, [startRun]);

  return (
    <div ref={rootRef} className={className ? `k18-timer-root ${className}` : 'k18-timer-root'}>
      <style>{STYLES}</style>
      <div className="k18-timer-head">
        <span className="k18-timer-title">{title}</span>
        <button type="button" className="k18-timer-replay" onClick={startRun}>
          {replayLabel}
        </button>
      </div>

      <div className="k18-timer-grid" aria-live="polite">
        {safeMetrics.map((item) => {
          const pct = Number.isFinite(item.barPercent)
            ? Math.max(0, Math.min(100, item.barPercent))
            : 0;
          const safeTarget = Number.isFinite(item.target) ? item.target : 0;
          const safeDecimals = Number.isFinite(item.decimals)
            ? Math.max(0, Math.min(6, Math.trunc(item.decimals)))
            : 0;
          return (
            <div key={item.id} className="k18-timer-tile">
              <div className="k18-timer-row">
                <div className="k18-timer-val">
                  <span>{(safeTarget * progress).toFixed(safeDecimals)}</span>
                  <span className="k18-timer-unit">{item.unit}</span>
                </div>
                <span className="k18-timer-tag">{item.tag}</span>
              </div>
              <div className="k18-timer-label">{item.label}</div>
              <div className="k18-timer-track">
                <div
                  className={item.tone === 'lime' ? 'k18-timer-bar k18-timer-bar-lime' : 'k18-timer-bar'}
                  style={{ width: filled ? `${pct}%` : '0%' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
