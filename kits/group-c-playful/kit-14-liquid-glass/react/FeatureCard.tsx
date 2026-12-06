import React, { useId, useRef, useState } from 'react';

export interface FeatureCardProps {
  className?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  specs?: string[];
  defaultEnhanced?: boolean;
  onModeChange?: (enhanced: boolean) => void;
}

const DEFAULT_SPECS = ['99.4% 通透', '0.8ms 延迟', '48dB 降噪'];

const STYLES = `
.k14-fc-stage,
.k14-fc-stage *,
.k14-fc-stage *::before,
.k14-fc-stage *::after {
  box-sizing: border-box;
}
.k14-fc-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 20px 18px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
}
.k14-fc-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.k14-fc-orb { position: absolute; border-radius: 999px; }
.k14-fc-orb-1 {
  width: 240px; height: 240px; top: -60px; left: -40px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.56) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-fc-orb-2 {
  width: 220px; height: 220px; bottom: -60px; right: -30px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.55) 0%, rgba(249, 168, 212, 0.2) 48%, transparent 72%);
}
.k14-fcard {
  position: relative;
  z-index: 2;
  max-width: 444px;
  margin: 0 auto;
  padding: 18px;
  border-radius: 26px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.78), rgba(244, 249, 255, 0.58)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.84);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 16px 36px -10px rgba(15, 42, 86, 0.15));
  overflow: hidden;
  transform: perspective(900px) rotateX(var(--k14-rx, 0deg)) rotateY(var(--k14-ry, 0deg));
  transition: transform 340ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow 300ms ease, background 300ms ease;
  --k14-mx: 50%;
  --k14-my: 35%;
  --k14-px: 0px;
  --k14-py: 0px;
}
.k14-fcard[data-k14-enhanced="true"] {
  background: linear-gradient(145deg, rgba(244, 247, 255, 0.82) 0%, rgba(232, 242, 255, 0.62) 55%, rgba(248, 238, 255, 0.74) 100%);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98), inset 0 -1px 3px rgba(124, 58, 237, 0.14),
    0 18px 40px -10px rgba(0, 113, 227, 0.24);
}
.k14-fcard-glare {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(180px circle at var(--k14-mx, 50%) var(--k14-my, 35%), rgba(255, 255, 255, 0.56) 0%, rgba(56, 189, 248, 0.14) 38%, transparent 72%);
  opacity: 0.35;
  transition: opacity 280ms ease;
}
.k14-fcard:hover .k14-fcard-glare { opacity: 1; }
.k14-fcard-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.k14-fcard-eyebrow {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.92);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--k14-text-secondary, #515158);
}
.k14-fcard-mode {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(0, 113, 227, 0.24);
  background: rgba(255, 255, 255, 0.76);
  color: var(--k14-accent, #0071e3);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96);
  transition: background-color 240ms ease, color 240ms ease, transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-fcard-mode[aria-pressed="true"] {
  background: linear-gradient(135deg, #0071e3 0%, #6366f1 100%);
  border-color: rgba(255, 255, 255, 0.45);
  color: #ffffff;
}
.k14-fcard-main { position: relative; z-index: 2; display: flex; align-items: center; gap: 15px; margin-bottom: 14px; }
.k14-fcard-medallion {
  flex-shrink: 0;
  width: 78px; height: 78px; border-radius: 22px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.88), rgba(226, 240, 255, 0.56));
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 0.98), 0 10px 22px -6px rgba(0, 113, 227, 0.2);
  display: flex; align-items: center; justify-content: center;
  transform: translate3d(var(--k14-px, 0px), var(--k14-py, 0px), 0);
  transition: transform 320ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-fcard-wave { transition: transform 420ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)); transform-origin: center; }
.k14-fcard[data-k14-enhanced="true"] .k14-fcard-wave { transform: scale(1.12); }
.k14-fcard-title { margin: 0 0 5px; font-size: 16.5px; font-weight: 700; letter-spacing: -0.02em; }
.k14-fcard-desc { margin: 0; font-size: 12.5px; color: var(--k14-text-secondary, #515158); line-height: 1.5; }
.k14-fcard-chips { position: relative; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; }
.k14-fcard-chip {
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 12px -4px rgba(15, 42, 86, 0.1);
  font-size: 11.5px;
  font-weight: 600;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-fcard { background: rgba(255, 255, 255, 0.92); }
}
.k14-fc-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-fc-stage *,
  .k14-fc-stage *::before,
  .k14-fc-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k14-fcard { transform: none !important; }
}
`;

