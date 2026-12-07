import { useCallback, useEffect, useRef, useState } from 'react';

export interface FilmMetricItem {
  id: string;
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
  subLabel: string;
}

export interface MetricCounterProps {
  metrics?: FilmMetricItem[];
  durationMs?: number;
  title?: string;
  className?: string;
}

const DEFAULT_METRICS: FilmMetricItem[] = [
  { id: 'rolls', target: 36480, decimals: 0, suffix: '+', label: '累计精冲胶卷', subLabel: 'ROLLS PROCESSED' },
  { id: 'bath', target: 41.1, decimals: 1, suffix: '°C', label: 'ECN-2 恒温精度', subLabel: 'BATH STABILITY' },
  { id: 'fidelity', target: 99.4, decimals: 1, suffix: '%', label: '银盐阶调还原', subLabel: 'TONAL FIDELITY' },
];

const STYLES = `
.k20-met-root,
.k20-met-root *,
.k20-met-root *::before,
.k20-met-root *::after {
  box-sizing: border-box;
}
.k20-met-root {
  position: relative;
  width: 100%;
  max-width: 530px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-met-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  background: var(--k20-bg-deep, #0d0b0a);
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.18));
}
.k20-met-code {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k20-accent, #e89c4a);
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.36);
}
.k20-met-replay {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: var(--k20-surface, #211c18);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid rgba(200, 155, 84, 0.45);
  border-radius: 3px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 160ms ease, color 160ms ease, transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k20-met-replay:hover {
  border-color: var(--k20-halation, #f59e0b);
  color: var(--k20-accent, #e89c4a);
}
.k20-met-replay:active {
  transform: translateY(1px) scale(0.97);
}
.k20-met-body {
  padding: 14px;
  background: var(--k20-surface, #211c18);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k20-met-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.k20-met-card {
  padding: 10px 9px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  border-top: 2px solid var(--k20-accent, #e89c4a);
  border-radius: var(--k20-radius-sm, 4px);
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.k20-met-num-wrap { display: flex; align-items: baseline; gap: 2px; }
.k20-met-val {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--k20-text, #f3e9dc);
  font-variant-numeric: tabular-nums;
}
.k20-met-suf {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  color: var(--k20-accent, #e89c4a);
  font-weight: 700;
}
.k20-met-label {
  font-size: 11.5px;
  color: var(--k20-text-muted, #b5a28f);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k20-met-sub {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9px;
  color: var(--k20-sepia, #8f7965);
  letter-spacing: 0.06em;
}
.k20-hd-panel {
  padding: 10px 12px 8px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
  border-radius: var(--k20-radius-sm, 4px);
}
.k20-hd-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  color: var(--k20-text-muted, #b5a28f);
}
.k20-hd-svg { display: block; width: 100%; height: 76px; }
.k20-hd-curve {
  stroke-dasharray: 420;
  stroke-dashoffset: 420;
  transition: none;
}
.k20-met-root[data-drawn="true"] .k20-hd-curve {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 1100ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k20-hd-zones {
  display: flex;
  justify-content: space-between;
  margin-top: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 9.5px;
  color: var(--k20-sepia, #8f7965);
}
.k20-met-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (max-width: 390px) {
  .k20-met-val { font-size: 16px; }
  .k20-met-card { padding: 8px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .k20-met-root *,
  .k20-met-root *::before,
  .k20-met-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k20-hd-curve { stroke-dashoffset: 0 !important; }
}
`;

function fmtMetric(val: number, dec = 0): string {
  if (dec > 0) return val.toFixed(dec);
  return Math.round(val).toLocaleString('zh-CN');
}

