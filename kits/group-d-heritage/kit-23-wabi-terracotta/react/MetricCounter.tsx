import { useCallback, useEffect, useRef, useState } from 'react';

export interface KilnMetricItem {
  readonly label: string;
  readonly tag: string;
  readonly target: number;
  readonly decimals: number;
  readonly suffix: string;
  readonly ratio: number;
  readonly stroke: string;
  readonly textTone: string;
}

export interface MetricCounterProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly items?: readonly KilnMetricItem[];
  readonly durationMs?: number;
  readonly className?: string;
}

const CIRCUMFERENCE = 2 * Math.PI * 28;

const DEFAULT_ITEMS: readonly KilnMetricItem[] = [
  { label: '巅峰窑温', tag: '松木赤焰', target: 1260, decimals: 0, suffix: '°C', ratio: 0.88, stroke: '#b85d3b', textTone: '#964628' },
  { label: '持续投柴', tag: '三昼夜守窑', target: 72, decimals: 0, suffix: 'h', ratio: 0.76, stroke: '#526348', textTone: '#526348' },
  { label: '自然落灰率', tag: '无人工施釉', target: 18.4, decimals: 1, suffix: '%', ratio: 0.64, stroke: '#964628', textTone: '#964628' },
];

const STYLES = `
.k23-hearth-root,
.k23-hearth-root *,
.k23-hearth-root *::before,
.k23-hearth-root *::after {
  box-sizing: border-box;
}
.k23-hearth-root {
  color-scheme: light;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 20px 14px 22px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k23-hearth-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 13px;
}
.k23-hearth-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-hearth-sub {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k23-muted, #5e4e44);
  margin-top: 2px;
}
.k23-hearth-replay {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k23-accent-deep, #964628);
  background-color: var(--k23-surface, #faf5ee);
  color: var(--k23-accent-deep, #964628);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: 10px 8px 12px 9px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}
.k23-hearth-replay:hover {
  background-color: var(--k23-accent-deep, #964628);
  color: #ffffff;
}
.k23-hearth-replay:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-hearth-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.k23-hearth-tile {
  padding: 12px 10px 11px;
  border-radius: 15px 11px 17px 12px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-width: 0;
}
.k23-hearth-ring {
  width: 68px;
  height: 68px;
  margin-bottom: 6px;
  display: block;
}
.k23-hearth-val {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 17px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
.k23-hearth-name {
  margin-top: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--k23-muted, #5e4e44);
}
.k23-hearth-tag {
  margin-top: 5px;
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  color: var(--k23-accent-alt, #526348);
}
@media (max-width: 420px) {
  .k23-hearth-root {
    padding: 12px 10px;
  }
  .k23-hearth-grid {
    gap: 6px;
  }
  .k23-hearth-tile {
    padding: 9px 6px;
  }
  .k23-hearth-ring {
    width: 54px;
    height: 54px;
  }
  .k23-hearth-val {
    font-size: 14px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-hearth-root,
  .k23-hearth-root *,
  .k23-hearth-root *::before,
  .k23-hearth-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function formatMetric(value: number, decimals: number, suffix: string): string {
  const safeVal = Number.isFinite(value) ? value : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.floor(decimals))) : 0;
  if (safeDec > 0) return `${safeVal.toFixed(safeDec)}${suffix}`;
  return `${Math.round(safeVal).toLocaleString('zh-CN')}${suffix}`;
}

export function MetricCounter({
  title = '秋窑第 09 炉 · 烧成度指标盘',
  subtitle = 'SUYAO WOOD-KILN TELEMETRY',
  items = DEFAULT_ITEMS,
  durationMs = 950,
  className = '',
}: MetricCounterProps = {}) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 950;
  const durationRef = useRef<number>(safeDuration);
  durationRef.current = safeDuration;

  const rafRef = useRef<number | null>(null);
  const [progress, setProgress] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 1;
    }
    return 0;
  });

  const runAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    const totalMs = durationRef.current;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const raw = Math.min(1, elapsed / totalMs);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);
      if (raw < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    runAnimation();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [runAnimation]);

  return (
    <div className={`k23-kiln-root k23-hearth-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k23-hearth-head">
        <div>
          <div className="k23-hearth-title">{title}</div>
          <div className="k23-hearth-sub">{subtitle}</div>
        </div>
        <button type="button" className="k23-hearth-replay" onClick={runAnimation}>
          重新点窑
        </button>
      </div>

      <div className="k23-hearth-grid">
        {safeItems.map((item) => {
          const safeRatio = Number.isFinite(item.ratio) ? Math.max(0, Math.min(1, item.ratio)) : 0.7;
          const offset = CIRCUMFERENCE * (1 - safeRatio * progress);
          const pctLabel = `${Math.round(safeRatio * 100)}%`;
          return (
            <div key={item.label} className="k23-hearth-tile">
              <svg className="k23-hearth-ring" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                <circle cx="36" cy="36" r="28" stroke="#e6dcd0" strokeWidth="5.5" />
                <circle
                  cx="36"
                  cy="36"
                  r="28"
                  stroke={item.stroke}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE.toFixed(2)}
                  strokeDashoffset={offset.toFixed(2)}
                  transform="rotate(-90 36 36)"
                />
                <text
                  x="36"
                  y="40"
                  textAnchor="middle"
                  fill={item.textTone}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {pctLabel}
                </text>
              </svg>
              <div className="k23-hearth-val">
                {formatMetric(item.target * progress, item.decimals, item.suffix)}
              </div>
              <div className="k23-hearth-name">{item.label}</div>
              <div className="k23-hearth-tag">{item.tag}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
