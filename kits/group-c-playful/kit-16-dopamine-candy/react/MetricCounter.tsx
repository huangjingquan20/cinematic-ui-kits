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
  if (decimals > 0) return `${val.toFixed(decimals)}${suffix}`;
  return `${Math.round(val).toLocaleString('en-US')}${suffix}`;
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
.k16-met-seg { height: 11px; border-radius: 999px; background: var(--k16-tray, #ffe9f4); border: 1px solid #f5b8d9; }
.k16-met-seg[data-lit="1"] { transform: scaleY(1.08); box-shadow: inset 0 3px 3px rgba(255, 255, 255, 0.5); }
.k16-met-row[data-tone="berry"] .k16-met-seg[data-lit="1"] { background: var(--k16-accent, #ff3d9a); border-color: #c4126b; }
.k16-met-row[data-tone="mint"] .k16-met-seg[data-lit="1"] { background: var(--k16-mint, #6ef2c4); border-color: #1db987; }
.k16-met-row[data-tone="lemon"] .k16-met-seg[data-lit="1"] { background: var(--k16-lemon, #ffe047); border-color: #d4b000; }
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
    const safeDuration = Number.isFinite(durationMs) ? Math.max(1, durationMs) : 900;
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
  }, [durationMs]);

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
        {safeItems.map((item) => {
          const litCount = Math.round(item.litSegments * eased);
          return (
            <div key={item.label} className="k16-met-row" data-tone={item.tone}>
              <div className="k16-met-line">
                <span className="k16-met-name">{item.label}</span>
                <span className="k16-met-num">
                  {formatVal(item.target * eased, item.decimals ?? 0, item.suffix ?? '')}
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
