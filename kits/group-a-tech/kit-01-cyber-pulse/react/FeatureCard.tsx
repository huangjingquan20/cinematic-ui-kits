import { useState, type CSSProperties, type PointerEvent } from 'react';

export interface FeatureCardProps {
  kicker?: string;
  title?: string;
  defaultTurbo?: boolean;
  className?: string;
}

const STYLES = `
.k01-root[data-k01-r-card],
.k01-root[data-k01-r-card] *,
.k01-root[data-k01-r-card] *::before,
.k01-root[data-k01-r-card] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-card] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-success: #34d399;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 20px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-card-stage {
  width: 100%;
  max-width: 440px;
  perspective: 920px;
  --k01-spot-a: rgba(34, 211, 238, 0.9);
  --k01-spot-b: rgba(168, 85, 247, 0.48);
}
.k01-card-stage[data-k01-mode="eco"] {
  --k01-spot-a: rgba(52, 211, 153, 0.85);
  --k01-spot-b: rgba(168, 85, 247, 0.42);
}
.k01-card-border {
  position: relative;
  padding: 1.5px;
  border-radius: 20px;
  background: radial-gradient(260px circle at var(--k01-mx, 50%) var(--k01-my, 18%), var(--k01-spot-a), var(--k01-spot-b) 45%, rgba(30, 41, 59, 0.6) 78%);
  box-shadow: 0 22px 46px rgba(2, 6, 23, 0.68), 0 0 28px rgba(34, 211, 238, 0.14);
  transform-style: preserve-3d;
  transition: transform 0.24s var(--k01-ease-out);
  will-change: transform;
}
.k01-card-inner {
  position: relative;
  border-radius: 18.5px;
  padding: 18px 18px 16px;
  background:
    radial-gradient(240px circle at var(--k01-mx, 50%) var(--k01-my, 18%), rgba(34, 211, 238, 0.16), transparent 64%),
    linear-gradient(rgba(34, 211, 238, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  background-size: auto, 24px 24px, 24px 24px, auto;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k01-card-stage[data-k01-mode="eco"] .k01-card-inner {
  background:
    radial-gradient(240px circle at var(--k01-mx, 50%) var(--k01-my, 18%), rgba(52, 211, 153, 0.15), transparent 64%),
    linear-gradient(rgba(52, 211, 153, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(52, 211, 153, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  background-size: auto, 24px 24px, 24px 24px, auto;
}
.k01-card-corner {
  position: absolute;
  width: 10px;
  height: 10px;
  border-color: rgba(34, 211, 238, 0.55);
  border-style: solid;
  pointer-events: none;
}
.k01-card-corner--tl { top: 8px; left: 8px; border-width: 1.5px 0 0 1.5px; border-radius: 3px 0 0 0; }
.k01-card-corner--tr { top: 8px; right: 8px; border-width: 1.5px 1.5px 0 0; border-radius: 0 3px 0 0; }
.k01-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.k01-card-badge { display: inline-flex; align-items: center; gap: 8px; }
.k01-card-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.22), rgba(168, 85, 247, 0.24));
  border: 1px solid rgba(34, 211, 238, 0.42);
  color: var(--k01-accent);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.24);
}
.k01-card-stage[data-k01-mode="eco"] .k01-card-icon {
  color: var(--k01-success);
  border-color: rgba(52, 211, 153, 0.5);
}
.k01-card-kicker {
  font-family: var(--k01-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--k01-muted);
  display: block;
}
.k01-card-title { margin: 2px 0 0; font-size: 16px; font-weight: 700; color: #ffffff; }
.k01-card-mode-btn {
  appearance: none;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.5);
  background: rgba(34, 211, 238, 0.14);
  color: #cffafe;
  font-family: var(--k01-font-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.k01-card-mode-btn[aria-pressed="false"] {
  border-color: rgba(52, 211, 153, 0.55);
  background: rgba(52, 211, 153, 0.14);
  color: #d1fae5;
}
.k01-card-desc { margin: 0; font-size: 13px; line-height: 1.55; color: var(--k01-muted); }
.k01-card-specs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.k01-card-chip {
  padding: 9px 10px;
  border-radius: 12px;
  background: rgba(7, 11, 20, 0.78);
  border: 1px solid rgba(30, 41, 59, 0.95);
}
.k01-card-inner[data-k01-highlight="1"] .k01-card-chip {
  border-color: rgba(34, 211, 238, 0.5);
  background: rgba(15, 32, 56, 0.85);
}
.k01-card-chip-val {
  display: block;
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}
.k01-card-chip-label { display: block; font-size: 11px; color: var(--k01-muted); margin-top: 2px; }
.k01-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 4px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}
.k01-card-coord { font-family: var(--k01-font-mono); font-size: 11px; color: var(--k01-muted); }
.k01-card-action {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k01-accent);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease;
}
.k01-card-action:hover { background: rgba(34, 211, 238, 0.12); color: #ffffff; }
.k01-card-pulse-beam {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #22d3ee, #a855f7, transparent);
  animation: k01-card-sweep 3.2s var(--k01-ease-out) infinite;
  pointer-events: none;
}
.k01-card-stage[data-k01-mode="eco"] .k01-card-pulse-beam {
  background: linear-gradient(90deg, transparent, #34d399, #a855f7, transparent);
}
.k01-root[data-k01-r-card] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-card-sweep {
  0% { transform: translateX(-75%); opacity: 0.2; }
  50% { opacity: 1; }
  100% { transform: translateX(75%); opacity: 0.2; }
}
@media (prefers-reduced-motion: reduce) {
  .k01-card-border { transition: none; transform: none !important; }
  .k01-card-pulse-beam { animation: none; transform: none; opacity: 0.55; }
}
`;

