import { useCallback, useEffect, useRef, useState } from 'react';

export interface ClayMetricItem {
  label: string;
  target: number;
  decimals?: number;
  suffix?: string;
  ringGoal: number;
  color: string;
}

export interface MetricCounterProps {
  title?: string;
  items?: ClayMetricItem[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: ClayMetricItem[] = [
  { label: '窑烧釉面良率', target: 98.6, decimals: 1, suffix: '%', ringGoal: 0.95, color: '#c84334' },
  { label: '累计手作交付', target: 12480, decimals: 0, suffix: '+', ringGoal: 0.88, color: '#b8382a' },
  { label: '柔雾静音续航', target: 36, decimals: 0, suffix: 'h', ringGoal: 0.82, color: '#387853' },
];

const CIRC = 2 * Math.PI * 24;

function formatVal(val: number, decimals: number, suffix: string): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.trunc(decimals))) : 0;
  if (safeDec > 0) return `${safeVal.toFixed(safeDec)}${suffix}`;
  return `${Math.round(safeVal).toLocaleString('en-US')}${suffix}`;
}

const STYLES = `
.k15-met-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
[data-canvas-theme="dark"] .k15-met-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-met-stage *, .k15-met-stage *::before, .k15-met-stage *::after { box-sizing: border-box; }
.k15-met-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k15-met-title { margin: 0; font-size: 14.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-met-replay {
  appearance: none;
  border: 0;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--k15-butter, #fde4a2);
  color: var(--k15-butter-ink, #33201c);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow:
    0 5px 10px rgba(154, 110, 40, 0.16),
    inset 0 3px 5px rgba(255, 255, 255, 0.82),
    inset 0 -3px 6px rgba(212, 164, 68, 0.34);
  transition: transform 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-met-replay:active { transform: scale(0.95) translateY(1px); }
.k15-met-replay:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-met-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.k15-met-tile {
  padding: 12px 10px;
  border-radius: 22px;
  background: var(--k15-surface, #fff9f1);
  border: 1px solid rgba(234, 215, 195, 0.85);
  box-shadow: 0 8px 16px rgba(105, 62, 44, 0.11), inset 0 4px 7px rgba(255, 255, 255, 0.92), inset 0 -5px 8px rgba(212, 174, 142, 0.32);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
}
.k15-met-ringwrap {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 8px rgba(138, 97, 73, 0.16), inset 0 -3px 6px rgba(255, 255, 255, 0.82);
  display: flex;
  align-items: center;
  justify-content: center;
}
.k15-met-svg { width: 62px; height: 62px; transform: rotate(-90deg); display: block; }
.k15-met-track { fill: none; stroke: #e7d4c0; stroke-width: 7; }
.k15-met-arc { fill: none; stroke-width: 7; stroke-linecap: round; }
.k15-met-pct { position: absolute; font-size: 11px; font-weight: 800; color: var(--k15-text, #33201c); font-variant-numeric: tabular-nums; }
.k15-met-val { font-size: 18px; font-weight: 900; color: var(--k15-accent-deep, #b8382a); font-variant-numeric: tabular-nums; line-height: 1.1; }
.k15-met-label { font-size: 11.5px; font-weight: 700; color: var(--k15-muted, #6e554e); }
@media (max-width: 420px) {
  .k15-met-stage { padding: 14px; border-radius: 24px; }
  .k15-met-grid { grid-template-columns: 1fr; }
  .k15-met-tile { flex-direction: row; text-align: left; justify-content: flex-start; gap: 12px; padding: 10px 12px; }
  .k15-met-meta { display: flex; flex-direction: column; gap: 2px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-met-stage, .k15-met-stage *, .k15-met-stage *::before, .k15-met-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function MetricCounter({
  title = '云陶窑房手作数据',
  items = DEFAULT_METRICS,
  durationMs = 950,
  className = '',
}: MetricCounterProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_METRICS;
  const [progress, setProgress] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const durationRef = useRef(durationMs);
  durationRef.current = durationMs;

  const runAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    const curDuration = durationRef.current;
    const safeDuration = Number.isFinite(curDuration) ? Math.max(1, curDuration) : 950;
    const start = window.performance.now();
    setProgress(0);
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / safeDuration);
      setProgress(t);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const triggerOnce = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      runAnimation();
    };
    const node = stageRef.current;
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && node) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              triggerOnce();
              observer?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(node);
    }
    fallbackTimerRef.current = window.setTimeout(triggerOnce, 200);

    return () => {
      observer?.disconnect();
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [runAnimation]);

  const eased = 1 - Math.pow(1 - progress, 3);

  return (
    <div className={`k15-met-stage ${className}`.trim()} ref={stageRef}>
      <style>{STYLES}</style>
      <div className="k15-met-head">
        <h3 className="k15-met-title">{title}</h3>
        <button
          type="button"
          className="k15-met-replay"
          onClick={() => {
            startedRef.current = true;
            runAnimation();
          }}
        >
          重播数据
        </button>
      </div>

      <div className="k15-met-grid">
        {safeItems.map((item, idx) => {
          const safeTarget = Number.isFinite(item.target) ? item.target : 0;
          const safeGoal = Number.isFinite(item.ringGoal)
            ? Math.max(0, Math.min(1, item.ringGoal))
            : 0;
          const offset = CIRC * (1 - safeGoal * eased);
          const pct = Math.round(safeGoal * eased * 100);
          return (
            <div key={`${item.label}-${idx}`} className="k15-met-tile">
              <div className="k15-met-ringwrap">
                <svg className="k15-met-svg" viewBox="0 0 64 64" aria-hidden="true">
                  <circle className="k15-met-track" cx="32" cy="32" r="24" />
                  <circle
                    className="k15-met-arc"
                    cx="32"
                    cy="32"
                    r="24"
                    stroke={item.color}
                    strokeDasharray={CIRC.toFixed(2)}
                    strokeDashoffset={offset.toFixed(2)}
                  />
                </svg>
                <span className="k15-met-pct">{`${pct}%`}</span>
              </div>
              <div className="k15-met-meta">
                <div className="k15-met-val">
                  {formatVal(safeTarget * eased, item.decimals ?? 0, item.suffix ?? '')}
                </div>
                <div className="k15-met-label">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
