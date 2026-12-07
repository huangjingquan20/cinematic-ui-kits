import { useCallback, useEffect, useRef, useState } from 'react';

export interface BlueprintMetricItem {
  id: string;
  target: number;
  decimals: number;
  suffix: string;
  ratio: number;
  label: string;
  code: string;
}

export interface MetricCounterProps {
  items?: readonly BlueprintMetricItem[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ITEMS: readonly BlueprintMetricItem[] = [
  { id: 'pos', target: 0.002, decimals: 3, suffix: ' mm', ratio: 0.96, label: '重复定位精度', code: 'ISO 230-2' },
  { id: 'rpm', target: 18400, decimals: 0, suffix: ' RPM', ratio: 0.88, label: '主轴最高转速', code: 'HSK-A63' },
  { id: 'pass', target: 99.92, decimals: 2, suffix: ' %', ratio: 0.99, label: '首检合格率', code: 'ZEISS CMM' },
];

const CIRC = 2 * Math.PI * 27;

const STYLES = `
.k21-met-root,
.k21-met-root *,
.k21-met-root *::before,
.k21-met-root *::after {
  box-sizing: border-box;
}
.k21-met-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px);
  background-size: 40px 40px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 12px 28px rgba(3, 12, 26, 0.42);
  overflow: hidden;
  overflow: clip;
}
.k21-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-met-title {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k21-accent, #67e8f9);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k21-met-replay {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  background: var(--k21-surface-deep, #071930);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  padding: 4px 8px;
  cursor: pointer;
  flex-shrink: 0;
}
.k21-met-replay:hover {
  background: rgba(103, 232, 249, 0.16);
  border-color: var(--k21-accent, #67e8f9);
  color: var(--k21-accent, #67e8f9);
}
.k21-met-replay:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
.k21-met-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.k21-met-card {
  position: relative;
  padding: 10px 8px;
  background: var(--k21-surface, #0e2d54);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-width: 0;
}
.k21-met-gauge { position: relative; width: 68px; height: 68px; margin-bottom: 6px; display: grid; place-items: center; }
.k21-met-svg { width: 68px; height: 68px; transform: rotate(-90deg); display: block; }
.k21-met-track { fill: none; stroke: rgba(103, 232, 249, 0.16); stroke-width: 4; }
.k21-met-arc { fill: none; stroke: var(--k21-accent, #67e8f9); stroke-width: 4; stroke-linecap: butt; }
.k21-met-pct { position: absolute; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; font-weight: 700; color: var(--k21-warn, #facc15); font-variant-numeric: tabular-nums; }
.k21-met-val { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 15px; font-weight: 800; color: var(--k21-text, #eef8ff); font-variant-numeric: tabular-nums; line-height: 1.2; white-space: nowrap; }
.k21-met-label { margin-top: 3px; font-size: 11px; color: var(--k21-text-muted, #9bc3e4); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.k21-met-code { margin-top: 3px; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9px; color: rgba(103, 232, 249, 0.72); }
@media (max-width: 390px) {
  .k21-met-root { padding: 11px; }
  .k21-met-grid { gap: 6px; }
  .k21-met-card { padding: 8px 4px; }
  .k21-met-gauge, .k21-met-svg { width: 56px; height: 56px; }
  .k21-met-val { font-size: 12.5px; }
  .k21-met-label { font-size: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k21-met-root *,
  .k21-met-root *::before,
  .k21-met-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function formatMetric(value: number, decimals: number, suffix: string): string {
  if (decimals > 0) return `${value.toFixed(decimals)}${suffix}`;
  return `${Math.round(value).toLocaleString('en-US')}${suffix}`;
}

export function MetricCounter({
  items = DEFAULT_ITEMS,
  durationMs = 950,
  className = '',
}: MetricCounterProps = {}) {
  const [progress, setProgress] = useState<number>(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);
  const startedRef = useRef<boolean>(false);
  const durationRef = useRef<number>(durationMs);
  durationRef.current = durationMs;

  const runAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    const safeDuration = Number.isFinite(durationRef.current) ? Math.max(1, durationRef.current) : 950;
    const start = performance.now();
    setProgress(0);
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const raw = Math.min(1, elapsed / safeDuration);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);
      if (raw < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !startedRef.current) {
              startedRef.current = true;
              runAnimation();
              io?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.15 }
      );
      io.observe(node);
    }

    fallbackRef.current = window.setTimeout(() => {
      if (!startedRef.current) {
        startedRef.current = true;
        runAnimation();
      }
    }, 200);

    return () => {
      if (io) io.disconnect();
      if (fallbackRef.current !== null) {
        window.clearTimeout(fallbackRef.current);
        fallbackRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        startedRef.current = false;
      }
    };
  }, [runAnimation]);

  const handleReplay = () => {
    startedRef.current = true;
    runAnimation();
  };

  return (
    <div ref={rootRef} className={`k21-met-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-met-head">
        <span className="k21-met-title">CMM TELEMETRY · 径向公差遥测</span>
        <button type="button" className="k21-met-replay" onClick={handleReplay}>
          重新标定
        </button>
      </div>

      <div className="k21-met-grid">
        {items.map((item) => {
          const curVal = item.target * progress;
          const clampedRatio = Math.max(0, Math.min(1, item.ratio));
          const offset = CIRC * (1 - clampedRatio * progress);
          return (
            <div key={item.id} className="k21-met-card">
              <div className="k21-met-gauge">
                <svg className="k21-met-svg" viewBox="0 0 68 68" aria-hidden="true">
                  <circle className="k21-met-track" cx="34" cy="34" r="27" />
                  <circle
                    className="k21-met-arc"
                    cx="34"
                    cy="34"
                    r="27"
                    strokeDasharray={CIRC.toFixed(2)}
                    strokeDashoffset={offset.toFixed(2)}
                  />
                </svg>
                <span className="k21-met-pct">{Math.round(clampedRatio * progress * 100)}%</span>
              </div>
              <div className="k21-met-val">{formatMetric(curVal, item.decimals, item.suffix)}</div>
              <div className="k21-met-label">{item.label}</div>
              <div className="k21-met-code">{item.code}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
