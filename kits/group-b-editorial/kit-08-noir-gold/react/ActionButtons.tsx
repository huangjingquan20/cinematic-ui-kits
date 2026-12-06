import React, { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  onGhostClick?: () => void;
  className?: string;
}

const STYLES = `
.k08-btn-stage {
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
.k08-btn-stage, .k08-btn-stage *, .k08-btn-stage *::before, .k08-btn-stage *::after { box-sizing: border-box; }
.k08-btn-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-btn-plaque { position: relative; background: linear-gradient(165deg, #171411 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 18px 16px 15px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.52), inset 0 0 0 1px rgba(212, 175, 55, 0.14); }
.k08-btn-head { text-align: center; margin-bottom: 16px; }
.k08-btn-kicker { display: block; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; margin-bottom: 8px; }
.k08-btn-rule { display: flex; align-items: center; justify-content: center; gap: 10px; }
.k08-btn-rule-line { height: 1px; flex: 1 1 auto; max-width: 110px; background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.42), transparent); }
.k08-btn-rule-gem { width: 6px; height: 6px; background: var(--k08-accent); transform: rotate(45deg); display: inline-block; }
.k08-btn-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin-bottom: 16px; }
.k08-btn-foil { position: relative; overflow: hidden; appearance: none; border: 0; background: var(--k08-gold-foil); color: #0b0a09; padding: 11px 20px; font-family: var(--k08-font-serif); font-size: 13px; font-weight: 700; letter-spacing: 0.08em; cursor: pointer; clip-path: polygon(7px 0, calc(100% - 7px) 0, 100% 7px, 100% calc(100% - 7px), calc(100% - 7px) 100%, 7px 100%, 0 calc(100% - 7px), 0 7px); box-shadow: inset 0 1px 0 rgba(255, 248, 220, 0.65); transition: transform 340ms var(--k08-ease), filter 340ms var(--k08-ease); }
.k08-btn-foil-sheen { position: absolute; top: -10%; bottom: -10%; left: 0; width: 48%; background: linear-gradient(90deg, transparent, rgba(255, 252, 236, 0.62), transparent); transform: translate3d(-160%, 0, 0) skewX(-22deg); pointer-events: none; }
.k08-btn-foil:hover .k08-btn-foil-sheen, .k08-btn-foil:focus-visible .k08-btn-foil-sheen, .k08-btn-foil-sheen.k08-is-sheen { animation: k08-sheen 620ms var(--k08-ease); }
@keyframes k08-sheen { from { transform: translate3d(-160%, 0, 0) skewX(-22deg); } to { transform: translate3d(280%, 0, 0) skewX(-22deg); } }
.k08-btn-foil:hover { transform: translateY(-1px); filter: brightness(1.06); }
.k08-btn-foil:active { transform: scale(0.985); }
.k08-btn-velvet { position: relative; appearance: none; border: 1px solid var(--k08-border); background: #141210; color: var(--k08-gold-soft); padding: 10px 18px; font-family: var(--k08-font-serif); font-size: 13px; letter-spacing: 0.06em; cursor: pointer; transition: border-color 360ms var(--k08-ease), box-shadow 360ms var(--k08-ease), color 360ms var(--k08-ease); }
.k08-btn-velvet:hover { border-color: rgba(212, 175, 55, 0.6); box-shadow: 0 0 22px rgba(212, 175, 55, 0.16), inset 0 0 14px rgba(212, 175, 55, 0.08); color: var(--k08-text); }
.k08-btn-corner { position: absolute; width: 7px; height: 7px; pointer-events: none; opacity: 0.42; transform: scale(0.86); transition: opacity 380ms var(--k08-ease), transform 380ms var(--k08-ease); }
.k08-btn-corner-tl { top: 3px; left: 3px; border-top: 1px solid var(--k08-gold-soft); border-left: 1px solid var(--k08-gold-soft); }
.k08-btn-corner-tr { top: 3px; right: 3px; border-top: 1px solid var(--k08-gold-soft); border-right: 1px solid var(--k08-gold-soft); }
.k08-btn-corner-bl { bottom: 3px; left: 3px; border-bottom: 1px solid var(--k08-gold-soft); border-left: 1px solid var(--k08-gold-soft); }
.k08-btn-corner-br { bottom: 3px; right: 3px; border-bottom: 1px solid var(--k08-gold-soft); border-right: 1px solid var(--k08-gold-soft); }
.k08-btn-velvet:hover .k08-btn-corner, .k08-btn-velvet:focus-visible .k08-btn-corner { opacity: 1; transform: scale(1); }
.k08-btn-ghost { position: relative; appearance: none; border: 0; background: transparent; color: var(--k08-text); padding: 9px 6px; font-family: var(--k08-font-serif); font-size: 13px; letter-spacing: 0.06em; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: color 340ms var(--k08-ease); }
.k08-btn-ghost:hover { color: var(--k08-gold-soft); }
.k08-btn-ghost::after { content: ""; position: absolute; left: 4px; right: 4px; bottom: 3px; height: 1px; background: var(--k08-gold-foil); transform: scaleX(0); transform-origin: center; transition: transform 420ms var(--k08-ease); }
.k08-btn-ghost:hover::after, .k08-btn-ghost:focus-visible::after { transform: scaleX(1); }
.k08-btn-flourish { width: 11px; height: 11px; color: var(--k08-accent); transition: transform 460ms var(--k08-ease); }
.k08-btn-ghost:hover .k08-btn-flourish { transform: rotate(45deg) scale(1.12); }
.k08-btn-status { border-top: 1px solid rgba(212, 175, 55, 0.16); padding-top: 11px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--k08-muted); }
.k08-btn-status-msg { font-family: var(--k08-font-serif); color: var(--k08-gold-soft); letter-spacing: 0.03em; }
.k08-btn-status-seal { font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--k08-muted); flex-shrink: 0; }
@media (prefers-reduced-motion: reduce) {
  .k08-btn-stage, .k08-btn-stage *, .k08-btn-stage *::before, .k08-btn-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function ActionButtons({
  primaryLabel = '立即定制典藏',
  secondaryLabel = '预约私享鉴赏',
  ghostLabel = '索取工坊典册',
  onPrimaryClick,
  onSecondaryClick,
  onGhostClick,
  className = '',
}: ActionButtonsProps): React.ReactElement {
  const [status, setStatus] = useState('曜金工坊静候垂询 · EST. 1894');
  const [seal, setSeal] = useState('ATELIER READY');
  const [sheenTick, setSheenTick] = useState(0);
  const [sheenActive, setSheenActive] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (msg: string, nextSeal: string) => {
    setStatus(msg);
    setSeal(nextSeal);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSeal('ATELIER READY');
      timerRef.current = null;
    }, 1800);
  };

  return (
    <div className={['k08-stage', 'k08-btn-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-btn-plaque" aria-label="Maison Aurelia 高定按钮组">
        <header className="k08-btn-head">
          <span className="k08-btn-kicker">MAISON AURELIA · ATELIER CONTROLS</span>
          <div className="k08-btn-rule" aria-hidden="true">
            <span className="k08-btn-rule-line" />
            <span className="k08-btn-rule-gem" />
            <span className="k08-btn-rule-line" />
          </div>
        </header>

        <div className="k08-btn-row">
          <button
            type="button"
            className="k08-btn-foil"
            onClick={() => {
              setSheenTick((n) => n + 1);
              setSheenActive(true);
              announce('已为您开启高定定制通道', 'BESPOKE ✓');
              onPrimaryClick?.();
            }}
          >
            {primaryLabel}
            <span
              key={sheenTick}
              className={sheenActive ? 'k08-btn-foil-sheen k08-is-sheen' : 'k08-btn-foil-sheen'}
              aria-hidden="true"
              onAnimationEnd={() => setSheenActive(false)}
            />
          </button>

          <button
            type="button"
            className="k08-btn-velvet"
            onClick={() => {
              announce('私享鉴赏席位已预留', 'SALON ✓');
              onSecondaryClick?.();
            }}
          >
            <span className="k08-btn-corner k08-btn-corner-tl" aria-hidden="true" />
            <span className="k08-btn-corner k08-btn-corner-tr" aria-hidden="true" />
            <span className="k08-btn-corner k08-btn-corner-bl" aria-hidden="true" />
            <span className="k08-btn-corner k08-btn-corner-br" aria-hidden="true" />
            <span>{secondaryLabel}</span>
          </button>

          <button
            type="button"
            className="k08-btn-ghost"
            onClick={() => {
              announce('《2026 工坊典册》已备妥', 'DOSSIER ✓');
              onGhostClick?.();
            }}
          >
            <svg className="k08-btn-flourish" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <polygon points="6,0.5 7.5,4.5 11.5,6 7.5,7.5 6,11.5 4.5,7.5 0.5,6 4.5,4.5" fill="currentColor" />
            </svg>
            <span>{ghostLabel}</span>
          </button>
        </div>

        <div className="k08-btn-status" aria-live="polite">
          <span className="k08-btn-status-msg">◆ {status}</span>
          <span className="k08-btn-status-seal">{seal}</span>
        </div>
      </section>
    </div>
  );
}

export default ActionButtons;
