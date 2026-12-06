import { useCallback, useEffect, useRef, useState } from 'react';

export interface CyberMetricItem {
  id: string;
  label: string;
  target: number;
  decimals: number;
  unit: string;
  delta: string;
  tone: 'cyan' | 'violet' | 'emerald';
  sparkPath: string;
  endX: number;
  endY: number;
}

export interface MetricCounterProps {
  metrics?: CyberMetricItem[];
  title?: string;
  durationMs?: number;
  className?: string;
}

const DEFAULT_METRICS: CyberMetricItem[] = [
  {
    id: 'tops',
    label: '峰值算力',
    target: 240.8,
    decimals: 1,
    unit: 'TOPS',
    delta: '+38.4%',
    tone: 'cyan',
    sparkPath: 'M2 25 L24 21 L44 23 L66 12 L90 14 L116 4',
    endX: 116,
    endY: 4,
  },
  {
    id: 'latency',
    label: '推理延迟',
    target: 0.42,
    decimals: 2,
    unit: 'ms',
    delta: '-62%',
    tone: 'violet',
    sparkPath: 'M2 6 L26 11 L50 9 L74 18 L96 20 L116 25',
    endX: 116,
    endY: 25,
  },
  {
    id: 'uptime',
    label: '稳定在线',
    target: 99.98,
    decimals: 2,
    unit: '%',
    delta: 'LIVE',
    tone: 'emerald',
    sparkPath: 'M2 16 L24 14 L48 15 L72 9 L96 8 L116 5',
    endX: 116,
    endY: 5,
  },
];

const TONE_HEX: Record<'cyan' | 'violet' | 'emerald', string> = {
  cyan: '#22d3ee',
  violet: '#a855f7',
  emerald: '#34d399',
};

const STYLES = `
.k01-root[data-k01-r-metrics],
.k01-root[data-k01-r-metrics] *,
.k01-root[data-k01-r-metrics] *::before,
.k01-root[data-k01-r-metrics] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-metrics] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-mc-shell {
  width: 100%;
  max-width: 540px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(240px circle at 15% -10%, rgba(34, 211, 238, 0.14), transparent 62%),
    radial-gradient(220px circle at 92% 110%, rgba(168, 85, 247, 0.16), transparent 62%),
    linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  background-size: auto, auto, 24px 24px, 24px 24px, auto;
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k01-mc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k01-mc-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--k01-font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: #bae6fd;
}
.k01-mc-led { width: 7px; height: 7px; border-radius: 999px; background: var(--k01-accent); box-shadow: 0 0 10px rgba(34, 211, 238, 0.9); }
.k01-mc-replay {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.42);
  background: rgba(15, 23, 42, 0.9);
  color: #cffafe;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
.k01-mc-replay:hover { background: rgba(34, 211, 238, 0.16); border-color: var(--k01-accent); }
.k01-mc-replay:active { transform: scale(0.95); }
.k01-mc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.k01-mc-card {
  position: relative;
  padding: 13px 12px 11px;
  border-radius: 14px;
  background: rgba(7, 11, 20, 0.8);
  border: 1px solid rgba(30, 41, 59, 0.95);
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
}
.k01-mc-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 12%;
  right: 12%;
  height: 1.5px;
  background: linear-gradient(90deg, transparent, var(--k01-kpi-color, #22d3ee), transparent);
}
.k01-mc-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.k01-mc-label { font-size: 11.5px; color: var(--k01-muted); }
.k01-mc-delta {
  font-family: var(--k01-font-mono);
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  color: var(--k01-kpi-color, #22d3ee);
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(34, 211, 238, 0.28);
}
.k01-mc-card[data-k01-tone="violet"] { --k01-kpi-color: #a855f7; }
.k01-mc-card[data-k01-tone="violet"] .k01-mc-delta { background: rgba(168, 85, 247, 0.14); border-color: rgba(168, 85, 247, 0.34); }
.k01-mc-card[data-k01-tone="emerald"] { --k01-kpi-color: #34d399; }
.k01-mc-card[data-k01-tone="emerald"] .k01-mc-delta { background: rgba(52, 211, 153, 0.14); border-color: rgba(52, 211, 153, 0.34); }
.k01-mc-val-row { display: flex; align-items: baseline; gap: 4px; }
.k01-mc-num {
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.1;
  color: #ffffff;
}
.k01-mc-unit { font-family: var(--k01-font-mono); font-size: 11px; color: var(--k01-muted); }
.k01-mc-divider { height: 1px; background: linear-gradient(90deg, rgba(148, 163, 184, 0.24), transparent); }
.k01-mc-spark { width: 100%; height: 30px; display: block; overflow: visible; }
.k01-mc-spark-line {
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 160;
  stroke-dashoffset: 0;
  animation: k01-spark-draw 1.05s var(--k01-ease-out);
}
.k01-mc-note { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--k01-muted); }
.k01-root[data-k01-r-metrics] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-spark-draw { from { stroke-dashoffset: 160; } to { stroke-dashoffset: 0; } }
@media (max-width: 420px) { .k01-mc-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .k01-mc-spark-line { animation: none; stroke-dashoffset: 0; } }
`;

