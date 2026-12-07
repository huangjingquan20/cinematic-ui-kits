import { useCallback, useEffect, useRef, useState } from 'react';

export interface AcousticMetricItem {
  id: string;
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  segments: number;
}

export interface MetricCounterProps {
  items?: readonly AcousticMetricItem[];
  durationMs?: number;
  className?: string;
}

const DEFAULT_ITEMS: readonly AcousticMetricItem[] = [
  { id: 'snr', label: '动态信噪比 · A 计权实测', target: 114.5, decimals: 1, suffix: ' dB', segments: 11 },
  { id: 'thd', label: '总谐波失真 · THD+N @ 1kHz', target: 0.018, decimals: 3, suffix: ' %', segments: 9 },
  { id: 'burn', label: '出厂胆管恒温老化煲机', target: 380, decimals: 0, suffix: ' 小时', segments: 12 },
];

const SEGMENT_INDICES: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const STYLES = `
.k22-met-root,
.k22-met-root *,
.k22-met-root *::before,
.k22-met-root *::after {
  box-sizing: border-box;
}
.k22-met-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px 15px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2e2018 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52), inset 0 1px 0 rgba(239, 208, 141, 0.16);
  overflow: hidden;
  overflow: clip;
}
.k22-met-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
}
.k22-met-title {
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k22-met-replay {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.44));
  border-radius: 6px;
  background: linear-gradient(180deg, #3b2a1f, #221711);
  color: var(--k22-accent-bright, #efd08d);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  padding: 4px 9px;
  cursor: pointer;
  flex-shrink: 0;
}
.k22-met-replay:hover { border-color: var(--k22-amber, #f59e0b); filter: brightness(1.08); }
.k22-met-replay:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-met-stack { display: flex; flex-direction: column; gap: 9px; }
.k22-met-row { padding: 9px 11px; border-radius: 8px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); }
.k22-met-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
.k22-met-label { font-size: 12px; color: var(--k22-text-muted, #c2ab8f); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-met-val { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 16px; font-weight: 800; color: var(--k22-accent-bright, #efd08d); font-variant-numeric: tabular-nums; white-space: nowrap; flex-shrink: 0; }
.k22-met-bars { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 4px; }
.k22-met-seg { height: 8px; border-radius: 2px; background: rgba(212, 168, 83, 0.12); border: 1px solid rgba(212, 168, 83, 0.14); transition: background-color 120ms ease, box-shadow 120ms ease; }
.k22-met-seg.k22-met-on-green { background: var(--k22-olive, #84cc16); border-color: #a3e635; box-shadow: 0 0 6px rgba(132, 204, 22, 0.45); }
.k22-met-seg.k22-met-on-brass { background: var(--k22-accent, #d4a853); border-color: #f0d494; box-shadow: 0 0 6px rgba(212, 168, 83, 0.5); }
.k22-met-seg.k22-met-on-peak { background: var(--k22-amber, #f59e0b); border-color: #fbbf24; box-shadow: 0 0 7px rgba(245, 158, 11, 0.65); }
@media (prefers-reduced-motion: reduce) {
  .k22-met-root *,
  .k22-met-root *::before,
  .k22-met-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function formatVal(value: number, decimals: number, suffix: string): string {
  if (decimals > 0) return `${value.toFixed(decimals)}${suffix}`;
  return `${Math.round(value).toLocaleString('en-US')}${suffix}`;
}

export function MetricCounter({
  items = DEFAULT_ITEMS,
  durationMs = 980,
  className = '',
}: MetricCounterProps = {}) {
  const [progress, setProgress] = useState<number>(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);
  const startedRef = useRef<boolean>(false);
  const durationRef = useRef<number>(durationMs);
  durationRef.current = durationMs;

  const runAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }
    const safeDuration = Number.isFinite(durationRef.current) ? Math.max(1, durationRef.current) : 980;
    const start = performance.now();
    setProgress(0);
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const raw = Math.min(1, elapsed / safeDuration);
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
    const node = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !startedRef.current) {
              startedRef.current = true;
              runAnimation();
              io?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.15 }
      );
      io.observe(node);
    }

    fallbackRef.current = window.setTimeout(() => {
      if (!startedRef.current) {
        startedRef.current = true;
        runAnimation();
      }
    }, 200);

    return () => {
      if (io) io.disconnect();
      if (fallbackRef.current !== null) {
        window.clearTimeout(fallbackRef.current);
        fallbackRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        startedRef.current = false;
      }
    };
  }, [runAnimation]);

  const handleReplay = () => {
    startedRef.current = true;
    runAnimation();
  };

  return (
    <div ref={rootRef} className={`k22-met-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-met-head">
        <span className="k22-met-title">声学实验室 · 实时电平指标</span>
        <button type="button" className="k22-met-replay" onClick={handleReplay}>
          重新煲机测试
        </button>
      </div>

      <div className="k22-met-stack">
        {items.map((item) => {
          const lit = Math.round(Math.max(0, Math.min(12, item.segments)) * progress);
          return (
            <div key={item.id} className="k22-met-row">
              <div className="k22-met-top">
                <span className="k22-met-label">{item.label}</span>
                <span className="k22-met-val">{formatVal(item.target * progress, item.decimals, item.suffix)}</span>
              </div>
              <div className="k22-met-bars" aria-hidden="true">
                {SEGMENT_INDICES.map((segIdx) => {
                  const toneClass =
                    segIdx < lit
                      ? segIdx < 6
                        ? ' k22-met-on-green'
                        : segIdx < 10
                          ? ' k22-met-on-brass'
                          : ' k22-met-on-peak'
                      : '';
                  return <span key={segIdx} className={`k22-met-seg${toneClass}`} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MetricCounter;
