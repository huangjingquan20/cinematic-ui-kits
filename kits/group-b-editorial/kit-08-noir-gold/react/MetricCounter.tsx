import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface HorologyMetric {
  id: string;
  target: number;
  decimals: number;
  suffix: string;
  label: string;
  sublabel: string;
  arcRatio: number;
}

export interface MetricCounterProps {
  metrics?: HorologyMetric[];
  durationMs?: number;
  replayLabel?: string;
  className?: string;
}

const ARC_LEN = 84;

const DEFAULT_METRICS: HorologyMetric[] = [
  { id: 'parts', target: 312, decimals: 0, suffix: '', label: '枚手工零件', sublabel: 'HAND-FINISHED', arcRatio: 0.88 },
  { id: 'reserve', target: 72, decimals: 0, suffix: 'h', label: '小时动储', sublabel: 'POWER RESERVE', arcRatio: 0.78 },
  { id: 'accuracy', target: 99.98, decimals: 2, suffix: '%', label: '精密校准', sublabel: 'CHRONOMETER', arcRatio: 0.96 },
];

const STYLES = `
.k08-metrics-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-metrics-stage, .k08-metrics-stage *, .k08-metrics-stage *::before, .k08-metrics-stage *::after { box-sizing: border-box; }
.k08-metrics-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-metrics { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 16px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.54), inset 0 0 0 1px rgba(212, 175, 55, 0.14); }
.k08-metrics-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid rgba(212, 175, 55, 0.18); margin-bottom: 14px; }
.k08-metrics-kicker { display: block; font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; }
.k08-metrics-sub { margin: 2px 0 0; font-family: var(--k08-font-serif); font-size: 14px; color: var(--k08-text); font-weight: 500; }
.k08-metrics-replay { appearance: none; border: 1px solid rgba(212, 175, 55, 0.42); background: rgba(212, 175, 55, 0.08); color: var(--k08-gold-soft); padding: 6px 11px; border-radius: 2px; font-family: var(--k08-font-serif); font-size: 11px; letter-spacing: 0.06em; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; transition: background-color 320ms var(--k08-ease), border-color 320ms var(--k08-ease); }
.k08-metrics-replay:hover { background: rgba(212, 175, 55, 0.2); border-color: var(--k08-gold-soft); }
.k08-metrics-replay-svg { width: 12px; height: 12px; transition: transform 560ms var(--k08-ease); }
.k08-metrics-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.k08-metric-card { position: relative; padding: 12px 10px 10px; text-align: center; background: rgba(11, 10, 9, 0.46); border: 1px solid rgba(212, 175, 55, 0.16); border-radius: 2px; }
.k08-metric-arc { display: block; width: 88px; height: 28px; margin: 0 auto 4px; }
.k08-metric-val { display: block; font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 25px; font-weight: 600; color: var(--k08-gold-soft); line-height: 1.15; margin-bottom: 4px; }
.k08-metric-label { display: block; font-size: 12px; color: var(--k08-text); margin-bottom: 2px; }
.k08-metric-sub { display: block; font-size: 8.5px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--k08-muted); }
@media (max-width: 380px) { .k08-metrics-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) {
  .k08-metrics-stage, .k08-metrics-stage *, .k08-metrics-stage *::before, .k08-metrics-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function MetricCounter({
  metrics = DEFAULT_METRICS,
  durationMs = 1100,
  replayLabel = '重现数据',
  className = '',
}: MetricCounterProps): React.ReactElement {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [progress, setProgress] = useState<number>(0);
  const [spin, setSpin] = useState<number>(0);
  const rafRef = useRef<number | null>(null);

  const run = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    const start = performance.now();
    setProgress(0);
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / Math.max(120, durationMs));
      const eased = 1 - Math.pow(1 - raw, 4);
      setProgress(eased);
      if (raw < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [durationMs]);

  useEffect(() => {
    run();
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [run]);

  return (
    <div className={['k08-stage', 'k08-metrics-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-metrics" aria-label="日内瓦制表铭文精密指标">
        <header className="k08-metrics-head">
          <div>
            <span className="k08-metrics-kicker">PROVENANCE · 日内瓦制表铭文</span>
            <h3 className="k08-metrics-sub">Calibre AU-08 天文台认证参数</h3>
          </div>
          <button
            type="button"
            className="k08-metrics-replay"
            onClick={() => {
              setSpin((s) => s + 360);
              run();
            }}
          >
            <svg
              className="k08-metrics-replay-svg"
              style={{ transform: `rotate(${spin}deg)` }}
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M11.6 7A4.6 4.6 0 1 1 10.2 3.7L11.6 5.1V2.2"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{replayLabel}</span>
          </button>
        </header>

        <div className="k08-metrics-grid">
          {safeMetrics.map((item) => {
            const cur = item.target * progress;
            const formatted =
              (item.decimals > 0 ? cur.toFixed(item.decimals) : String(Math.round(cur))) + item.suffix;
            const offset = ARC_LEN * (1 - item.arcRatio * progress);
            return (
              <div key={item.id} className="k08-metric-card">
                <svg className="k08-metric-arc" viewBox="0 0 88 28" fill="none" aria-hidden="true">
                  <path d="M10 24 A 34 22 0 0 1 78 24" stroke="#2d261b" strokeWidth="1.6" strokeLinecap="round" />
                  <path
                    d="M10 24 A 34 22 0 0 1 78 24"
                    stroke="#d4af37"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LEN}
                    strokeDashoffset={Number(offset.toFixed(2))}
                  />
                  <circle cx="44" cy="4" r="2" fill="#f3df9b" />
                </svg>
                <span className="k08-metric-val">{formatted}</span>
                <span className="k08-metric-label">{item.label}</span>
                <span className="k08-metric-sub">{item.sublabel}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default MetricCounter;
