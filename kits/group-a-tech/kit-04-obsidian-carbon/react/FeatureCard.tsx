import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export type CarbonLayupKey = 'twill' | 'forged' | 'kevlar';

export interface FeatureCardProps {
  stamp?: string;
  heading?: string;
  defaultLayup?: CarbonLayupKey;
  onLayupChange?: (layup: CarbonLayupKey) => void;
  className?: string;
}

interface LayupSpec {
  label: string;
  mass: string;
  massScale: number;
  stiff: string;
  stiffScale: number;
  desc: string;
}

const LAYUP_MAP: Record<CarbonLayupKey, LayupSpec> = {
  twill: {
    label: '3K 斜纹',
    mass: '1,180 g',
    massScale: 0.84,
    stiff: '48.6 kN·m',
    stiffScale: 0.86,
    desc: '3K 预浸斜纹热压罐一体成型，各向异性刚度精准匹配赛道高频冲击。',
  },
  forged: {
    label: '锻造碳',
    mass: '1,120 g',
    massScale: 0.94,
    stiff: '52.4 kN·m',
    stiffScale: 0.96,
    desc: '短切模压锻造碳纤结构，复杂曲面无接缝应力集中，极限轻量化首选。',
  },
  kevlar: {
    label: '凯夫拉混编',
    mass: '1,240 g',
    massScale: 0.74,
    stiff: '45.2 kN·m',
    stiffScale: 0.78,
    desc: '芳纶凯夫拉与碳丝双向混编，抗碎石击穿与边缘撕裂韧性提升 62%。',
  },
};

const LAYUP_KEYS: CarbonLayupKey[] = ['twill', 'forged', 'kevlar'];

const STYLES = `
.k04-aer-root,
.k04-aer-root *,
.k04-aer-root *::before,
.k04-aer-root *::after { box-sizing: border-box; }
.k04-aer-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.032) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.44) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.46);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
  transform: perspective(760px) rotateX(var(--k04-rx, 0deg)) rotateY(var(--k04-ry, 0deg));
  transition: transform 0.22s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1)), border-color 0.2s ease;
}
.k04-aer-root[data-layup="forged"] {
  background-image:
    linear-gradient(125deg, rgba(255, 255, 255, 0.05) 0 18%, transparent 18% 45%, rgba(255, 255, 255, 0.03) 45% 64%, transparent 64%),
    linear-gradient(35deg, rgba(0, 0, 0, 0.5) 0 25%, transparent 25% 58%, rgba(255, 255, 255, 0.04) 58% 72%, transparent 72%);
  background-size: 28px 28px, 22px 22px;
}
.k04-aer-root[data-layup="kevlar"] {
  background-image:
    repeating-linear-gradient(45deg, rgba(249, 115, 22, 0.09) 0 2px, transparent 2px 7px),
    repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 7px);
}
.k04-aer-sheen {
  position: absolute;
  inset: 0;
  background: radial-gradient(220px circle at var(--k04-sx, 72%) var(--k04-sy, 24%), rgba(249, 115, 22, 0.16), rgba(255, 255, 255, 0.05) 36%, transparent 70%);
  pointer-events: none;
}
.k04-aer-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.k04-aer-stamp {
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 2px 7px;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
  white-space: nowrap;
}
.k04-aer-code { font-family: var(--k04-mono, ui-monospace, monospace); font-size: 10px; color: var(--k04-muted, #a1a5b0); white-space: nowrap; }
.k04-aer-h { position: relative; z-index: 1; margin: 0 0 4px; font-size: 15px; font-weight: 800; color: var(--k04-text, #f4f4f6); }
.k04-aer-desc { position: relative; z-index: 1; margin: 0 0 10px; font-size: 11px; line-height: 1.48; color: var(--k04-muted, #a1a5b0); }
.k04-aer-layups { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k04-aer-lbtn {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: rgba(10, 10, 12, 0.88);
  color: var(--k04-muted, #a1a5b0);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 4px;
  cursor: pointer;
  white-space: nowrap;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}
.k04-aer-lbtn[aria-pressed="true"] {
  background: var(--k04-accent, #f97316);
  border-color: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-aer-lbtn:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-aer-lbtn[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-aer-bars { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.k04-aer-stat { background: rgba(10, 10, 12, 0.9); border: 1px solid var(--k04-border, #2c2f38); padding: 7px 8px; }
.k04-aer-stat-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  margin-bottom: 5px;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}
.k04-aer-stat-k { font-size: 10px; color: var(--k04-muted, #a1a5b0); }
.k04-aer-stat-v { font-size: 12px; font-weight: 800; color: var(--k04-accent-alt, #fb923c); }
.k04-aer-meter { height: 5px; background: #23252d; overflow: hidden; overflow: clip; }
.k04-aer-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #ea580c, var(--k04-accent, #f97316), var(--k04-accent-alt, #fb923c));
  transform-origin: left center;
  transition: transform 0.24s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1));
}
@media (prefers-reduced-motion: reduce) {
  .k04-aer-root, .k04-aer-root *, .k04-aer-root *::before, .k04-aer-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k04-aer-root { transform: none !important; }
}
`;

