import React, { useRef, useState } from 'react';

export interface FeatureSpecItem {
  label: string;
  value: string;
}

export interface FeatureCardProps {
  className?: string;
  figureCode?: string;
  indexNumber?: string;
  title?: string;
  description?: string;
  specs?: FeatureSpecItem[];
}

type K07CssVars = React.CSSProperties & Record<`--k07-${string}`, string | number>;

const DEFAULT_SPECS: FeatureSpecItem[] = [
  { label: 'MODULUS', value: '8.0mm' },
  { label: 'TOLERANCE', value: '±0.02' },
  { label: 'RATIO', value: '1:1.414' },
];

const PRESETS = [
  { x: 84, y: 62 },
  { x: 216, y: 118 },
  { x: 332, y: 94 },
];

const STYLES = `
.k07-card-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-accent-soft: rgba(225, 29, 46, 0.08);
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-card-stage, .k07-card-stage *, .k07-card-stage *::before, .k07-card-stage *::after { box-sizing: border-box; }
.k07-card-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-card { position: relative; overflow: hidden; background: var(--k07-surface); border: 1px solid var(--k07-border); transition: border-color 200ms var(--k07-ease); }
.k07-card:hover, .k07-card.k07-is-pinned { border-color: var(--k07-border-strong); }
.k07-cross-layer { position: absolute; inset: 0; pointer-events: none; z-index: 2; opacity: 0.34; transition: opacity 180ms var(--k07-ease); }
.k07-card:hover .k07-cross-layer, .k07-card.k07-is-pinned .k07-cross-layer { opacity: 1; }
.k07-cross-h { position: absolute; left: 0; top: 0; width: 100%; height: 1px; background: rgba(225, 29, 46, 0.34); transform: translate3d(0, var(--k07-cy, 88px), 0); }
.k07-cross-v { position: absolute; left: 0; top: 0; width: 1px; height: 100%; background: rgba(225, 29, 46, 0.34); transform: translate3d(var(--k07-cx, 142px), 0, 0); }
.k07-cross-reticle { position: absolute; left: 0; top: 0; width: 11px; height: 11px; border: 1px solid var(--k07-accent); background: rgba(255, 255, 255, 0.72); transform: translate3d(calc(var(--k07-cx, 142px) - 5px), calc(var(--k07-cy, 88px) - 5px), 0); display: flex; align-items: center; justify-content: center; }
.k07-cross-dot { width: 3px; height: 3px; background: var(--k07-accent); }
.k07-card-vernier { position: absolute; top: 0; right: 0; bottom: 0; width: 14px; border-left: 1px solid var(--k07-border); background: repeating-linear-gradient(to bottom, transparent 0px, transparent 7px, rgba(90, 98, 112, 0.32) 7px, rgba(90, 98, 112, 0.32) 8px); pointer-events: none; z-index: 3; }
.k07-card-vernier-mark { position: absolute; left: 0; top: 0; width: 14px; height: 3px; background: var(--k07-accent); transform: translate3d(0, var(--k07-cy, 88px), 0); }
.k07-card-head { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 24px 9px 12px; border-bottom: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-card-coord { background: var(--k07-bg); border: 1px solid var(--k07-border); color: var(--k07-text); padding: 2px 6px; font-weight: 700; }
.k07-card.k07-is-pinned .k07-card-coord { border-color: var(--k07-accent); color: var(--k07-accent); background: var(--k07-accent-soft); }
.k07-card-body { position: relative; z-index: 1; display: grid; grid-template-columns: 52px minmax(0, 1fr); padding-right: 14px; }
.k07-card-gutter { border-right: 1px solid var(--k07-border); padding: 14px 8px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: var(--k07-bg); }
.k07-card-index { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 24px; font-weight: 700; line-height: 1; color: var(--k07-text); }
.k07-card-reg-sq { width: 8px; height: 8px; background: var(--k07-accent); }
.k07-card-main { padding: 14px 14px 12px; }
.k07-card-title { margin: 0 0 6px; font-size: 16px; font-weight: 700; letter-spacing: -0.01em; color: var(--k07-text); }
.k07-card-desc { margin: 0 0 12px; font-size: 12px; color: var(--k07-muted); line-height: 1.55; }
.k07-card-specs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--k07-border); border-left: 1px solid var(--k07-border); }
.k07-card-spec-cell { padding: 7px 8px; border-right: 1px solid var(--k07-border); border-bottom: 1px solid var(--k07-border); background: var(--k07-bg); }
.k07-card-spec-k { display: block; font-family: var(--k07-font-mono); font-size: 9px; letter-spacing: 0.08em; color: var(--k07-muted); margin-bottom: 2px; }
.k07-card-spec-v { display: block; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; font-weight: 700; color: var(--k07-text); }
.k07-card-foot { position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 24px 9px 12px; border-top: 1px solid var(--k07-border); background: var(--k07-surface); }
.k07-card-foot-note { font-family: var(--k07-font-mono); font-size: 10px; color: var(--k07-muted); letter-spacing: 0.06em; }
.k07-card-actions { display: inline-flex; align-items: center; gap: 6px; }
.k07-card-btn { appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 4px 9px; font-family: var(--k07-font-mono); font-size: 10px; font-weight: 700; cursor: pointer; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-card-btn:hover { background: var(--k07-text); color: var(--k07-surface); }
.k07-card-btn[aria-pressed="true"] { background: var(--k07-accent); border-color: var(--k07-accent); color: #ffffff; }
@media (prefers-reduced-motion: reduce) {
  .k07-card-stage, .k07-card-stage *, .k07-card-stage *::before, .k07-card-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function FeatureCard({
  className = '',
  figureCode = 'FIG. 07 — MODULOR DOSSIER',
  indexNumber = '07',
  title = '精密游标网格与模数系统',
  description = '遵循 8mm 建筑网格与黄金比例分割，实时响应指针坐标定位并保持印刷级视觉秩序。',
  specs = DEFAULT_SPECS,
}: FeatureCardProps): React.ReactElement {
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 142, y: 88 });
  const [pinned, setPinned] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);
  const [statusLabel, setStatusLabel] = useState('LIVE TRACKING');

  const cardRef = useRef<HTMLElement | null>(null);

  const applyCoords = (rawX: number, rawY: number) => {
    const rect = cardRef.current?.getBoundingClientRect();
    const maxX = rect ? Math.max(24, Math.round(rect.width - 18)) : 400;
    const maxY = rect ? Math.max(24, Math.round(rect.height - 6)) : 240;
    const cx = Math.max(4, Math.min(maxX, Math.round(rawX)));
    const cy = Math.max(4, Math.min(maxY, Math.round(rawY)));
    setCoords({ x: cx, y: cy });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (pinned) return;
    const rect = e.currentTarget.getBoundingClientRect();
    applyCoords(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    setStatusLabel(next ? 'COORDINATE LOCKED' : 'LIVE TRACKING');
  };

  const handleNextPreset = () => {
    const idx = presetIdx % PRESETS.length;
    const pt = PRESETS[idx];
    setPresetIdx((n) => n + 1);
    applyCoords(pt.x, pt.y);
    setStatusLabel(`PRESET PT-0${idx + 1}`);
  };

  const cardStyle: K07CssVars = {
    '--k07-cx': `${coords.x}px`,
    '--k07-cy': `${coords.y}px`,
  };

  return (
    <div className={['k07-root', 'k07-card-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <article
        ref={cardRef}
        className={pinned ? 'k07-card k07-is-pinned' : 'k07-card'}
        style={cardStyle}
        onPointerMove={handlePointerMove}
      >
        <div className="k07-cross-layer" aria-hidden="true">
          <div className="k07-cross-h" />
          <div className="k07-cross-v" />
          <div className="k07-cross-reticle">
            <span className="k07-cross-dot" />
          </div>
        </div>

        <div className="k07-card-vernier" aria-hidden="true">
          <div className="k07-card-vernier-mark" />
        </div>

        <header className="k07-card-head">
          <span>{figureCode}</span>
          <span className="k07-card-coord">
            X:{String(coords.x).padStart(3, '0')} Y:{String(coords.y).padStart(3, '0')}
          </span>
        </header>

        <div className="k07-card-body">
          <div className="k07-card-gutter" aria-hidden="true">
            <span className="k07-card-index">{indexNumber}</span>
            <span className="k07-card-reg-sq" />
          </div>
          <div className="k07-card-main">
            <h3 className="k07-card-title">{title}</h3>
            <p className="k07-card-desc">{description}</p>
            <div className="k07-card-specs">
              {specs.map((spec) => (
                <div key={spec.label} className="k07-card-spec-cell">
                  <span className="k07-card-spec-k">{spec.label}</span>
                  <span className="k07-card-spec-v">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="k07-card-foot">
          <span className="k07-card-foot-note">{statusLabel}</span>
          <div className="k07-card-actions">
            <button type="button" className="k07-card-btn" aria-pressed={pinned} onClick={handleTogglePin}>
              {pinned ? '解除锁定' : '锁定坐标'}
            </button>
            <button type="button" className="k07-card-btn" onClick={handleNextPreset}>
              校准点位
            </button>
          </div>
        </footer>
      </article>
    </div>
  );
}

export default FeatureCard;
