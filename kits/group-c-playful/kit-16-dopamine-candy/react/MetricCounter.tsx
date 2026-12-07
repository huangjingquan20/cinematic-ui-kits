import { useCallback, useEffect, useRef, useState } from 'react';

export interface CandyMetricRow {
  label: string;
  target: number;
  decimals?: number;
  suffix?: string;
  litSegments: number;
  tone: 'berry' | 'mint' | 'lemon';
}

export interface MetricCounterProps {
  title?: string;
  items?: CandyMetricRow[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ROWS: CandyMetricRow[] = [
  { label: '快闪累计抢购', target: 8640, decimals: 0, suffix: ' 箱', litSegments: 9, tone: 'berry' },
  { label: '回购好评率', target: 99.2, decimals: 1, suffix: '%', litSegments: 10, tone: 'mint' },
  { label: '冰鲜仓平均直达', target: 18, decimals: 0, suffix: 'h', litSegments: 8, tone: 'lemon' },
];

const SEG_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function formatVal(val: number, decimals: number, suffix: string): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.trunc(decimals))) : 0;
  if (safeDec > 0) return `${safeVal.toFixed(safeDec)}${suffix}`;
  return `${Math.round(safeVal).toLocaleString('en-US')}${suffix}`;
}

const STYLES = `
.k16-met-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 510px;
  min-width: 0;
  padding: 16px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k16-met-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-met-stage *, .k16-met-stage *::before, .k16-met-stage *::after { box-sizing: border-box; }
.k16-met-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k16-met-title { margin: 0; font-size: 14.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-met-replay {
  appearance: none;
  border: 1.5px solid #e6c300;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--k16-lemon, #ffe047);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 3px 0 var(--k16-lemon-lip, #d4b000);
}
.k16-met-replay:active { transform: translateY(2px) scale(0.95); }
.k16-met-replay:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-met-rows { display: flex; flex-direction: column; gap: 9px; }
.k16-met-row {
  padding: 10px 12px;
  border-radius: 18px;
  background: var(--k16-surface, #fffbfd);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  display: flex;
  flex-direction: column;
  gap: 7px;
  box-shadow: 0 3px 0 #f6c4e0;
}
.k16-met-line { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.k16-met-name { font-size: 12.5px; font-weight: 800; color: var(--k16-text, #2a0f24); }
.k16-met-num { font-size: 19px; font-weight: 900; color: var(--k16-accent-deep, #c4126b); font-variant-numeric: tabular-nums; line-height: 1; }
.k16-met-fuel { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 5px; }
.k16-met-seg {
  height: 11px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
  border: 1px solid #f5b8d9;
  transition: transform 200ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), background-color 180ms ease;
}
.k16-met-seg[data-lit="1"] { border-width: 1.5px; transform: scaleY(1.08); box-shadow: inset 0 3px 3px rgba(255, 255, 255, 0.35); }
.k16-met-row[data-tone="berry"] .k16-met-seg[data-lit="1"] { background: #e02482; border-color: #b00f5f; }
.k16-met-row[data-tone="mint"] .k16-met-seg[data-lit="1"] { background: #108e65; border-color: #0b7553; }
.k16-met-row[data-tone="lemon"] .k16-met-seg[data-lit="1"] { background: #f5c400; border-color: #8a6800; }
@media (max-width: 420px) {
  .k16-met-stage { padding: 13px; border-radius: 20px; }
  .k16-met-fuel { gap: 3px; }
  .k16-met-num { font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-met-stage, .k16-met-stage *, .k16-met-stage *::before, .k16-met-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function MetricCounter({
  title = 'FIZZPOP 快闪能量战报',
  items = DEFAULT_ROWS,
  durationMs = 900,
  className = '',
}: MetricCounterProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ROWS;
  const [progress, setProgress] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);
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
    const safeDuration = Number.isFinite(curDuration) ? Math.max(1, curDuration) : 900;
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
    fallbackRef.current = window.setTimeout(triggerOnce, 200);

    return () => {
      observer?.disconnect();
      if (fallbackRef.current !== null) {
        window.clearTimeout(fallbackRef.current);
        fallbackRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [runAnimation]);

  const eased = 1 - Math.pow(1 - progress, 3);

  return (
    <div className={`k16-met-stage ${className}`.trim()} ref={stageRef}>
      <style>{STYLES}</style>
      <div className="k16-met-head">
        <h3 className="k16-met-title">{title}</h3>
        <button
          type="button"
          className="k16-met-replay"
          onClick={() => {
            startedRef.current = true;
            runAnimation();
          }}
        >
          刷新战报
        </button>
      </div>

      <div className="k16-met-rows">
        {safeItems.map((item, idx) => {
          const safeTarget = Number.isFinite(item.target) ? item.target : 0;
          const safeSegs = Number.isFinite(item.litSegments)
            ? Math.max(0, Math.min(10, Math.round(item.litSegments)))
            : 0;
          const litCount = Math.round(safeSegs * eased);
          return (
            <div key={`${item.label}-${idx}`} className="k16-met-row" data-tone={item.tone}>
              <div className="k16-met-line">
                <span className="k16-met-name">{item.label}</span>
                <span className="k16-met-num">
                  {formatVal(safeTarget * eased, item.decimals ?? 0, item.suffix ?? '')}
                </span>
              </div>
              <div className="k16-met-fuel" aria-hidden="true">
                {SEG_INDICES.map((segIdx) => (
                  <span
                    key={segIdx}
                    className="k16-met-seg"
                    data-lit={segIdx < litCount ? '1' : '0'}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
