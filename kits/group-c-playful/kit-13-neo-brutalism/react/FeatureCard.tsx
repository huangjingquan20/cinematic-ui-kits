import React, { useRef, useState } from 'react';

export interface FeatureChipItem {
  id: string;
  tag: string;
  color: string;
  tilt?: string;
  detail: string;
}

export interface FeatureCardProps {
  badgeText?: string;
  title?: string;
  subtitle?: string;
  features?: FeatureChipItem[];
  className?: string;
}

const DEFAULT_FEATURES: FeatureChipItem[] = [
  {
    id: 'ink',
    tag: '#荧光油墨',
    color: '#ffde00',
    tilt: '-3deg',
    detail: '大豆荧光专色油墨 · 阳光下高饱和波普反光，套印微错位肌理独一无二',
  },
  {
    id: 'paper',
    tag: '#350g特种纸',
    color: '#ff2e93',
    tilt: '2.5deg',
    detail: '350g 环保棉浆特种纸 · 粗粝纤维手感，挺括不卷边且吸墨立体',
  },
  {
    id: 'stamp',
    tag: '#防伪钢印',
    color: '#00e599',
    tilt: '-1.5deg',
    detail: '限量 001–199 防伪钢印 · 每套附手写签章收藏卡，绝不再版',
  },
];

const STYLES = `
.k13-fc-root,
.k13-fc-root *,
.k13-fc-root *::before,
.k13-fc-root *::after {
  box-sizing: border-box;
}
.k13-fc-stage {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 18px 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
}
[data-canvas-theme="dark"] .k13-fc-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-fc-card {
  position: relative;
  background: var(--k13-surface, #ffffff);
  border: 3px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-sx, 6px) var(--k13-sy, 6px) 0 var(--k13-border, #111111);
  transform: perspective(700px) rotateX(var(--k13-rx, 0deg)) rotateY(var(--k13-ry, 0deg));
  transition: transform 150ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow 150ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
  will-change: transform;
}
.k13-fc-header {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background: var(--k13-fc-band, #ffde00);
  border-bottom: 2.5px solid var(--k13-border, #111111);
  border-radius: 3px 3px 0 0;
  transition: background-color 180ms ease;
}
.k13-fc-band-sheen {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -35%;
  width: 48%;
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(17, 17, 17, 0.14),
    rgba(17, 17, 17, 0.14) 3px,
    transparent 3px,
    transparent 7px
  );
  transform: translateX(var(--k13-band-x, 0%));
  transition: transform 160ms ease-out;
  pointer-events: none;
}
.k13-fc-issue {
  position: relative;
  z-index: 1;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.06em;
  color: var(--k13-text, #111111);
}
.k13-fc-sticker {
  position: absolute;
  top: -12px;
  right: 12px;
  z-index: 4;
  padding: 4px 10px;
  background: var(--k13-accent-alt, #ff2e93);
  color: var(--k13-text, #111111);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-size: 11.5px;
  font-weight: 900;
  transform: rotate(var(--k13-tilt, -3deg));
  transition: transform 200ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
.k13-fc-body { padding: 14px; display: flex; flex-direction: column; gap: 11px; }
.k13-fc-hero { display: flex; align-items: flex-start; gap: 12px; }
.k13-fc-stamp {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-bg, #fffbeb);
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
}
.k13-fc-title { margin: 0 0 4px; font-size: 16px; font-weight: 900; line-height: 1.25; }
.k13-fc-desc { margin: 0; font-size: 12.5px; color: var(--k13-muted, #4b5563); font-weight: 600; }
.k13-fc-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.k13-fc-chip {
  padding: 5px 10px;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)),
    box-shadow 90ms ease, background-color 140ms ease;
}
.k13-fc-chip:hover { transform: translate(-1px, -1px); box-shadow: 3px 3px 0 var(--k13-border, #111111); }
.k13-fc-chip:active { transform: translate(2px, 2px); box-shadow: 0 0 0 var(--k13-border, #111111); }
.k13-fc-chip[aria-pressed="true"] {
  background: var(--k13-chip-bg, #ffde00);
  transform: translate(-1px, -1px);
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
}
.k13-fc-callout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  background: var(--k13-bg, #fffbeb);
  border: 2px solid var(--k13-border, #111111);
  border-left: 7px solid var(--k13-fc-band, #ffde00);
  border-radius: 4px;
  font-size: 12.5px;
  font-weight: 800;
  transition: border-left-color 180ms ease;
}
.k13-fc-callout-dot {
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  background: var(--k13-fc-band, #ffde00);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 2px;
}
.k13-fc-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-fc-root *,
  .k13-fc-root *::before,
  .k13-fc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k13-fc-card { transform: none !important; }
}
`;