export function MetricCounter({
  metrics = DEFAULT_METRICS,
  durationMs = 1100,
  title = 'DARKROOM TELEMETRY · 5219 BATCH',
  className = '',
}: MetricCounterProps) {
  const [values, setValues] = useState<number[]>(() => metrics.map(() => 0));
  const [drawn, setDrawn] = useState(false);
  const [pass, setPass] = useState(0);
  const rafRef = useRef<number | null>(null);
  const resetRafRef1 = useRef<number | null>(null);
  const resetRafRef2 = useRef<number | null>(null);

  const runPass = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resetRafRef1.current !== null) {
      cancelAnimationFrame(resetRafRef1.current);
      resetRafRef1.current = null;
    }
    if (resetRafRef2.current !== null) {
      cancelAnimationFrame(resetRafRef2.current);
      resetRafRef2.current = null;
    }
    setPass((prev) => prev + 1);

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setValues(metrics.map((m) => m.target));
      setDrawn(true);
      return;
    }

    setDrawn(false);
    setValues(metrics.map(() => 0));
    resetRafRef1.current = requestAnimationFrame(() => {
      resetRafRef1.current = null;
      resetRafRef2.current = requestAnimationFrame(() => {
        resetRafRef2.current = null;
        setDrawn(true);
      });
    });

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValues(metrics.map((m) => m.target * eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [durationMs, metrics]);

  useEffect(() => {
    runPass();
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetRafRef1.current !== null) cancelAnimationFrame(resetRafRef1.current);
      if (resetRafRef2.current !== null) cancelAnimationFrame(resetRafRef2.current);
    };
  }, [runPass]);

  return (
    <div
      className={`k20-met-root ${className}`.trim()}
      data-k20-metrics=""
      data-drawn={drawn ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k20-met-top">
        <span className="k20-met-code">{title}</span>
        <button
          type="button"
          className="k20-met-replay"
          aria-label="重播曝光遥测读数与密度曲线"
          onClick={runPass}
        >
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M16 10a6 6 0 1 1-1.7-4.2" strokeLinecap="round" />
            <path d="M16 3.5V7h-3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>重播曝光读数</span>
        </button>
      </div>

      <div className="k20-met-body">
        <div className="k20-met-grid">
          {metrics.map((item, idx) => (
            <div key={item.id} className="k20-met-card">
              <div className="k20-met-num-wrap">
                <span
                  className="k20-met-val"
                  aria-label={fmtMetric(item.target, item.decimals)}
                >
                  {fmtMetric(values[idx] ?? 0, item.decimals)}
                </span>
                <span className="k20-met-suf">{item.suffix}</span>
              </div>
              <span className="k20-met-label">{item.label}</span>
              <span className="k20-met-sub">{item.subLabel}</span>
            </div>
          ))}
        </div>

        <div className="k20-hd-panel">
          <div className="k20-hd-head">
            <span>H&amp;D SENSITOMETRIC CURVE</span>
            <span>PASS #{String(pass).padStart(2, '0')} · GAMMA 0.62</span>
          </div>
          <svg className="k20-hd-svg" viewBox="0 0 460 76" fill="none" aria-hidden="true">
            <line x1="0" y1="16" x2="460" y2="16" stroke="rgba(243,233,220,0.08)" strokeDasharray="3 4" />
            <line x1="0" y1="38" x2="460" y2="38" stroke="rgba(243,233,220,0.1)" strokeDasharray="3 4" />
            <line x1="0" y1="60" x2="460" y2="60" stroke="rgba(243,233,220,0.08)" strokeDasharray="3 4" />
            <line x1="230" y1="4" x2="230" y2="72" stroke="rgba(232,156,74,0.18)" />
            <path
              className="k20-hd-curve"
              d="M12 64 C92 63 136 58 188 45 C232 34 268 22 330 14 C376 9 414 8 448 8"
              stroke="#e89c4a"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="230" cy="34" r="6" fill="rgba(245,158,11,0.22)" />
            <circle cx="230" cy="34" r="3" fill="#f59e0b" />
            <circle cx="448" cy="8" r="2.5" fill="#c94030" />
          </svg>
          <div className="k20-hd-zones">
            <span>Z-II 暗部 TOE</span>
            <span>Z-V 18% 中灰 LINEAR</span>
            <span>Z-VIII 高光 SHOULDER</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MetricCounter;
