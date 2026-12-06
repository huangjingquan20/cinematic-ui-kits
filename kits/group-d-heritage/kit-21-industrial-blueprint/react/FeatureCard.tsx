import { useId, useState, type CSSProperties, type PointerEvent } from 'react';

export interface FeatureCardProps {
  drawingCode?: string;
  title?: string;
  description?: string;
  material?: string;
  heatTreatment?: string;
  className?: string;
}

const STYLES = `
.k21-fc-root,
.k21-fc-root *,
.k21-fc-root *::before,
.k21-fc-root *::after {
  box-sizing: border-box;
}
.k21-fc-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(rgba(103, 232, 249, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.05) 1px, transparent 1px);
  background-size: 40px 40px, 40px 40px, 8px 8px, 8px 8px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.38));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 14px 32px rgba(3, 12, 26, 0.45);
  overflow: hidden;
  overflow: clip;
}
.k21-fc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background: var(--k21-surface-deep, #071930);
  border-bottom: 1px solid var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-fc-id {
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k21-accent, #67e8f9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k21-fc-layers { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
.k21-fc-chip {
  appearance: none;
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.32));
  background: transparent;
  color: var(--k21-text-muted, #9bc3e4);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  padding: 2px 6px;
  cursor: pointer;
}
.k21-fc-chip[aria-pressed="true"] {
  background: rgba(103, 232, 249, 0.18);
  border-color: var(--k21-accent, #67e8f9);
  color: var(--k21-text, #eef8ff);
}
.k21-fc-chip:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
.k21-fc-stage {
  --k21-fc-px: 50%;
  --k21-fc-py: 50%;
  position: relative;
  height: 172px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  overflow: clip;
  cursor: crosshair;
}
.k21-fc-hair-x,
.k21-fc-hair-y {
  position: absolute;
  pointer-events: none;
  background: rgba(103, 232, 249, 0.42);
  opacity: 0;
  transition: opacity 150ms ease;
}
.k21-fc-hair-x { top: 0; bottom: 0; left: var(--k21-fc-px, 50%); width: 1px; }
.k21-fc-hair-y { left: 0; right: 0; top: var(--k21-fc-py, 50%); height: 1px; }
.k21-fc-stage:hover .k21-fc-hair-x,
.k21-fc-stage:hover .k21-fc-hair-y { opacity: 1; }
.k21-fc-svg { width: 100%; max-width: 340px; height: 152px; display: block; }
.k21-fc-coord-tag {
  position: absolute;
  right: 10px;
  bottom: 8px;
  padding: 2px 6px;
  background: rgba(7, 25, 48, 0.9);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.36));
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10px;
  color: var(--k21-warn, #facc15);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.k21-fc-body {
  padding: 10px 12px 12px;
  background: var(--k21-surface, #0e2d54);
  border-top: 1px solid var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-fc-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
.k21-fc-title { margin: 0; font-size: 14.5px; font-weight: 700; color: var(--k21-text, #eef8ff); }
.k21-fc-rev { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-accent, #67e8f9); flex-shrink: 0; }
.k21-fc-desc { margin: 0 0 10px; font-size: 12px; line-height: 1.45; color: var(--k21-text-muted, #9bc3e4); }
.k21-fc-titleblock {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
  background: var(--k21-surface-deep, #071930);
}
.k21-fc-cell { padding: 5px 7px; min-width: 0; border-right: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.24)); }
.k21-fc-cell:last-child { border-right: 0; }
.k21-fc-cell-k { display: block; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k21-text-muted, #9bc3e4); }
.k21-fc-cell-v {
  display: block;
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k21-text, #eef8ff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (prefers-reduced-motion: reduce) {
  .k21-fc-root *,
  .k21-fc-root *::before,
  .k21-fc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function FeatureCard({
  drawingCode = 'W21-TRB-04',
  title = '行星减速涡轮壳体 · A-A 阶梯剖视',
  description = '鼠标滑过图纸可实时追踪正交十字标尺与毫米偏移量，支持独立显隐尺寸标注层与 45° 剖面填充纹。',
  material = '42CrMo4',
  heatTreatment = 'HRC 58±1',
  className = '',
}: FeatureCardProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hatchId = `k21-fc-hatch-${uid}`;
  const [showDims, setShowDims] = useState<boolean>(true);
  const [showHatch, setShowHatch] = useState<boolean>(true);
  const [hair, setHair] = useState<{ px: string; py: string; label: string }>({
    px: '50%',
    py: '50%',
    label: 'ΔX +0.0 · ΔY +0.0 mm',
  });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const dx = ((rx - 0.5) * 160).toFixed(1);
    const dy = ((0.5 - ry) * 90).toFixed(1);
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setHair({
      px: reduced ? '50%' : `${(rx * 100).toFixed(1)}%`,
      py: reduced ? '50%' : `${(ry * 100).toFixed(1)}%`,
      label: `ΔX ${Number(dx) >= 0 ? '+' : ''}${dx} · ΔY ${Number(dy) >= 0 ? '+' : ''}${dy} mm`,
    });
  };

  const stageStyle = {
    '--k21-fc-px': hair.px,
    '--k21-fc-py': hair.py,
  } as CSSProperties;

  return (
    <div className={`k21-fc-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-fc-top">
        <span className="k21-fc-id">DWG · {drawingCode} · 1:2</span>
        <div className="k21-fc-layers" role="group" aria-label="图纸显示图层">
          <button type="button" className="k21-fc-chip" aria-pressed={showDims} onClick={() => setShowDims((v) => !v)}>
            尺寸线
          </button>
          <button type="button" className="k21-fc-chip" aria-pressed={showHatch} onClick={() => setShowHatch((v) => !v)}>
            剖面纹
          </button>
        </div>
      </div>

      <div className="k21-fc-stage" style={stageStyle} onPointerMove={handlePointerMove}>
        <div className="k21-fc-hair-x" aria-hidden="true" />
        <div className="k21-fc-hair-y" aria-hidden="true" />

        <svg className="k21-fc-svg" viewBox="0 0 340 152" fill="none" role="img" aria-label="行星减速涡轮正交工程蓝图">
          <defs>
            <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="#67e8f9" strokeOpacity="0.38" strokeWidth="1.2" />
            </pattern>
          </defs>
          <line x1="18" y1="76" x2="322" y2="76" stroke="#67e8f9" strokeOpacity="0.32" strokeDasharray="10 4 2 4" strokeWidth="1" />
          <line x1="110" y1="12" x2="110" y2="140" stroke="#67e8f9" strokeOpacity="0.32" strokeDasharray="10 4 2 4" strokeWidth="1" />

          {showHatch && (
            <g>
              <path d="M196 34 H284 V52 H250 V100 H284 V118 H196 Z" fill={`url(#${hatchId})`} />
              <circle cx="110" cy="76" r="46" fill={`url(#${hatchId})`} fillOpacity="0.55" />
            </g>
          )}

          <circle cx="110" cy="76" r="52" stroke="#eef8ff" strokeWidth="1.5" />
          <circle cx="110" cy="76" r="44" stroke="#67e8f9" strokeWidth="1" strokeDasharray="4 3" />
          <circle cx="110" cy="76" r="24" fill="#0a2240" stroke="#eef8ff" strokeWidth="1.5" />
          <circle cx="110" cy="76" r="10" stroke="#67e8f9" strokeWidth="1.3" />
          <rect x="106" y="61" width="8" height="6" fill="#0a2240" stroke="#eef8ff" strokeWidth="1.2" />
          <circle cx="110" cy="40" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="141" cy="58" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="141" cy="94" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="110" cy="112" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="79" cy="94" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="79" cy="58" r="4" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />

          <path d="M196 34 H284 V52 H250 V100 H284 V118 H196 V34 Z" stroke="#eef8ff" strokeWidth="1.5" />
          <rect x="210" y="54" width="40" height="44" fill="#0a2240" stroke="#67e8f9" strokeWidth="1.2" />
          <line x1="250" y1="64" x2="296" y2="64" stroke="#eef8ff" strokeWidth="1.3" />
          <line x1="250" y1="88" x2="296" y2="88" stroke="#eef8ff" strokeWidth="1.3" />
          <line x1="296" y1="64" x2="296" y2="88" stroke="#eef8ff" strokeWidth="1.3" />

          {showDims && (
            <g stroke="#facc15" fill="#facc15" fontFamily="monospace" fontSize="9">
              <line x1="58" y1="16" x2="162" y2="16" strokeWidth="1" />
              <line x1="58" y1="12" x2="58" y2="70" strokeWidth="0.8" strokeOpacity="0.6" />
              <line x1="162" y1="12" x2="162" y2="70" strokeWidth="0.8" strokeOpacity="0.6" />
              <polygon points="58,16 64,13.5 64,18.5" stroke="none" />
              <polygon points="162,16 156,13.5 156,18.5" stroke="none" />
              <text x="110" y="13" textAnchor="middle" stroke="none">Ø128.00 ±0.02</text>

              <line x1="196" y1="136" x2="284" y2="136" strokeWidth="1" />
              <line x1="196" y1="120" x2="196" y2="140" strokeWidth="0.8" strokeOpacity="0.6" />
              <line x1="284" y1="120" x2="284" y2="140" strokeWidth="0.8" strokeOpacity="0.6" />
              <polygon points="196,136 202,133.5 202,138.5" stroke="none" />
              <polygon points="284,136 278,133.5 278,138.5" stroke="none" />
              <text x="240" y="147" textAnchor="middle" stroke="none">88.0 mm</text>
            </g>
          )}
        </svg>

        <span className="k21-fc-coord-tag">{hair.label}</span>
      </div>

      <div className="k21-fc-body">
        <div className="k21-fc-title-row">
          <h3 className="k21-fc-title">{title}</h3>
          <span className="k21-fc-rev">DIN ISO 128</span>
        </div>
        <p className="k21-fc-desc">{description}</p>
        <div className="k21-fc-titleblock">
          <div className="k21-fc-cell">
            <span className="k21-fc-cell-k">图号 CODE</span>
            <span className="k21-fc-cell-v">{drawingCode}</span>
          </div>
          <div className="k21-fc-cell">
            <span className="k21-fc-cell-k">材料 MAT</span>
            <span className="k21-fc-cell-v">{material}</span>
          </div>
          <div className="k21-fc-cell">
            <span className="k21-fc-cell-k">热处理 HT</span>
            <span className="k21-fc-cell-v">{heatTreatment}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
