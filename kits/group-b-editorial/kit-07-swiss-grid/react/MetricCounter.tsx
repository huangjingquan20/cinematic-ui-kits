import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface SwissMetricItem {
  id: string;
  code: string;
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  fillRatio: number;
}

export interface MetricCounterProps {
  className?: string;
  title?: string;
  items?: SwissMetricItem[];
  durationMs?: number;
}

const DEFAULT_ITEMS: SwissMetricItem[] = [
  { id: 'exhibits', code: 'M-01', label: '展品档案总数', target: 480, decimals: 0, suffix: '件', fillRatio: 0.84 },
  { id: 'tolerance', code: 'M-02', label: '公差校准精度', target: 99.8, decimals: 1, suffix: '%', fillRatio: 0.96 },
  { id: 'visitors', code: 'M-03', label: '年展观展人次', target: 18.4, decimals: 1, suffix: '万', fillRatio: 0.72 },
];

const STYLES = `
.k07-metrics-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-metrics-stage, .k07-metrics-stage *, .k07-metrics-stage *::before, .k07-metrics-stage *::after { box-sizing: border-box; }
.k07-metrics-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-metrics-box { background: var(--k07-surface); border: 1px solid var(--k07-border); }
.k07-metrics-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-bottom: 1px solid var(--k07-border); }
.k07-metrics-head-left { display: flex; align-items: center; gap: 8px; font-family: var(--k07-font-mono); font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-metrics-status { padding: 2px 5px; background: var(--k07-bg); border: 1px solid var(--k07-border); color: var(--k07-accent); font-weight: 700; }
.k07-metrics-replay { appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 4px 10px; font-family: var(--k07-font-sans); font-size: 11px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-metrics-replay:hover { background: var(--k07-accent); border-color: var(--k07-accent); color: #ffffff; }
.k07-metrics-replay-svg { width: 12px; height: 12px; transition: transform 280ms var(--k07-ease); }
.k07-metrics-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.k07-metric-cell { padding: 14px 12px 12px; border-right: 1px solid var(--k07-border); border-bottom: 1px solid var(--k07-border); }
.k07-metric-cell:last-child { border-right: 0; }
.k07-metric-code { display: block; font-family: var(--k07-font-mono); font-size: 10px; letter-spacing: 0.08em; color: var(--k07-accent); font-weight: 700; margin-bottom: 6px; }
.k07-metric-val-row { display: flex; align-items: baseline; gap: 2px; margin-bottom: 4px; }
.k07-metric-num { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 26px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; color: var(--k07-text); }
.k07-metric-unit { font-size: 12px; font-weight: 700; color: var(--k07-muted); }
.k07-metric-label { font-size: 12px; color: var(--k07-muted); margin: 0 0 10px; }
.k07-metric-ruler { position: relative; height: 18px; }
.k07-metric-ruler-svg { display: block; width: 100%; height: 18px; }
.k07-metric-bar-track { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--k07-surface-alt); overflow: hidden; }
.k07-metric-bar-fill { position: absolute; inset: 0; background: var(--k07-accent); transform-origin: left center; }
.k07-metrics-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; background: var(--k07-bg); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 9px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-metrics-scale { display: flex; gap: 14px; }
@media (max-width: 420px) {
  .k07-metrics-grid { grid-template-columns: 1fr; }
  .k07-metric-cell { border-right: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .k07-metrics-stage, .k07-metrics-stage *, .k07-metrics-stage *::before, .k07-metrics-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function MetricCounter({
  className = '',
  title = 'EXHIBITION TELEMETRY · ZH-2026',
  items = DEFAULT_ITEMS,
  durationMs = 950,
}: MetricCounterProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [progress, setProgress] = useState<number>(0);
  const [calibrating, setCalibrating] = useState<boolean>(false);
  const [runCount, setRunCount] = useState<number>(0);
  const [spinDeg, setSpinDeg] = useState<number>(0);

  const rafRef = useRef<number | null>(null);

  const startAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setRunCount((c) => c + 1);
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setProgress(1);
      setCalibrating(false);
      return;
    }

    setCalibrating(true);
    setProgress(0);
    const start = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / Math.max(120, durationMs));
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);
      if (raw < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setCalibrating(false);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [durationMs]);

  useEffect(() => {
    startAnimation();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [startAnimation]);

  const handleReplay = () => {
    setSpinDeg((d) => d + 360);
    startAnimation();
  };

  return (
    <div className={['k07-root', 'k07-metrics-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k07-metrics-box" aria-label="苏黎世年展游标遥测指标">
        <header className="k07-metrics-head">
          <div className="k07-metrics-head-left">
            <span>{title}</span>
            <span className="k07-metrics-status">{calibrating ? 'CALIBRATING' : 'LOCKED'}</span>
          </div>
          <button type="button" className="k07-metrics-replay" onClick={handleReplay}>
            <svg
              className="k07-metrics-replay-svg"
              style={{ transform: `rotate(${spinDeg}deg)` }}
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path d="M11.5 7A4.5 4.5 0 1 1 10.18 3.82L11.5 5.14V2.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
            </svg>
            <span>重播刻度</span>
          </button>
        </header>

        <div className="k07-metrics-grid">
          {safeItems.map((item) => {
            const val = item.target * progress;
            const formatted = item.decimals > 0 ? val.toFixed(item.decimals) : String(Math.round(val));
            return (
              <div key={item.id} className="k07-metric-cell">
                <span className="k07-metric-code">{item.code}</span>
                <div className="k07-metric-val-row">
                  <span className="k07-metric-num">{formatted}</span>
                  <span className="k07-metric-unit">{item.suffix}</span>
                </div>
                <p className="k07-metric-label">{item.label}</p>
                <div className="k07-metric-ruler">
                  <svg className="k07-metric-ruler-svg" viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
                    <g stroke="#5a6270" strokeWidth="1">
                      <line x1="1" y1="3" x2="1" y2="14" stroke="#111318" />
                      <line x1="13" y1="8" x2="13" y2="14" />
                      <line x1="25" y1="8" x2="25" y2="14" />
                      <line x1="37" y1="5" x2="37" y2="14" stroke="#111318" />
                      <line x1="49" y1="8" x2="49" y2="14" />
                      <line x1="60" y1="3" x2="60" y2="14" stroke="#e11d2e" />
                      <line x1="72" y1="8" x2="72" y2="14" />
                      <line x1="84" y1="5" x2="84" y2="14" stroke="#111318" />
                      <line x1="96" y1="8" x2="96" y2="14" />
                      <line x1="108" y1="8" x2="108" y2="14" />
                      <line x1="119" y1="3" x2="119" y2="14" stroke="#111318" />
                    </g>
                  </svg>
                  <div className="k07-metric-bar-track">
                    <div
                      className="k07-metric-bar-fill"
                      style={{ transform: `scaleX(${(item.fillRatio * progress).toFixed(4)})` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="k07-metrics-foot">
          <div className="k07-metrics-scale" aria-hidden="true">
            <span>00</span>
            <span>20</span>
            <span>40</span>
            <span>60</span>
            <span>80</span>
            <span>100</span>
          </div>
          <span>
            {durationMs}MS · RUN #{String(runCount).padStart(2, '0')}
          </span>
        </footer>
      </section>
    </div>
  );
}

export default MetricCounter;
