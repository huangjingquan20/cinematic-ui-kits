import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface OpticalMetricItem {
  id: string;
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  subtitle: string;
  barTop: string;
  barBottom: string;
  weights: readonly [number, number, number, number, number];
}

export interface MetricCounterProps {
  title?: string;
  metrics?: readonly OpticalMetricItem[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: readonly OpticalMetricItem[] = [
  {
    id: 'diffraction',
    label: '衍射效率',
    target: 98.4,
    decimals: 1,
    suffix: '%',
    subtitle: '532nm 一级衍射峰值',
    barTop: '#38f2e6',
    barBottom: '#c084fc',
    weights: [0.56, 0.78, 0.98, 0.88, 0.72]
  },
  {
    id: 'wavefront',
    label: '波前误差',
    target: 0.04,
    decimals: 2,
    suffix: ' λ',
    subtitle: 'RMS 干涉相位残差',
    barTop: '#f6cf57',
    barBottom: '#f26bb8',
    weights: [0.42, 0.68, 0.82, 0.64, 0.48]
  },
  {
    id: 'refresh',
    label: '全息帧率',
    target: 240,
    decimals: 0,
    suffix: ' Hz',
    subtitle: '空间光调制刷新率',
    barTop: '#f26bb8',
    barBottom: '#c084fc',
    weights: [0.62, 0.84, 0.92, 0.96, 0.8]
  }
];

const STYLES = `
.k05-lum-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 16px;
  border-radius: 18px;
  background-color: var(--k05-surface, #15112a);
  background-image: linear-gradient(165deg, rgba(192, 132, 252, 0.1) 0%, var(--k05-bg, #0b0918) 100%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 20px 42px -18px rgba(5, 3, 18, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k05-lum-root, .k05-lum-root *, .k05-lum-root *::before, .k05-lum-root *::after { box-sizing: border-box; }
.k05-lum-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.k05-lum-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-lum-actions { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
.k05-lum-run {
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k05-accent-alt, #38f2e6);
  padding: 3px 7px;
  border-radius: 999px;
  background: rgba(56, 242, 230, 0.12);
  border: 1px solid rgba(56, 242, 230, 0.34);
}
.k05-lum-replay {
  appearance: none;
  border: 1px solid rgba(192, 132, 252, 0.45);
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 999px;
  cursor: pointer;
}
.k05-lum-replay:hover { border-color: var(--k05-accent-alt, #38f2e6); background: #271f4d; }
.k05-lum-replay:focus-visible { outline: 2px solid var(--k05-accent-alt, #38f2e6); outline-offset: 2px; }
.k05-lum-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.k05-lum-card {
  padding: 12px 10px;
  border-radius: 14px;
  background: var(--k05-surface-2, #1d173a);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.16);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.k05-lum-label { font-size: 11px; font-weight: 600; color: var(--k05-muted, #b4a9d6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k05-lum-eq {
  height: 62px;
  padding: 6px;
  border-radius: 10px;
  background: var(--k05-bg, #0b0918);
  border: 1px solid rgba(44, 36, 82, 0.85);
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  align-items: end;
}
.k05-lum-col { height: 100%; border-radius: 3px; background: rgba(192, 132, 252, 0.08); overflow: hidden; display: flex; align-items: flex-end; }
.k05-lum-bar {
  width: 100%;
  height: 100%;
  border-radius: 3px;
  transform-origin: bottom center;
  background: linear-gradient(180deg, #f3eeff 0%, var(--k05-bar-top, #38f2e6) 14%, var(--k05-bar-bot, #c084fc) 100%);
}
.k05-lum-val { font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--k05-text, #f3eeff); white-space: nowrap; }
.k05-lum-sub { font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace); font-size: 10px; color: var(--k05-muted, #b4a9d6); margin-top: -6px; }
@media (max-width: 420px) {
  .k05-lum-grid { grid-template-columns: 1fr; }
  .k05-lum-eq { height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .k05-lum-root, .k05-lum-root *, .k05-lum-root *::before, .k05-lum-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function MetricCounter({
  title = '光子通量与波前遥测',
  metrics = DEFAULT_METRICS,
  durationMs = 860,
  className = ''
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [progress, setProgress] = useState<number>(0);
  const [runCount, setRunCount] = useState<number>(1);
  const rootRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number>(0);

  const runAnimation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || durationMs <= 0) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [durationMs]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    if (typeof IntersectionObserver !== 'undefined') {
      let started = false;
      const io = new IntersectionObserver(
        (entries) => {
          if (!started && entries[0]?.isIntersecting) {
            started = true;
            runAnimation();
            io.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      io.observe(node);
      return () => {
        io.disconnect();
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
    runAnimation();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [runAnimation]);

  const eased = 1 - Math.pow(1 - progress, 3);

  return (
    <>
      <style>{STYLES}</style>
      <section ref={rootRef} className={`k05-lum-root${className ? ` ${className}` : ''}`} aria-label="光子通量光谱指标矩阵">
        <div className="k05-lum-top">
          <h3 className="k05-lum-title">{title}</h3>
          <div className="k05-lum-actions">
            <span className="k05-lum-run">CAL #{runCount < 10 ? `0${runCount}` : String(runCount)}</span>
            <button
              type="button"
              className="k05-lum-replay"
              onClick={() => {
                setRunCount((c) => c + 1);
                runAnimation();
              }}
            >
              重新校准
            </button>
          </div>
        </div>

        <div className="k05-lum-grid">
          {safeMetrics.map((item) => {
            const cardStyle = {
              '--k05-bar-top': item.barTop,
              '--k05-bar-bot': item.barBottom
            } as CSSProperties;
            return (
              <article key={item.id} className="k05-lum-card" style={cardStyle}>
                <div className="k05-lum-label">{item.label}</div>
                <div className="k05-lum-eq" aria-hidden="true">
                  {item.weights.map((weight, idx) => {
                    const sc = Math.max(0.08, Math.min(1, weight * eased));
                    return (
                      <span key={idx} className="k05-lum-col">
                        <span className="k05-lum-bar" style={{ transform: `scaleY(${sc.toFixed(3)})` }} />
                      </span>
                    );
                  })}
                </div>
                <div className="k05-lum-val">
                  {(item.target * eased).toFixed(item.decimals)}
                  {item.suffix}
                </div>
                <div className="k05-lum-sub">{item.subtitle}</div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default MetricCounter;