export function MetricCounter({
  metrics = DEFAULT_METRICS,
  title = 'AETHER 实时遥测脉冲',
  durationMs = 1050,
  className = '',
}: MetricCounterProps) {
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const [values, setValues] = useState<number[]>(() => safeMetrics.map(() => 0));
  const [runKey, setRunKey] = useState(0);
  const [status, setStatus] = useState('采样周期 100ms · 集群遥测通道正常');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const metricsRef = useRef(safeMetrics);
  metricsRef.current = safeMetrics;

  const runAnimation = useCallback(
    (isReplay: boolean) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setRunKey((k) => k + 1);

      const list = metricsRef.current;
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced) {
        setValues(list.map((m) => m.target));
        setStatus('减弱动效已开启 · 已显示终值');
        return;
      }

      setStatus(isReplay ? '正在重播遥测脉冲采样...' : '采样周期 100ms · 集群遥测通道正常');
      const start = performance.now();
      const tick = (now: number) => {
        const currentList = metricsRef.current;
        const p = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - p, 3);
        setValues(currentList.map((m) => m.target * eased));
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          setValues(currentList.map((m) => m.target));
          setStatus('遥测采样完成 · 全链路指标达标');
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [durationMs]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      runAnimation(false);
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    let triggered = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!triggered && entries.some((entry) => entry.isIntersecting)) {
          triggered = true;
          io.disconnect();
          runAnimation(false);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [runAnimation]);

  return (
    <div ref={rootRef} className={`k01-root k01-stage ${className}`.trim()} data-k01-r-metrics="">
      <style>{STYLES}</style>
      <section className="k01-mc-shell" aria-label="脉冲遥测数字指标卡">
        <div className="k01-mc-head">
          <span className="k01-mc-kicker">
            <span className="k01-mc-led" aria-hidden="true" />
            {title}
          </span>
          <button
            type="button"
            className="k01-mc-replay"
            aria-label="重新播放遥测数字递增动画"
            onClick={() => runAnimation(true)}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8a5 5 0 11-1.4-3.5M13 2.5v2.8h-2.8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>重播动画</span>
          </button>
        </div>

        <div className="k01-mc-grid">
          {safeMetrics.map((item, idx) => {
            const hex = TONE_HEX[item.tone];
            const currentVal = values[idx] ?? 0;
            return (
              <article
                key={item.id}
                className="k01-mc-card"
                data-k01-tone={item.tone}
                aria-label={`${item.label} ${item.target} ${item.unit}`}
              >
                <div className="k01-mc-meta">
                  <span className="k01-mc-label">{item.label}</span>
                  <span className="k01-mc-delta">{item.delta}</span>
                </div>
                <div className="k01-mc-val-row">
                  <span className="k01-mc-num">{currentVal.toFixed(item.decimals)}</span>
                  <span className="k01-mc-unit">{item.unit}</span>
                </div>
                <span className="k01-mc-divider" aria-hidden="true" />
                <svg key={`${item.id}-${runKey}`} className="k01-mc-spark" viewBox="0 0 120 30" aria-hidden="true">
                  <path className="k01-mc-spark-line" d={item.sparkPath} stroke={hex} />
                  <circle cx={item.endX} cy={item.endY} r="3" fill={hex} />
                </svg>
              </article>
            );
          })}
        </div>

        <div className="k01-mc-note" role="status" aria-live="polite">
          <span>{status}</span>
          <span>第 {Math.max(1, runKey)} 次采样</span>
        </div>
      </section>
    </div>
  );
}

export default MetricCounter;