export function FeatureCard({
  kicker = 'QUANTUM CORE · NPU-9',
  title = 'AETHER-X1 神经光追核心',
  defaultTurbo = true,
  className = '',
}: FeatureCardProps) {
  const [isTurbo, setIsTurbo] = useState(defaultTurbo);
  const [highlighted, setHighlighted] = useState(false);
  const [spot, setSpot] = useState({ mx: 50, my: 18, rx: 0, ry: 0 });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSpot({
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      rx: reduced ? 0 : (0.5 - py) * 11,
      ry: reduced ? 0 : (px - 0.5) * 11,
    });
  };

  const stageStyle = {
    '--k01-mx': `${spot.mx}%`,
    '--k01-my': `${spot.my}%`,
  } as CSSProperties;

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-card="">
      <style>{STYLES}</style>
      <div
        className="k01-card-stage"
        data-k01-mode={isTurbo ? 'turbo' : 'eco'}
        style={stageStyle}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setSpot({ mx: 50, my: 18, rx: 0, ry: 0 })}
      >
        <div
          className="k01-card-border"
          style={{ transform: `rotateX(${spot.rx.toFixed(2)}deg) rotateY(${spot.ry.toFixed(2)}deg)` }}
        >
          <article className="k01-card-inner" data-k01-highlight={highlighted ? '1' : '0'}>
            <span className="k01-card-corner k01-card-corner--tl" aria-hidden="true" />
            <span className="k01-card-corner k01-card-corner--tr" aria-hidden="true" />
            <div className="k01-card-top">
              <div className="k01-card-badge">
                <span className="k01-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2.5L20 7.2V16.8L12 21.5L4 16.8V7.2L12 2.5Z" stroke="currentColor" strokeWidth="1.6" />
                    <path
                      d="M12 7L16 9.4V14.6L12 17L8 14.6V9.4L12 7Z"
                      fill="currentColor"
                      fillOpacity="0.28"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
                  </svg>
                </span>
                <div>
                  <span className="k01-card-kicker">{kicker}</span>
                  <h3 className="k01-card-title">{title}</h3>
                </div>
              </div>

              <button
                type="button"
                className="k01-card-mode-btn"
                aria-pressed={isTurbo}
                onClick={() => setIsTurbo((v) => !v)}
              >
                {isTurbo ? '超频脉冲 TURBO' : '静音能效 ECO'}
              </button>
            </div>

            <p className="k01-card-desc">
              {isTurbo
                ? '集成 128 核异构张量矩阵与实时光子加速引擎，以微秒级调度在本地驱动 70B 级多模态推理。'
                : '动态降频至超静音 18W 液冷巡航曲线，保持零风扇听感与全天候稳定低延迟桌面算力输出。'}
            </p>

            <div className="k01-card-specs">
              <div className="k01-card-chip">
                <span className="k01-card-chip-val">{isTurbo ? '240 TOPS' : '128 TOPS'}</span>
                <span className="k01-card-chip-label">峰值算力</span>
              </div>
              <div className="k01-card-chip">
                <span className="k01-card-chip-val">{isTurbo ? '0.42ms' : '0.85ms'}</span>
                <span className="k01-card-chip-label">首帧延迟</span>
              </div>
              <div className="k01-card-chip">
                <span className="k01-card-chip-val">{isTurbo ? '45W' : '18W'}</span>
                <span className="k01-card-chip-label">动态功耗</span>
              </div>
            </div>

            <div className="k01-card-foot">
              <span className="k01-card-coord">
                SPOT {spot.mx}% · {spot.my}%
              </span>
              <button
                type="button"
                className="k01-card-action"
                aria-pressed={highlighted}
                onClick={() => setHighlighted((v) => !v)}
              >
                <span>{highlighted ? '已高亮核心路径 ✓' : '高亮核心路径'}</span>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <span className="k01-card-pulse-beam" aria-hidden="true" />
          </article>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
