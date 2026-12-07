import { useCallback, useEffect, useRef, useState } from 'react';

export interface MetricItem {
  id: string;
  label: string;
  value: number;
  decimals?: number;
  suffix: string;
  delta: string;
  progress: number;
  sparkPath: string;
  stroke: string;
}

export interface MetricCounterProps {
  className?: string;
  title?: string;
  metrics?: MetricItem[];
  durationMs?: number;
}

const DEFAULT_METRICS: MetricItem[] = [
  {
    id: 'clarity',
    label: '蓝宝石光学通透率',
    value: 99.4,
    decimals: 1,
    suffix: '%',
    delta: 'AR 增透',
    progress: 0.96,
    sparkPath: 'M2 19C20 18 36 14 54 11C74 7 92 4 118 3',
    stroke: '#0071e3',
  },
  {
    id: 'latency',
    label: '空间声场同步延迟',
    value: 0.8,
    decimals: 1,
    suffix: ' ms',
    delta: '超低延迟',
    progress: 0.92,
    sparkPath: 'M2 14H28L38 6L48 18L58 12H118',
    stroke: '#38bdf8',
  },
  {
    id: 'battery',
    label: '液态电芯连续续航',
    value: 42,
    decimals: 0,
    suffix: ' h',
    delta: '快充 10m',
    progress: 0.84,
    sparkPath: 'M2 18C26 16 42 7 68 7C92 7 104 6 118 5',
    stroke: '#6366f1',
  },
  {
    id: 'anc',
    label: '自适应混合降噪',
    value: 48,
    decimals: 0,
    suffix: ' dB',
    delta: '自适应',
    progress: 0.88,
    sparkPath: 'M2 5C28 6 44 13 68 17C88 20 104 19 118 19',
    stroke: '#0071e3',
  },
];

const STYLES = `
.k14-met-stage,
.k14-met-stage *,
.k14-met-stage *::before,
.k14-met-stage *::after {
  box-sizing: border-box;
}
.k14-met-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 18px 16px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k14-met-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-met-orb { position: absolute; border-radius: 999px; }
.k14-met-orb-1 {
  width: 240px; height: 240px; top: -70px; left: -30px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.5) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-met-orb-2 {
  width: 210px; height: 210px; bottom: -60px; right: -30px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.5) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-met-header { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k14-met-title { font-size: 12px; font-weight: 700; letter-spacing: 0.03em; color: var(--k14-text-secondary, #515158); }
.k14-met-replay {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 12px; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  background: rgba(255, 255, 255, 0.78);
  color: var(--k14-accent, #0071e3);
  font-family: inherit; font-size: 11.5px; font-weight: 600;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 12px -4px rgba(0, 113, 227, 0.16);
  cursor: pointer;
  transition: transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), background-color 200ms ease;
}
.k14-met-replay:hover { background: rgba(255, 255, 255, 0.95); transform: translateY(-1px); }
.k14-met-grid { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.k14-met-tile {
  padding: 13px 14px; border-radius: 20px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(244, 249, 255, 0.58)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 18px -4px rgba(15, 42, 86, 0.12));
  display: flex; flex-direction: column; gap: 5px;
  transition: transform 300ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 260ms ease;
}
.k14-met-tile:hover { transform: translateY(-2px); box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 1), 0 12px 24px -8px rgba(0, 113, 227, 0.2); }
.k14-met-row { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
.k14-met-val { font-size: 24px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; font-variant-numeric: tabular-nums; }
.k14-met-delta {
  padding: 2px 7px; border-radius: 999px;
  background: rgba(0, 113, 227, 0.1);
  color: var(--k14-accent-deep, #0058b0);
  font-size: 10.5px; font-weight: 600;
}
.k14-met-label { font-size: 11.5px; color: var(--k14-text-secondary, #515158); }
.k14-met-spark { width: 100%; height: 24px; display: block; }
.k14-met-bar-track { height: 4px; border-radius: 999px; background: rgba(15, 42, 86, 0.08); overflow: hidden; }
.k14-met-bar-fill {
  height: 100%; border-radius: 999px;
  background: linear-gradient(90deg, #38bdf8 0%, #0071e3 100%);
  transform-origin: left center;
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-met-tile { background: rgba(255, 255, 255, 0.92); }
}
.k14-met-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (max-width: 380px) { .k14-met-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) {
  .k14-met-stage *,
  .k14-met-stage *::before,
  .k14-met-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function MetricCounter({
  className = '',
  title = 'AURA LAB · 光学与声学实测指标',
  metrics = DEFAULT_METRICS,
  durationMs = 1050,
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [ratio, setRatio] = useState<number>(1);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const replay = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRatio(1);
      return;
    }
    const safeDuration = Number.isFinite(durationMs) ? Math.max(1, durationMs) : 1050;
    const start = performance.now();
    setRatio(0);
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / safeDuration);
      const eased = 1 - Math.pow(1 - t, 4);
      setRatio(eased);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [durationMs]);

  useEffect(() => {
    let started = false;
    let io: IntersectionObserver | null = null;
    let fallback: number | null = null;

    if (typeof IntersectionObserver !== 'undefined' && stageRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          if (!started && entries.some((entry) => entry.isIntersecting)) {
            started = true;
            io?.disconnect();
            replay();
          }
        },
        { threshold: 0.2 }
      );
      io.observe(stageRef.current);
      fallback = window.setTimeout(() => {
        if (!started) {
          started = true;
          io?.disconnect();
          replay();
        }
      }, 220);
    } else {
      replay();
    }

    return () => {
      if (io) io.disconnect();
      if (fallback !== null) window.clearTimeout(fallback);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [replay]);

  return (
    <div ref={stageRef} className={`k14-stage k14-met-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-met-mesh" aria-hidden="true">
        <span className="k14-met-orb k14-met-orb-1" />
        <span className="k14-met-orb k14-met-orb-2" />
      </div>

      <div className="k14-met-header">
        <span className="k14-met-title">{title}</span>
        <button type="button" className="k14-met-replay" onClick={replay}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2.5V5.5H10.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>重播动效</span>
        </button>
      </div>

      <div className="k14-met-grid">
        {safeMetrics.map((m) => {
          const val = m.value * ratio;
          const formatted = m.decimals && m.decimals > 0 ? val.toFixed(m.decimals) : String(Math.round(val));
          return (
            <div key={m.id} className="k14-met-tile">
              <div className="k14-met-row">
                <span className="k14-met-val">
                  {formatted}
                  {m.suffix}
                </span>
                <span className="k14-met-delta">{m.delta}</span>
              </div>
              <span className="k14-met-label">{m.label}</span>
              <svg className="k14-met-spark" viewBox="0 0 120 24" fill="none" aria-hidden="true">
                <path d={m.sparkPath} stroke={m.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="k14-met-bar-track">
                <div
                  className="k14-met-bar-fill"
                  style={{ transform: `scaleX(${(m.progress * ratio).toFixed(3)})` }}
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
