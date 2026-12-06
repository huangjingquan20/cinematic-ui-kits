import React, { useId, useRef, useState } from 'react';

export interface CompareSliderProps {
  initialPosition?: number;
  beforeLabel?: string;
  afterLabel?: string;
  onPositionChange?: (position: number) => void;
  className?: string;
}

type K08CssVars = React.CSSProperties & Record<`--k08-${string}`, string | number>;

const STYLES = `
.k08-compare-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-gold-foil: linear-gradient(125deg, #9b7a24 0%, #f5e19a 36%, #d4af37 64%, #8b6919 100%);
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-compare-stage, .k08-compare-stage *, .k08-compare-stage *::before, .k08-compare-stage *::after { box-sizing: border-box; }
.k08-compare-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-compare { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 12px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.54), inset 0 0 0 1px rgba(212, 175, 55, 0.14); }
.k08-compare-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k08-compare-title { font-family: var(--k08-font-serif); font-size: 13px; color: var(--k08-text); letter-spacing: 0.06em; }
.k08-compare-readout { font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 11px; color: var(--k08-gold-soft); letter-spacing: 0.08em; }
.k08-compare-viewport { position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 245px; overflow: hidden; border: 1px solid rgba(212, 175, 55, 0.34); border-radius: 2px; touch-action: none; user-select: none; cursor: ew-resize; background: #100f0d; }
.k08-compare-layer { position: absolute; inset: 0; }
.k08-compare-layer-gilded { clip-path: inset(0 calc(100% - var(--k08-pos, 52%)) 0 0); }
.k08-compare-svg { display: block; width: 100%; height: 100%; }
.k08-compare-pill { position: absolute; top: 10px; padding: 4px 10px; font-family: var(--k08-font-serif); font-size: 10px; letter-spacing: 0.1em; pointer-events: none; }
.k08-compare-pill-raw { right: 10px; background: rgba(20, 19, 18, 0.88); color: var(--k08-muted); border: 1px solid rgba(168, 157, 138, 0.38); border-radius: 2px; }
.k08-compare-pill-gilded { left: 10px; background: var(--k08-gold-foil); color: #0b0a09; font-weight: 700; clip-path: polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px); }
.k08-compare-divider { position: absolute; top: 0; bottom: 0; left: var(--k08-pos, 52%); width: 1.5px; margin-left: -0.75px; background: var(--k08-gold-foil); box-shadow: 0 0 12px rgba(243, 223, 155, 0.6); pointer-events: none; z-index: 4; }
.k08-compare-handle { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 36px; height: 36px; background: var(--k08-gold-foil); color: #0b0a09; display: flex; align-items: center; justify-content: center; pointer-events: auto; cursor: ew-resize; clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55); }
.k08-compare-handle-svg { width: 18px; height: 18px; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .k08-compare-stage, .k08-compare-stage *, .k08-compare-stage *::before, .k08-compare-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function CompareSlider({
  initialPosition = 52,
  beforeLabel = '素坯机雕 · RAW',
  afterLabel = '18K 鎏金 · GILDED',
  onPositionChange,
  className = '',
}: CompareSliderProps): React.ReactElement {
  const uid = useId();
  const [pos, setPos] = useState<number>(Math.max(0, Math.min(100, initialPosition)));
  const draggingRef = useRef<boolean>(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const commitPos = (next: number) => {
    const clamped = Math.max(0, Math.min(100, next));
    setPos(clamped);
    onPositionChange?.(Math.round(clamped));
  };

  const updateFromClientX = (clientX: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    if (!rect.width) return;
    commitPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    updateFromClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in sandboxed runners may reject pointer capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture release errors
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      commitPos(pos - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      commitPos(pos + step);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      commitPos(pos - 10);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      commitPos(pos + 10);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitPos(100);
    }
  };

  const rounded = Math.round(pos);
  const rawPlateId = `${uid}-raw-plate`;
  const gildBgId = `${uid}-gild-bg`;
  const goldBezelId = `${uid}-gold-bezel`;
  const dialEnamelId = `${uid}-dial-enamel`;
  const viewportStyle: K08CssVars = { '--k08-pos': `${pos.toFixed(2)}%` };

  return (
    <div className={['k08-stage', 'k08-compare-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-compare" aria-label="表盘机雕素坯与鎏金成品对比">
        <header className="k08-compare-head">
          <span className="k08-compare-title">表盘工艺对比 · CALIBRE AU-08</span>
          <span className="k08-compare-readout">{rounded}% 鎏金显影</span>
        </header>

        <div
          ref={viewportRef}
          className="k08-compare-viewport"
          style={viewportStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <div className="k08-compare-layer">
            <svg className="k08-compare-svg" viewBox="0 0 440 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <radialGradient id={rawPlateId} cx="50%" cy="50%" r="54%">
                  <stop offset="0%" stopColor="#3c3a37" />
                  <stop offset="68%" stopColor="#252321" />
                  <stop offset="100%" stopColor="#171614" />
                </radialGradient>
              </defs>
              <rect width="440" height="240" fill="#141312" />
              <g stroke="#2a2825" strokeWidth="0.7">
                <line x1="220" y1="0" x2="220" y2="240" />
                <line x1="0" y1="120" x2="440" y2="120" />
                <circle cx="220" cy="120" r="108" fill="none" strokeDasharray="3 4" />
              </g>
              <circle cx="220" cy="120" r="88" fill={`url(#${rawPlateId})`} stroke="#7c7770" strokeWidth="2" />
              <circle cx="220" cy="120" r="78" fill="none" stroke="#625e58" strokeWidth="0.9" strokeDasharray="2 3" />
              <circle cx="220" cy="120" r="64" fill="none" stroke="#53504b" strokeWidth="0.7" />
              <circle cx="220" cy="120" r="50" fill="none" stroke="#53504b" strokeWidth="0.7" />
              <circle cx="220" cy="120" r="36" fill="none" stroke="#53504b" strokeWidth="0.7" />
              <circle cx="220" cy="120" r="22" fill="none" stroke="#53504b" strokeWidth="0.7" />
              <g stroke="#6c6862" strokeWidth="0.9">
                <line x1="220" y1="36" x2="220" y2="52" />
                <line x1="220" y1="188" x2="220" y2="204" />
                <line x1="136" y1="120" x2="152" y2="120" />
                <line x1="288" y1="120" x2="304" y2="120" />
                <line x1="160" y1="60" x2="171" y2="71" />
                <line x1="280" y1="60" x2="269" y2="71" />
                <line x1="160" y1="180" x2="171" y2="169" />
                <line x1="280" y1="180" x2="269" y2="169" />
              </g>
              <circle cx="220" cy="162" r="18" fill="#171614" stroke="#7c7770" strokeWidth="1.2" />
              <circle cx="220" cy="162" r="9" fill="none" stroke="#625e58" strokeWidth="0.9" />
              <circle cx="220" cy="120" r="3.5" fill="#7c7770" />
            </svg>
            <span className="k08-compare-pill k08-compare-pill-raw">{beforeLabel}</span>
          </div>

          <div className="k08-compare-layer k08-compare-layer-gilded">
            <svg className="k08-compare-svg" viewBox="0 0 440 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <radialGradient id={gildBgId} cx="50%" cy="46%" r="58%">
                  <stop offset="0%" stopColor="#2a2113" />
                  <stop offset="56%" stopColor="#120f0c" />
                  <stop offset="100%" stopColor="#090807" />
                </radialGradient>
                <linearGradient id={goldBezelId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9b7a24" />
                  <stop offset="38%" stopColor="#f5e19a" />
                  <stop offset="68%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#7c5d14" />
                </linearGradient>
                <radialGradient id={dialEnamelId} cx="44%" cy="38%" r="65%">
                  <stop offset="0%" stopColor="#241e15" />
                  <stop offset="65%" stopColor="#0f0d0b" />
                  <stop offset="100%" stopColor="#070605" />
                </radialGradient>
              </defs>
              <rect width="440" height="240" fill={`url(#${gildBgId})`} />
              <circle cx="220" cy="120" r="88" fill={`url(#${dialEnamelId})`} stroke={`url(#${goldBezelId})`} strokeWidth="3.2" />
              <circle cx="220" cy="120" r="81" fill="none" stroke="rgba(243,223,155,0.45)" strokeWidth="0.9" />
              <g stroke="rgba(212,175,55,0.22)" strokeWidth="0.7">
                <line x1="220" y1="42" x2="220" y2="198" />
                <line x1="142" y1="120" x2="298" y2="120" />
                <line x1="164" y1="64" x2="276" y2="176" />
                <line x1="276" y1="64" x2="164" y2="176" />
                <line x1="181" y1="52" x2="259" y2="188" />
                <line x1="259" y1="52" x2="181" y2="188" />
                <line x1="152" y1="81" x2="288" y2="159" />
                <line x1="288" y1="81" x2="152" y2="159" />
              </g>
              <circle cx="220" cy="120" r="64" fill="none" stroke="rgba(212,175,55,0.26)" strokeWidth="0.7" />
              <circle cx="220" cy="120" r="46" fill="none" stroke="rgba(212,175,55,0.18)" strokeWidth="0.6" />
              <g fill="#f3df9b" fontFamily="Georgia, serif" fontSize="11" fontWeight="600" textAnchor="middle">
                <text x="220" y="55">XII</text>
                <text x="289" y="124">III</text>
                <text x="151" y="124">IX</text>
              </g>
              <g stroke="#f3df9b" strokeWidth="1.8" strokeLinecap="round">
                <line x1="256" y1="58" x2="251" y2="67" />
                <line x1="282" y1="84" x2="273" y2="89" />
                <line x1="184" y1="58" x2="189" y2="67" />
                <line x1="158" y1="84" x2="167" y2="89" />
                <line x1="282" y1="156" x2="273" y2="151" />
                <line x1="158" y1="156" x2="167" y2="151" />
              </g>
              <text x="220" y="86" fill="#d4af37" fontFamily="Georgia, serif" fontSize="7" letterSpacing="2" textAnchor="middle">
                AURELIA
              </text>
              <circle cx="220" cy="162" r="18" fill="#0c0a08" stroke={`url(#${goldBezelId})`} strokeWidth="1.6" />
              <polygon
                points="220,147 223,159 235,162 223,165 220,177 217,165 205,162 217,159"
                stroke="#f3df9b"
                strokeWidth="0.9"
                fill="rgba(212,175,55,0.22)"
              />
              <circle cx="220" cy="162" r="3" fill="#8b1e2d" stroke="#f3df9b" strokeWidth="0.8" />
              <polygon points="220,120 183,95 190,104" fill={`url(#${goldBezelId})`} />
              <polygon points="220,120 267,88 261,98" fill="#f5e19a" />
              <circle cx="220" cy="120" r="4.2" fill={`url(#${goldBezelId})`} stroke="#0b0a09" strokeWidth="1" />
            </svg>
            <span className="k08-compare-pill k08-compare-pill-gilded">{afterLabel}</span>
          </div>

          <div className="k08-compare-divider">
            <div
              className="k08-compare-handle"
              role="slider"
              tabIndex={0}
              aria-label="表盘机雕素坯与鎏金成品对比滑块"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={rounded}
              aria-valuetext={`${rounded}% 鎏金工艺`}
              onKeyDown={handleKeyDown}
            >
              <svg className="k08-compare-handle-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M6.5 5L2.5 9L6.5 13M11.5 5L15.5 9L11.5 13"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon points="9,6.5 11,9 9,11.5 7,9" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CompareSlider;