export function FeatureCard({
  stamp = 'AUTOCLAVE 180°C',
  heading = '前唇风道碳纤单体组件',
  defaultLayup = 'twill',
  onLayupChange,
  className = '',
}: FeatureCardProps) {
  const [layup, setLayup] = useState<CarbonLayupKey>(() =>
    LAYUP_KEYS.includes(defaultLayup) ? defaultLayup : 'twill'
  );
  const [motion, setMotion] = useState<{ sx: string; sy: string; rx: string; ry: string }>({
    sx: '72%',
    sy: '24%',
    rx: '0deg',
    ry: '0deg',
  });

  const safeLayup: CarbonLayupKey = LAYUP_KEYS.includes(layup) ? layup : 'twill';
  const info = LAYUP_MAP[safeLayup] ?? LAYUP_MAP.twill;

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMotion({
      sx: `${(px * 100).toFixed(1)}%`,
      sy: `${(py * 100).toFixed(1)}%`,
      rx: reduced ? '0deg' : `${((0.5 - py) * 7).toFixed(2)}deg`,
      ry: reduced ? '0deg' : `${((px - 0.5) * 7).toFixed(2)}deg`,
    });
  };

  const rootStyle = {
    '--k04-sx': motion.sx,
    '--k04-sy': motion.sy,
    '--k04-rx': motion.rx,
    '--k04-ry': motion.ry,
  } as CSSProperties;

  return (
    <>
      <style>{STYLES}</style>
      <article
        className={`k04-aer-root ${className}`.trim()}
        data-layup={safeLayup}
        style={rootStyle}
        aria-label="锻造碳纤气动特性卡"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setMotion((prev) => ({ ...prev, rx: '0deg', ry: '0deg' }))}
      >
        <div className="k04-aer-sheen" aria-hidden="true" />
        <div className="k04-aer-top">
          <span className="k04-aer-stamp">{stamp}</span>
          <span className="k04-aer-code">APEX-C4 · AERO LIP</span>
        </div>
        <h3 className="k04-aer-h">{heading}</h3>
        <p className="k04-aer-desc">{info.desc}</p>
        <div className="k04-aer-layups" role="group" aria-label="碳纤编织工艺">
          {LAYUP_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="k04-aer-lbtn"
              aria-pressed={safeLayup === key}
              onClick={() => {
                setLayup(key);
                onLayupChange?.(key);
              }}
            >
              {LAYUP_MAP[key].label}
            </button>
          ))}
        </div>
        <div className="k04-aer-bars">
          <div className="k04-aer-stat">
            <div className="k04-aer-stat-row">
              <span className="k04-aer-stat-k">整备质量</span>
              <span className="k04-aer-stat-v">{info.mass}</span>
            </div>
            <div className="k04-aer-meter" aria-hidden="true">
              <div className="k04-aer-fill" style={{ transform: `scaleX(${info.massScale})` }} />
            </div>
          </div>
          <div className="k04-aer-stat">
            <div className="k04-aer-stat-row">
              <span className="k04-aer-stat-k">抗扭刚度</span>
              <span className="k04-aer-stat-v">{info.stiff}</span>
            </div>
            <div className="k04-aer-meter" aria-hidden="true">
              <div className="k04-aer-fill" style={{ transform: `scaleX(${info.stiffScale})` }} />
            </div>
          </div>
        </div>
      </article>
    </>
  );
}

export default FeatureCard;