export function FeatureCard({
  badgeText = '限量 199',
  title = '4色荧光孔版丝网 · 手工编号画册',
  subtitle = '采用日本大豆荧光专色油墨与 350g 重磅美术棉纸逐色滚印，每册附独立钢印货号。',
  features = DEFAULT_FEATURES,
  className = '',
}: FeatureCardProps) {
  const safeFeatures = features.length > 0 ? features : DEFAULT_FEATURES;
  const [activeId, setActiveId] = useState<string>(safeFeatures[0].id);
  const cardRef = useRef<HTMLElement | null>(null);

  const active = safeFeatures.find((f) => f.id === activeId) ?? safeFeatures[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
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
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--k13-rx', `${(-ny * 7).toFixed(2)}deg`);
    card.style.setProperty('--k13-ry', `${(nx * 7).toFixed(2)}deg`);
    card.style.setProperty('--k13-sx', `${(6.5 - nx * 5).toFixed(1)}px`);
    card.style.setProperty('--k13-sy', `${(6.5 - ny * 5).toFixed(1)}px`);
    card.style.setProperty('--k13-band-x', `${(nx * 140 + 60).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--k13-rx', '0deg');
    card.style.setProperty('--k13-ry', '0deg');
    card.style.setProperty('--k13-sx', '6px');
    card.style.setProperty('--k13-sy', '6px');
    card.style.setProperty('--k13-band-x', '0%');
  };

  return (
    <div className={`k13-root k13-fc-root k13-stage k13-fc-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <article
        ref={cardRef}
        className="k13-fc-card"
        style={
          {
            ['--k13-fc-band' as string]: active.color,
            ['--k13-tilt' as string]: active.tilt ?? '-3deg',
          } as React.CSSProperties
        }
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className="k13-fc-sticker">{badgeText}</span>

        <header className="k13-fc-header">
          <span className="k13-fc-band-sheen" aria-hidden="true" />
          <span className="k13-fc-issue">ISSUE #09 // RISOGRAPH EDITION</span>
        </header>

        <div className="k13-fc-body">
          <div className="k13-fc-hero">
            <div className="k13-fc-stamp" aria-hidden="true">
              <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
                <rect x="4" y="4" width="34" height="34" rx="4" fill="#ffde00" stroke="#111111" strokeWidth="2.5" />
                <circle cx="17" cy="18" r="7" fill="#ff2e93" stroke="#111111" strokeWidth="2" />
                <circle cx="25" cy="24" r="7" fill="#00e599" fillOpacity="0.88" stroke="#111111" strokeWidth="2" />
                <path d="M9 9H13M9 9V13M33 33H29M33 33V29" stroke="#111111" strokeWidth="2" strokeLinecap="square" />
              </svg>
            </div>
            <div>
              <h3 className="k13-fc-title">{title}</h3>
              <p className="k13-fc-desc">{subtitle}</p>
            </div>
          </div>

          <div className="k13-fc-chips" role="group" aria-label="切换工艺特性标签">
            {safeFeatures.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="k13-fc-chip"
                  style={{ ['--k13-chip-bg' as string]: item.color } as React.CSSProperties}
                  aria-pressed={isSelected}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.tag}
                </button>
              );
            })}
          </div>

          <div className="k13-fc-callout" role="status" aria-live="polite">
            <span className="k13-fc-callout-dot" aria-hidden="true" />
            <span>{active.detail}</span>
          </div>
        </div>
      </article>
    </div>
  );
}

export default FeatureCard;
