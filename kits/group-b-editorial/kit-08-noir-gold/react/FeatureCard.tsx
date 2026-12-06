import React, { useEffect, useRef, useState } from 'react';

export interface FeatureSpec {
  label: string;
  value: string;
}

export interface FeatureCardProps {
  hallmark?: string;
  kicker?: string;
  title?: string;
  description?: string;
  specs?: FeatureSpec[];
  className?: string;
}

type K08CssVars = React.CSSProperties & Record<`--k08-${string}`, string | number>;

const DEFAULT_SPECS: FeatureSpec[] = [
  { label: 'CALIBRE', value: 'AU-08' },
  { label: 'ALLOY', value: '18K GOLD' },
  { label: 'ATELIER', value: '420H CRAFT' },
];

const STYLES = `
.k08-card-stage {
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
  max-width: 440px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-card-stage, .k08-card-stage *, .k08-card-stage *::before, .k08-card-stage *::after { box-sizing: border-box; }
.k08-card-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-card-scene { perspective: 900px; }
.k08-card { position: relative; overflow: hidden; background: linear-gradient(165deg, #191612 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 18px 18px 14px; box-shadow: 0 22px 48px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(212, 175, 55, 0.16); transform: rotateX(var(--k08-rx, 0deg)) rotateY(var(--k08-ry, 0deg)); transition: transform 520ms var(--k08-ease), border-color 420ms var(--k08-ease); }
.k08-card:hover { border-color: rgba(212, 175, 55, 0.52); }
.k08-card-candle { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(280px circle at var(--k08-mx, 62%) var(--k08-my, 34%), rgba(243, 223, 155, 0.2), rgba(212, 175, 55, 0.06) 44%, transparent 72%); transition: opacity 400ms var(--k08-ease); }
.k08-card-guilloche { position: absolute; top: -24px; right: -24px; width: 176px; height: 176px; pointer-events: none; color: var(--k08-accent); opacity: 0.18; transition: opacity 480ms var(--k08-ease), transform 620ms var(--k08-ease); }
.k08-card:hover .k08-card-guilloche { opacity: 0.34; transform: rotate(12deg); }
.k08-card-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.k08-card-kicker { font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; }
.k08-card-hallmark { padding: 3px 10px; background: var(--k08-gold-foil); color: #0b0a09; font-family: var(--k08-font-serif); font-size: 10px; font-weight: 700; letter-spacing: 0.12em; clip-path: polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px); }
.k08-card-title { position: relative; z-index: 1; margin: 0 0 8px; font-family: var(--k08-font-serif); font-size: 19px; font-weight: 600; letter-spacing: 0.03em; color: var(--k08-text); }
.k08-card-desc { position: relative; z-index: 1; margin: 0 0 14px; font-size: 12.5px; line-height: 1.65; color: var(--k08-muted); }
.k08-card-specs { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 10px 0; border-top: 1px solid rgba(212, 175, 55, 0.18); border-bottom: 1px solid rgba(212, 175, 55, 0.18); }
.k08-card-spec-k { display: block; font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--k08-muted); margin-bottom: 2px; }
.k08-card-spec-v { display: block; font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; font-size: 11.5px; color: var(--k08-gold-soft); }
.k08-card-foot { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }
.k08-card-origin { font-size: 10px; letter-spacing: 0.14em; color: var(--k08-muted); }
.k08-card-inspect { appearance: none; border: 1px solid rgba(212, 175, 55, 0.36); background: rgba(212, 175, 55, 0.07); color: var(--k08-gold-soft); padding: 5px 11px; border-radius: 2px; font-family: var(--k08-font-serif); font-size: 11px; letter-spacing: 0.06em; cursor: pointer; transition: background-color 320ms var(--k08-ease), border-color 320ms var(--k08-ease); }
.k08-card-inspect:hover { background: rgba(212, 175, 55, 0.18); border-color: var(--k08-gold-soft); }
.k08-card-engrave-wrap { position: relative; z-index: 1; display: grid; grid-template-rows: 0fr; transition: grid-template-rows 400ms var(--k08-ease); }
.k08-card.k08-is-inspected .k08-card-engrave-wrap { grid-template-rows: 1fr; }
.k08-card-engrave-inner { overflow: hidden; }
.k08-card-engrave { margin-top: 11px; padding: 9px 11px; background: rgba(212, 175, 55, 0.07); border: 1px solid rgba(212, 175, 55, 0.24); font-family: var(--k08-font-serif); font-size: 11px; color: var(--k08-gold-soft); letter-spacing: 0.05em; }
@media (prefers-reduced-motion: reduce) {
  .k08-card { transform: none !important; }
  .k08-card-stage, .k08-card-stage *, .k08-card-stage *::before, .k08-card-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function FeatureCard({
  hallmark = 'NO. VIII',
  kicker = 'MAISON AURELIA · GENÈVE',
  title = '日内瓦陀飞轮 · 曜金八号',
  description = '手工玑镂太阳纹表盘与 18K 香槟金摆轮桥板，历时 420 小时匠心倒角抛光。',
  specs = DEFAULT_SPECS,
  className = '',
}: FeatureCardProps): React.ReactElement {
  const [inspected, setInspected] = useState(false);
  const [light, setLight] = useState<{ mx: string; my: string; rx: number; ry: number }>({
    mx: '62%',
    my: '34%',
    rx: 0,
    ry: 0,
  });

  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;
      setLight({
        mx: `${x.toFixed(1)}px`,
        my: `${y.toFixed(1)}px`,
        rx: reduced ? 0 : Number((-ny * 5.2).toFixed(2)),
        ry: reduced ? 0 : Number((nx * 5.2).toFixed(2)),
      });
      rafRef.current = null;
    });
  };

  const resetTilt = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setLight((prev) => ({ ...prev, rx: 0, ry: 0 }));
  };

  const cardStyle: K08CssVars = {
    '--k08-mx': light.mx,
    '--k08-my': light.my,
    '--k08-rx': `${light.rx}deg`,
    '--k08-ry': `${light.ry}deg`,
  };

  return (
    <div className={['k08-stage', 'k08-card-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <div className="k08-card-scene">
        <article
          className={inspected ? 'k08-card k08-is-inspected' : 'k08-card'}
          style={cardStyle}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          onBlur={resetTilt}
        >
          <div className="k08-card-candle" aria-hidden="true" />
          <svg className="k08-card-guilloche" viewBox="0 0 180 180" fill="none" aria-hidden="true">
            <circle cx="90" cy="90" r="82" stroke="currentColor" strokeWidth="0.7" />
            <circle cx="90" cy="90" r="68" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
            <circle cx="90" cy="90" r="52" stroke="currentColor" strokeWidth="0.7" />
            <circle cx="90" cy="90" r="34" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="90" cy="90" r="14" stroke="currentColor" strokeWidth="0.9" />
            <path d="M90 8V172M8 90H172M32 32L148 148M148 32L32 148" stroke="currentColor" strokeWidth="0.5" opacity="0.65" />
            <polygon points="90,56 96,84 124,90 96,96 90,124 84,96 56,90 84,84" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          <header className="k08-card-top">
            <span className="k08-card-kicker">{kicker}</span>
            <span className="k08-card-hallmark">{hallmark}</span>
          </header>

          <h3 className="k08-card-title">{title}</h3>
          <p className="k08-card-desc">{description}</p>

          <div className="k08-card-specs">
            {specs.map((spec) => (
              <div key={spec.label}>
                <span className="k08-card-spec-k">{spec.label}</span>
                <span className="k08-card-spec-v">{spec.value}</span>
              </div>
            ))}
          </div>

          <footer className="k08-card-foot">
            <span className="k08-card-origin">◆ POINÇON DE GENÈVE</span>
            <button
              type="button"
              className="k08-card-inspect"
              aria-expanded={inspected}
              onClick={() => setInspected((v) => !v)}
            >
              {inspected ? '收起铭文' : '鉴赏机芯铭文'}
            </button>
          </footer>

          <div className="k08-card-engrave-wrap" aria-hidden={!inspected}>
            <div className="k08-card-engrave-inner">
              <div className="k08-card-engrave">
                “MAÎTRE HORLOGER H. VALOIS · CALIBRE AU-08 · PIÈCE UNIQUE {hallmark}”
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default FeatureCard;
