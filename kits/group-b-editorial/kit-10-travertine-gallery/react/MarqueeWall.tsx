import { useState } from 'react';

export interface ExhibitionPlaque {
  id: string;
  year: string;
  title: string;
}

export interface MarqueeWallProps {
  kicker?: string;
  exhibitions?: ExhibitionPlaque[];
  quarries?: string[];
  className?: string;
}

const DEFAULT_EXHIBITIONS: ExhibitionPlaque[] = [
  { id: 'e1', year: '2026', title: '静默穹顶 · 洞石单体展' },
  { id: 'e2', year: '2025', title: '地中海光影与无柱空间' },
  { id: 'e3', year: '2024', title: '器物的重力 · 素石与古铜' },
];

const DEFAULT_QUARRIES: string[] = [
  'TIVOLI · ROMA',
  'VERONA LIMESTONE',
  'CARRARA STUDIO',
  'KYOTO GARDEN ARCHIVE',
  'BASEL KUNSTHALLE',
];

const STYLES = `
.k10-mrq-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 15px 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  overflow: hidden;
  overflow: clip;
}
.k10-mrq-root,
.k10-mrq-root *,
.k10-mrq-root *::before,
.k10-mrq-root *::after {
  box-sizing: border-box;
}
.k10-mrq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.k10-mrq-kicker {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k10-accent, #7c634b);
}
.k10-mrq-toggle {
  appearance: none;
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: 999px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 11px;
  padding: 3px 10px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-mrq-toggle[aria-pressed='true'] {
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
  background-color: var(--k10-accent-soft, rgba(124, 99, 75, 0.11));
}
.k10-mrq-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k10-mrq-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k10-mrq-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: k10-mrq-glide-l 30s linear infinite;
}
.k10-mrq-track--rev {
  animation: k10-mrq-glide-r 34s linear infinite;
}
.k10-mrq-rows:hover .k10-mrq-track,
.k10-mrq-rows:focus-within .k10-mrq-track,
.k10-mrq-root[data-paused='true'] .k10-mrq-track {
  animation-play-state: paused;
}
.k10-mrq-set {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding-right: 10px;
  flex-shrink: 0;
}
.k10-mrq-plaque {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 7px;
  background-color: var(--k10-plinth, #f8f5ef);
  background-image: repeating-linear-gradient(
    180deg,
    rgba(124, 99, 75, 0.04) 0px,
    rgba(124, 99, 75, 0.04) 1px,
    transparent 1px,
    transparent 5px
  );
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: 0 2px 6px rgba(38, 35, 32, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}
.k10-mrq-year {
  font-family: var(--k10-font-mono, monospace);
  font-size: 9.5px;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
}
.k10-mrq-exhibit {
  font-size: 12px;
  font-weight: 500;
  color: var(--k10-text, #262320);
}
.k10-mrq-quarry {
  padding: 6px 11px;
  border-radius: 999px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  font-family: var(--k10-font-mono, monospace);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--k10-muted, #5c554c);
  white-space: nowrap;
}
@keyframes k10-mrq-glide-l {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes k10-mrq-glide-r {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.k10-mrq-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k10-mrq-root,
  .k10-mrq-root *,
  .k10-mrq-root *::before,
  .k10-mrq-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k10-mrq-viewport {
    overflow-x: auto;
    -webkit-mask-image: none;
    mask-image: none;
  }
  .k10-mrq-track {
    animation: none !important;
    transform: none !important;
    width: auto;
  }
  .k10-mrq-clone {
    display: none;
  }
}
`;

export function MarqueeWall({
  kicker = 'CURATORIAL CHRONICLE · 展陈与矿脉档案',
  exhibitions = DEFAULT_EXHIBITIONS,
  quarries = DEFAULT_QUARRIES,
  className,
}: MarqueeWallProps) {
  const safeExhibitions = exhibitions.length > 0 ? exhibitions : DEFAULT_EXHIBITIONS;
  const safeQuarries = quarries.length > 0 ? quarries : DEFAULT_QUARRIES;
  const [paused, setPaused] = useState(false);

  return (
    <div
      className={className ? `k10-mrq-root ${className}` : 'k10-mrq-root'}
      data-paused={paused ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k10-mrq-head">
        <span className="k10-mrq-kicker">{kicker}</span>
        <button
          type="button"
          className="k10-mrq-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? '恢复陈列' : '暂停陈列'}
        </button>
      </div>

      <div className="k10-mrq-rows">
        <div className="k10-mrq-viewport" aria-label="历届特展铭牌">
          <div className="k10-mrq-track">
            <div className="k10-mrq-set">
              {safeExhibitions.map((ex) => (
                <div key={ex.id} className="k10-mrq-plaque">
                  <span className="k10-mrq-year">{ex.year}</span>
                  <span className="k10-mrq-exhibit">{ex.title}</span>
                </div>
              ))}
            </div>
            <div className="k10-mrq-set k10-mrq-clone" aria-hidden="true">
              {safeExhibitions.map((ex) => (
                <div key={`${ex.id}-clone`} className="k10-mrq-plaque">
                  <span className="k10-mrq-year">{ex.year}</span>
                  <span className="k10-mrq-exhibit">{ex.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="k10-mrq-viewport" aria-label="石材矿脉与合作机构">
          <div className="k10-mrq-track k10-mrq-track--rev">
            <div className="k10-mrq-set">
              {safeQuarries.map((q, idx) => (
                <span key={`${q}-${idx}`} className="k10-mrq-quarry">
                  {q}
                </span>
              ))}
            </div>
            <div className="k10-mrq-set k10-mrq-clone" aria-hidden="true">
              {safeQuarries.map((q, idx) => (
                <span key={`${q}-${idx}-clone`} className="k10-mrq-quarry">
                  {q}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
