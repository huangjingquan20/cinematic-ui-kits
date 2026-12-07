import { useCallback, useEffect, useRef, useState } from 'react';

export interface MetricCounterItem {
  id: string;
  label: string;
  value: number;
  decimals?: number;
  comma?: boolean;
  suffix?: string;
  color: string;
  bars: number[];
}

export interface MetricCounterProps {
  items?: MetricCounterItem[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ITEMS: MetricCounterItem[] = [
  {
    id: 'sellout',
    label: '3分钟售罄率',
    value: 98.4,
    decimals: 1,
    suffix: '%',
    color: '#ffde00',
    bars: [9, 13, 16, 20, 23, 25],
  },
  {
    id: 'claimed',
    label: '已认领独立编号',
    value: 1420,
    decimals: 0,
    comma: true,
    suffix: '',
    color: '#ff2e93',
    bars: [7, 11, 14, 18, 21, 24],
  },
  {
    id: 'ship',
    label: '顺丰硬盒发出',
    value: 48,
    decimals: 0,
    suffix: 'h',
    color: '#00e599',
    bars: [17, 19, 21, 22, 23, 24],
  },
];

const STYLES = `
.k13-met-root,
.k13-met-root *,
.k13-met-root *::before,
.k13-met-root *::after {
  box-sizing: border-box;
}
.k13-met-stage {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k13-met-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-met-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k13-met-heading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  border-radius: 4px;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 900;
  letter-spacing: 0.04em;
}
.k13-met-replay {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)), box-shadow 90ms ease;
}
.k13-met-replay:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--k13-border, #111111); }
.k13-met-replay:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--k13-border, #111111); }
.k13-met-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.k13-met-card {
  background: var(--k13-surface, #ffffff);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.k13-met-band { height: 10px; border-bottom: 2px solid var(--k13-border, #111111); }
.k13-met-inner { padding: 11px 10px 10px; display: flex; flex-direction: column; gap: 6px; }
.k13-met-val {
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 24px;
  font-weight: 900;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.k13-met-label { font-size: 11.5px; font-weight: 800; color: var(--k13-muted, #4b5563); }
.k13-met-spark { width: 100%; height: 28px; display: block; margin-top: 2px; }
.k13-met-bar {
  transform-box: fill-box;
  transform-origin: bottom center;
  transition: transform 280ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
}
.k13-met-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (max-width: 410px) {
  .k13-met-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .k13-met-root *,
  .k13-met-root *::before,
  .k13-met-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

function formatMetric(value: number, decimals = 0, comma = false, suffix = ''): string {
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  const parts = fixed.split('.');
  if (comma) {
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return parts.join('.') + suffix;
}

export function MetricCounter({
  items = DEFAULT_ITEMS,
  durationMs = 900,
  className = '',
}: MetricCounterProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [progress, setProgress] = useState<number>(1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const play = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    const safeDuration = Number.isFinite(durationMs) ? Math.max(1, durationMs) : 900;
    const start = performance.now();
    setProgress(0);
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / safeDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [durationMs]);

  useEffect(() => {
    let triggered = false;
    let io: IntersectionObserver | null = null;
    let fallbackTimer: number | null = null;

    if (typeof IntersectionObserver !== 'undefined' && rootRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          if (!triggered && entries.some((entry) => entry.isIntersecting)) {
            triggered = true;
            io?.disconnect();
            play();
          }
        },
        { threshold: 0.15 }
      );
      io.observe(rootRef.current);
      fallbackTimer = window.setTimeout(() => {
        if (!triggered) {
          triggered = true;
          io?.disconnect();
          play();
        }
      }, 200);
    } else {
      play();
    }

    return () => {
      if (io) io.disconnect();
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [play]);

  const barScale = 0.15 + 0.85 * progress;

  return (
    <div ref={rootRef} className={`k13-root k13-met-root k13-stage k13-met-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k13-met-top">
        <span className="k13-met-heading">DROP #09 · 实时战报</span>
        <button type="button" className="k13-met-replay" onClick={play}>
          <span>重播数据</span>
          <span aria-hidden="true">↻</span>
        </button>
      </div>

      <div className="k13-met-grid">
        {safeItems.map((item) => (
          <div key={item.id} className="k13-met-card">
            <div className="k13-met-band" style={{ background: item.color }} />
            <div className="k13-met-inner">
              <div className="k13-met-val">
                {formatMetric(item.value * progress, item.decimals, item.comma, item.suffix)}
              </div>
              <div className="k13-met-label">{item.label}</div>
              <svg className="k13-met-spark" viewBox="0 0 96 28" aria-hidden="true">
                {item.bars.map((height, idx) => (
                  <rect
                    key={idx}
                    className="k13-met-bar"
                    x={2 + idx * 16}
                    y={27 - height}
                    width={12}
                    height={height}
                    fill={idx === item.bars.length - 1 ? '#111111' : item.color}
                    stroke="#111111"
                    strokeWidth="1.8"
                    style={{ transform: `scaleY(${barScale.toFixed(3)})` }}
                  />
                ))}
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MetricCounter;
