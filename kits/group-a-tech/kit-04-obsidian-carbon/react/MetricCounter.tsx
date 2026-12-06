import { useCallback, useEffect, useRef, useState } from 'react';

export interface CarbonPitMetric {
  label: string;
  target: number;
  decimals: number;
  suffix: string;
}

export interface MetricCounterProps {
  heroMetric?: CarbonPitMetric;
  pairMetrics?: [CarbonPitMetric, CarbonPitMetric];
  targetLitLeds?: number;
  durationMs?: number;
  className?: string;
}

const DEFAULT_HERO: CarbonPitMetric = {
  label: '单体壳抗扭刚度',
  target: 48.6,
  decimals: 1,
  suffix: ' kN·m',
};

const DEFAULT_PAIR: [CarbonPitMetric, CarbonPitMetric] = [
  { label: '热压罐整备质量', target: 1180, decimals: 0, suffix: ' g' },
  { label: '风洞风阻系数', target: 0.24, decimals: 2, suffix: ' Cd' },
];

const LED_ZONES: Array<'base' | 'mid' | 'red'> = [
  'base', 'base', 'base', 'base',
  'mid', 'mid', 'mid', 'mid',
  'red', 'red', 'red', 'red',
];

const STYLES = `
.k04-tch-root,
.k04-tch-root *,
.k04-tch-root *::before,
.k04-tch-root *::after { box-sizing: border-box; }
.k04-tch-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.026) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.44);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-tch-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k04-tch-title {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.07em;
  color: var(--k04-text, #f4f4f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k04-tch-replay {
  appearance: none;
  border: 1px solid var(--k04-accent, #f97316);
  background: rgba(249, 115, 22, 0.14);
  color: var(--k04-accent-alt, #fb923c);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 4px 9px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
  transition: background-color 0.16s ease, color 0.16s ease;
}
.k04-tch-replay:hover { background: var(--k04-accent, #f97316); color: var(--k04-ink-on-accent, #0a0a0c); }
.k04-tch-replay:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-tch-replay:hover:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-tch-hero { background: #0c0d11; border: 1px solid var(--k04-border, #2c2f38); padding: 10px 11px; margin-bottom: 8px; }
.k04-tch-hero-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.k04-tch-hero-lbl { font-size: 11px; color: var(--k04-muted, #a1a5b0); }
.k04-tch-hero-val { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 22px; font-weight: 800; color: var(--k04-text, #f4f4f6); font-variant-numeric: tabular-nums; line-height: 1; }
.k04-tch-leds { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 4px; }
.k04-tch-led { height: 10px; background: #232630; border: 1px solid #303442; transition: background-color 0.12s ease, box-shadow 0.12s ease; }
.k04-tch-led[data-on="1"][data-zone="base"] { background: #94a3b8; border-color: #cbd5e1; }
.k04-tch-led[data-on="1"][data-zone="mid"] { background: var(--k04-ok, #4ade80); border-color: #86efac; box-shadow: 0 0 8px rgba(74, 222, 128, 0.55); }
.k04-tch-led[data-on="1"][data-zone="red"] { background: var(--k04-accent, #f97316); border-color: var(--k04-accent-alt, #fb923c); box-shadow: 0 0 9px rgba(249, 115, 22, 0.72); }
.k04-tch-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.k04-tch-box { background: #0d0e12; border: 1px solid var(--k04-border, #2c2f38); border-left: 3px solid var(--k04-accent, #f97316); padding: 9px 10px; }
.k04-tch-k { font-size: 10px; color: var(--k04-muted, #a1a5b0); margin-bottom: 3px; }
.k04-tch-v { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 17px; font-weight: 800; color: var(--k04-text, #f4f4f6); font-variant-numeric: tabular-nums; }
.k04-tch-foot {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k04-muted, #a1a5b0);
  font-variant-numeric: tabular-nums;
}
.k04-tch-run { color: var(--k04-accent, #f97316); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .k04-tch-root, .k04-tch-root *, .k04-tch-root *::before, .k04-tch-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

function fmtVal(val: number, decimals: number, suffix: string): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const safeDec = Number.isFinite(decimals) ? Math.max(0, Math.min(6, Math.trunc(decimals))) : 0;
  const fixed = safeVal.toFixed(safeDec);
  const parts = fixed.split('.');
  const whole = (parts[0] ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.length > 1 ? `${whole}.${parts[1]}${suffix}` : `${whole}${suffix}`;
}

export function MetricCounter({
  heroMetric = DEFAULT_HERO,
  pairMetrics = DEFAULT_PAIR,
  targetLitLeds = 11,
  durationMs = 880,
  className = '',
}: MetricCounterProps) {
  const [progress, setProgress] = useState<number>(1);
  const [runCount, setRunCount] = useState<number>(1);
  const rafRef = useRef<number>(0);

  const play = useCallback(
    (incrementRun: boolean) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (incrementRun) {
        setRunCount((c) => c + 1);
      }
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !Number.isFinite(durationMs) || durationMs <= 0) {
        setProgress(1);
        return;
      }
      setProgress(0);
      const start = performance.now();
      const step = (now: number) => {
        const p =
          Number.isFinite(durationMs) && durationMs > 0
            ? Math.max(0, Math.min(1, Math.max(0, now - start) / durationMs))
            : 1;
        setProgress(p);
        if (p < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
        }
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [durationMs]
  );

  useEffect(() => {
    play(false);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [play]);

  const eased = 1 - Math.pow(1 - progress, 3);
  const safeTargetLeds = Number.isFinite(targetLitLeds)
    ? Math.max(0, Math.min(12, Math.round(targetLitLeds)))
    : 11;
  const litCount = Math.round(safeTargetLeds * eased);
  const safeHeroTarget = Number.isFinite(heroMetric.target) ? heroMetric.target : 0;

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k04-tch-root ${className}`.trim()} aria-label="分段 LED 转速遥测卡">
        <div className="k04-tch-head">
          <span className="k04-tch-title">PIT-BOARD · 碳纤遥测转速牌</span>
          <button type="button" className="k04-tch-replay" onClick={() => play(true)}>
            重置遥测
          </button>
        </div>

        <div className="k04-tch-hero">
          <div className="k04-tch-hero-top">
            <span className="k04-tch-hero-lbl">{heroMetric.label}</span>
            <span className="k04-tch-hero-val">
              {fmtVal(safeHeroTarget * eased, heroMetric.decimals, heroMetric.suffix)}
            </span>
          </div>
          <div className="k04-tch-leds" aria-hidden="true">
            {LED_ZONES.map((zone, idx) => (
              <span
                key={idx}
                className="k04-tch-led"
                data-zone={zone}
                data-on={idx < litCount ? '1' : '0'}
              />
            ))}
          </div>
        </div>

        <div className="k04-tch-pair">
          {pairMetrics.map((m) => {
            const safeTarget = Number.isFinite(m.target) ? m.target : 0;
            return (
              <div key={m.label} className="k04-tch-box">
                <div className="k04-tch-k">{m.label}</div>
                <div className="k04-tch-v">{fmtVal(safeTarget * eased, m.decimals, m.suffix)}</div>
              </div>
            );
          })}
        </div>

        <div className="k04-tch-foot">
          <span>CAN-BUS 遥测校准</span>
          <span className="k04-tch-run">RUN #{String(runCount).padStart(2, '0')}</span>
        </div>
      </section>
    </>
  );
}

export default MetricCounter;
