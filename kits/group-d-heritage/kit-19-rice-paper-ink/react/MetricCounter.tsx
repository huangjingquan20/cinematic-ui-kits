import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface MetricSpec {
  id: string;
  label: string;
  target: number;
  decimals?: number;
  unit: string;
  path: string;
  stroke: string;
  dot: [number, number];
}

export interface MetricCounterProps {
  title?: string;
  items?: MetricSpec[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ITEMS: MetricSpec[] = [
  {
    id: 'paper',
    label: '手工宣纸年产',
    target: 12840,
    decimals: 0,
    unit: '刀',
    path: 'M4 26 C22 24 34 19 52 17 C72 15 88 9 112 6',
    stroke: '#1c1917',
    dot: [112, 6],
  },
  {
    id: 'ink',
    label: '古法制墨工序',
    target: 108,
    decimals: 0,
    unit: '道',
    path: 'M4 25 L26 25 L34 19 L58 19 L68 13 L92 13 L112 7',
    stroke: '#4b6358',
    dot: [112, 7],
  },
  {
    id: 'collector',
    label: '典藏藏家复购',
    target: 98.6,
    decimals: 1,
    unit: '%',
    path: 'M4 24 Q28 22 46 15 T82 11 T112 5',
    stroke: '#1c1917',
    dot: [112, 5],
  },
];

const STYLES = `
.k19-met-root,
.k19-met-root *,
.k19-met-root *::before,
.k19-met-root *::after {
  box-sizing: border-box;
}
.k19-met-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-met-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-met-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k19-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-met-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.k19-met-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 12px;
  font-weight: 700;
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.4);
  transform: rotate(-2.5deg);
}
.k19-met-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k19-text, #1c1917);
}
.k19-met-replay {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-ink-mid, #3b3530);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 180ms ease, color 180ms ease, transform 150ms ease;
}
.k19-met-replay:hover {
  border-color: var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
}
.k19-met-replay:active {
  transform: translateY(1px);
}
.k19-met-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-md, 4px);
}
.k19-met-cell {
  padding: 14px 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.k19-met-cell + .k19-met-cell {
  border-left: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-met-label {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  color: var(--k19-muted, #625950);
  letter-spacing: 0.04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k19-met-num-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
}
.k19-met-val {
  font-family: var(--k19-font-serif, "Songti SC", Georgia, serif);
  font-size: 22px;
  font-weight: 700;
  line-height: 1.05;
  color: var(--k19-text, #1c1917);
  font-variant-numeric: tabular-nums;
}
.k19-met-unit {
  font-size: 11.5px;
  color: var(--k19-accent, #b83227);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-weight: 700;
}
.k19-met-spark {
  display: block;
  width: 100%;
  height: 32px;
  margin-top: 2px;
}
.k19-met-stroke {
  stroke-dasharray: 160;
  stroke-dashoffset: 160;
  transition: none;
}
.k19-met-root[data-drawn="true"] .k19-met-stroke {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 1050ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
.k19-met-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--k19-muted, #625950);
  padding-top: 2px;
}
.k19-met-rule {
  width: 100%;
  height: 3px;
  border-top: 1px solid rgba(28, 25, 23, 0.2);
  border-bottom: 1px solid rgba(28, 25, 23, 0.08);
}
.k19-met-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (max-width: 390px) {
  .k19-met-val { font-size: 18px; }
  .k19-met-cell { padding: 12px 7px 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .k19-met-root *,
  .k19-met-root *::before,
  .k19-met-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k19-met-stroke { stroke-dashoffset: 0 !important; }
}
`;

function formatMetric(value: number, decimals = 0): string {
  if (decimals > 0) return value.toFixed(decimals);
  return Math.round(value).toLocaleString('zh-CN');
}

export function MetricCounter({
  title = '松烟斋 · 工坊年度纪实',
  items = DEFAULT_ITEMS,
  durationMs = 1100,
  className = '',
}: MetricCounterProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-metric-${uid}`;
  const [values, setValues] = useState<number[]>(() => items.map(() => 0));
  const [drawn, setDrawn] = useState(false);
  const [pass, setPass] = useState(0);
  const rafRef = useRef<number | null>(null);
  const frameResetRef1 = useRef<number | null>(null);
  const frameResetRef2 = useRef<number | null>(null);

  const runCount = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (frameResetRef1.current !== null) {
      cancelAnimationFrame(frameResetRef1.current);
      frameResetRef1.current = null;
    }
    if (frameResetRef2.current !== null) {
      cancelAnimationFrame(frameResetRef2.current);
      frameResetRef2.current = null;
    }
    setPass((prev) => prev + 1);

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setValues(items.map((item) => item.target));
      setDrawn(true);
      return;
    }

    setDrawn(false);
    setValues(items.map(() => 0));
    frameResetRef1.current = requestAnimationFrame(() => {
      frameResetRef1.current = null;
      frameResetRef2.current = requestAnimationFrame(() => {
        frameResetRef2.current = null;
        setDrawn(true);
      });
    });

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValues(items.map((item) => item.target * eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [durationMs, items]);

  useEffect(() => {
    runCount();
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (frameResetRef1.current !== null) cancelAnimationFrame(frameResetRef1.current);
      if (frameResetRef2.current !== null) cancelAnimationFrame(frameResetRef2.current);
    };
  }, [runCount]);

  return (
    <div
      className={`k19-met-root ${className}`.trim()}
      data-k19-metrics=""
      data-drawn={drawn ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <svg className="k19-met-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-met-wrap">
        <div className="k19-met-head">
          <div className="k19-met-brand">
            <span className="k19-met-seal" aria-hidden="true">
              录
            </span>
            <h3 className="k19-met-title">{title}</h3>
          </div>
          <button
            type="button"
            className="k19-met-replay"
            aria-label="重新播放指标递增动画"
            onClick={runCount}
          >
            <span>重演墨迹</span>
          </button>
        </div>

        <div className="k19-met-grid">
          {items.map((item, idx) => (
            <div key={item.id} className="k19-met-cell">
              <span className="k19-met-label">{item.label}</span>
              <div className="k19-met-num-row">
                <span
                  className="k19-met-val"
                  aria-label={formatMetric(item.target, item.decimals)}
                >
                  {formatMetric(values[idx] ?? 0, item.decimals)}
                </span>
                <span className="k19-met-unit">{item.unit}</span>
              </div>
              <svg className="k19-met-spark" viewBox="0 0 120 32" fill="none" aria-hidden="true">
                <path
                  className="k19-met-stroke"
                  d={item.path}
                  stroke={item.stroke}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={item.dot[0]} cy={item.dot[1]} r="2.6" fill="#b83227" />
              </svg>
            </div>
          ))}
        </div>

        <div className="k19-met-rule" aria-hidden="true" />
        <div className="k19-met-foot">
          <span>宣城泾县工坊 · 丙午岁次造册</span>
          <span>已演 {String(pass).padStart(2, '0')} 回</span>
        </div>
      </div>
    </div>
  );
}

export default MetricCounter;