export function FeatureCard({
  className = '',
  eyebrow = 'AURA OPTICAL · 空间振膜',
  title = '双腔液态玻璃声学腔体',
  description = '多层纳米增透蓝宝石玻璃与悬浮振膜协同共振，带来接近无遮挡的自然听感。',
  specs = DEFAULT_SPECS,
  defaultEnhanced = false,
  onModeChange,
}: FeatureCardProps) {
  const [enhanced, setEnhanced] = useState<boolean>(defaultEnhanced);
  const cardRef = useRef<HTMLElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const gradId = `k14-fc-grad-${uid}`;

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    card.style.setProperty('--k14-mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--k14-my', `${y.toFixed(1)}px`);
    card.style.setProperty('--k14-rx', `${(-ny * 8).toFixed(2)}deg`);
    card.style.setProperty('--k14-ry', `${(nx * 8).toFixed(2)}deg`);
    card.style.setProperty('--k14-px', `${(nx * 8).toFixed(1)}px`);
    card.style.setProperty('--k14-py', `${(ny * 8).toFixed(1)}px`);
  };

  const handleLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--k14-rx', '0deg');
    card.style.setProperty('--k14-ry', '0deg');
    card.style.setProperty('--k14-px', '0px');
    card.style.setProperty('--k14-py', '0px');
  };

  const toggleMode = () => {
    const next = !enhanced;
    setEnhanced(next);
    onModeChange?.(next);
  };

  return (
    <div className={`k14-stage k14-fc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k14-fc-mesh" aria-hidden="true">
        <span className="k14-fc-orb k14-fc-orb-1" />
        <span className="k14-fc-orb k14-fc-orb-2" />
      </div>

      <article
        ref={cardRef}
        className="k14-fcard"
        data-k14-enhanced={enhanced ? 'true' : 'false'}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div className="k14-fcard-glare" aria-hidden="true" />
        <div className="k14-fcard-top">
          <span className="k14-fcard-eyebrow">{eyebrow}</span>
          <button
            type="button"
            className="k14-fcard-mode"
            aria-pressed={enhanced}
            onClick={toggleMode}
          >
            {enhanced ? '空间增强' : '通透模式'}
          </button>
        </div>

        <div className="k14-fcard-main">
          <div className="k14-fcard-medallion" aria-hidden="true">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              <defs>
                <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0071e3" stopOpacity="0.72" />
                </radialGradient>
              </defs>
              <circle className="k14-fcard-wave" cx="28" cy="28" r="23" stroke="#60a5fa" strokeWidth="1.4" strokeOpacity="0.45" />
              <circle className="k14-fcard-wave" cx="28" cy="28" r="17" stroke="#0071e3" strokeWidth="1.5" strokeOpacity="0.65" />
              <circle cx="28" cy="28" r="11" fill={`url(#${gradId})`} stroke="#ffffff" strokeWidth="1.4" />
              <circle cx="24.5" cy="24.5" r="3" fill="#ffffff" fillOpacity="0.88" />
            </svg>
          </div>

          <div>
            <h3 className="k14-fcard-title">{title}</h3>
            <p className="k14-fcard-desc">
              {enhanced
                ? '已开启空间增强折射引擎：动态相位补偿拓宽横向声场 38%，细节焦散清澈立体。'
                : description}
            </p>
          </div>
        </div>

        <div className="k14-fcard-chips">
          {specs.map((spec) => (
            <span key={spec} className="k14-fcard-chip">
              {spec}
            </span>
          ))}
        </div>
      </article>
    </div>
  );
}

export default FeatureCard;
