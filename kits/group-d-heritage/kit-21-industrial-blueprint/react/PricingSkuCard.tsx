import { useState } from 'react';

export type MachiningGradeKey = 'proto' | 'batch' | 'aero';
export type MaterialKey = 'al6061' | 'ss316l' | 'tc4';

export interface PricingSkuCardProps {
  initialGrade?: MachiningGradeKey;
  initialMaterial?: MaterialKey;
  className?: string;
  onQuoteDispatch?: (payload: { grade: MachiningGradeKey; material: MaterialKey; totalRmb: number }) => void;
}

interface GradeSpec {
  key: MachiningGradeKey;
  name: string;
  sub: string;
  base: number;
  unit: string;
  tol: string;
  ra: string;
  lead: string;
  recommended?: boolean;
}

interface MaterialSpec {
  key: MaterialKey;
  label: string;
  deltaLabel: string;
  delta: number;
}

const GRADES: readonly GradeSpec[] = [
  { key: 'proto', name: '原型件', sub: '1~5 件试制', base: 1480, unit: '含首件尺寸报告 · 3 件试制', tol: '±0.015 mm', ra: 'Ra 1.6 μm', lead: '3 工作日' },
  { key: 'batch', name: '量产件', sub: '20 件精密批', base: 3680, unit: '含三坐标检定 · 20 件批', tol: '±0.008 mm', ra: 'Ra 0.8 μm', lead: '5 工作日', recommended: true },
  { key: 'aero', name: '航空件', sub: '全检溯源级', base: 8960, unit: '含 AS9100 探伤溯源 · 10 件', tol: '±0.003 mm', ra: 'Ra 0.4 μm', lead: '9 工作日' },
];

const MATERIALS: readonly MaterialSpec[] = [
  { key: 'al6061', label: '6061 铝', deltaLabel: '×1.0', delta: 0 },
  { key: 'ss316l', label: '316L 钢', deltaLabel: '+¥680', delta: 680 },
  { key: 'tc4', label: 'TC4 钛', deltaLabel: '+¥1,920', delta: 1920 },
];

const STYLES = `
.k21-sku-root,
.k21-sku-root *,
.k21-sku-root *::before,
.k21-sku-root *::after {
  box-sizing: border-box;
}
.k21-sku-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(rgba(103, 232, 249, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.05) 1px, transparent 1px);
  background-size: 50px 50px, 50px 50px, 10px 10px, 10px 10px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.38));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 14px 32px rgba(3, 12, 26, 0.45);
  overflow: hidden;
  overflow: clip;
}
.k21-sku-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.34));
}
.k21-sku-head { min-width: 0; }
.k21-sku-kicker { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; letter-spacing: 0.08em; color: var(--k21-accent, #67e8f9); margin-bottom: 2px; }
.k21-sku-title { margin: 0; font-size: 15px; font-weight: 700; color: var(--k21-text, #eef8ff); }
.k21-sku-price-box { text-align: right; flex-shrink: 0; }
.k21-sku-price { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 22px; font-weight: 800; line-height: 1.1; color: var(--k21-text, #eef8ff); font-variant-numeric: tabular-nums; white-space: nowrap; }
.k21-sku-price-unit { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-text-muted, #9bc3e4); white-space: nowrap; }
.k21-sku-section-label { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; letter-spacing: 0.06em; color: var(--k21-text-muted, #9bc3e4); margin-bottom: 6px; }
.k21-sku-grades { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k21-sku-grade {
  position: relative;
  appearance: none;
  width: 100%;
  min-width: 0;
  text-align: left;
  padding: 8px 7px;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
  color: var(--k21-text-muted, #9bc3e4);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k21-sku-grade:hover { border-color: var(--k21-accent, #67e8f9); color: var(--k21-text, #eef8ff); }
.k21-sku-grade[aria-checked="true"] {
  background: rgba(103, 232, 249, 0.16);
  border-color: var(--k21-accent, #67e8f9);
  color: var(--k21-text, #eef8ff);
  box-shadow: inset 0 0 0 1px rgba(103, 232, 249, 0.35);
}
.k21-sku-badge {
  position: absolute;
  top: -1px;
  right: -1px;
  padding: 1px 5px;
  background: var(--k21-warn, #facc15);
  color: #06182e;
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 9px;
  font-weight: 800;
}
.k21-sku-grade-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k21-sku-grade-sub { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9.5px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k21-sku-materials { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
.k21-sku-mat {
  appearance: none;
  min-width: 0;
  padding: 5px 6px;
  background: var(--k21-surface, #0e2d54);
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
  color: var(--k21-text-muted, #9bc3e4);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.k21-sku-mat[aria-checked="true"] {
  background: var(--k21-accent, #67e8f9);
  border-color: var(--k21-accent, #67e8f9);
  color: #06182e;
  font-weight: 700;
}
.k21-sku-bom {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28));
  background: var(--k21-surface-deep, #071930);
  margin-bottom: 10px;
}
.k21-sku-bom-cell { padding: 6px 7px; min-width: 0; border-right: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.22)); }
.k21-sku-bom-cell:last-child { border-right: 0; }
.k21-sku-bom-k { display: block; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k21-text-muted, #9bc3e4); }
.k21-sku-bom-v { display: block; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k21-accent, #67e8f9); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k21-sku-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k21-sku-cta {
  appearance: none;
  flex: 1 1 auto;
  border: 1px solid var(--k21-accent, #67e8f9);
  background: linear-gradient(90deg, rgba(103, 232, 249, 0.25), rgba(14, 45, 84, 0.95));
  color: var(--k21-text, #eef8ff);
  padding: 9px 12px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
}
.k21-sku-cta:hover { background: rgba(103, 232, 249, 0.34); }
.k21-sku-note { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-warn, #facc15); white-space: nowrap; flex-shrink: 0; }
.k21-sku-root button:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
@media (max-width: 390px) {
  .k21-sku-root { padding: 11px; }
  .k21-sku-price { font-size: 19px; }
  .k21-sku-mat { font-size: 9.5px; padding: 5px 4px; }
  .k21-sku-foot { flex-direction: column; align-items: stretch; }
  .k21-sku-note { text-align: center; }
}
@media (prefers-reduced-motion: reduce) {
  .k21-sku-root *,
  .k21-sku-root *::before,
  .k21-sku-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

const DEFAULT_GRADE: GradeSpec = {
  key: 'batch',
  name: '量产件',
  sub: '20 件精密批',
  base: 3680,
  unit: '含三坐标检定 · 20 件批',
  tol: '±0.008 mm',
  ra: 'Ra 0.8 μm',
  lead: '5 工作日',
  recommended: true,
};

const DEFAULT_MAT: MaterialSpec = { key: 'al6061', label: '6061 铝', deltaLabel: '×1.0', delta: 0 };

export function PricingSkuCard({
  initialGrade = 'batch',
  initialMaterial = 'al6061',
  className = '',
  onQuoteDispatch,
}: PricingSkuCardProps = {}) {
  const [gradeKey, setGradeKey] = useState<MachiningGradeKey>(initialGrade);
  const [matKey, setMatKey] = useState<MaterialKey>(initialMaterial);
  const [dispatchNote, setDispatchNote] = useState<{ seq: number; matLabel: string } | null>(null);

  const activeGrade = GRADES.find((g) => g.key === gradeKey) ?? DEFAULT_GRADE;
  const activeMat = MATERIALS.find((m) => m.key === matKey) ?? DEFAULT_MAT;
  const total = activeGrade.base + activeMat.delta;

  const handleDispatch = () => {
    const nextSeq = (dispatchNote?.seq ?? 0) + 1;
    setDispatchNote({ seq: nextSeq, matLabel: activeMat.label });
    onQuoteDispatch?.({ grade: activeGrade.key, material: activeMat.key, totalRmb: total });
  };

  return (
    <div className={`k21-sku-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k21-sku-top">
        <div className="k21-sku-head">
          <div className="k21-sku-kicker">BOM-QUOTE · DIN 7168</div>
          <h3 className="k21-sku-title">五轴 CNC 精密加工报价</h3>
        </div>
        <div className="k21-sku-price-box" aria-live="polite">
          <div className="k21-sku-price">¥{total.toLocaleString('en-US')}</div>
          <div className="k21-sku-price-unit">{activeGrade.unit}</div>
        </div>
      </div>

      <div className="k21-sku-section-label">加工等级 GRADE</div>
      <div className="k21-sku-grades" role="radiogroup" aria-label="CNC 加工等级">
        {GRADES.map((g) => (
          <button
            key={g.key}
            type="button"
            className="k21-sku-grade"
            role="radio"
            aria-checked={gradeKey === g.key}
            onClick={() => setGradeKey(g.key)}
          >
            {g.recommended && <span className="k21-sku-badge">推荐</span>}
            <span className="k21-sku-grade-name">{g.name}</span>
            <span className="k21-sku-grade-sub">{g.sub}</span>
          </button>
        ))}
      </div>

      <div className="k21-sku-section-label">坯料材质 MATERIAL</div>
      <div className="k21-sku-materials" role="radiogroup" aria-label="金属坯料材质">
        {MATERIALS.map((m) => (
          <button
            key={m.key}
            type="button"
            className="k21-sku-mat"
            role="radio"
            aria-checked={matKey === m.key}
            onClick={() => setMatKey(m.key)}
          >
            <span>{m.label}</span>
            <span>{m.deltaLabel}</span>
          </button>
        ))}
      </div>

      <div className="k21-sku-bom">
        <div className="k21-sku-bom-cell">
          <span className="k21-sku-bom-k">尺寸公差</span>
          <span className="k21-sku-bom-v">{activeGrade.tol}</span>
        </div>
        <div className="k21-sku-bom-cell">
          <span className="k21-sku-bom-k">表面粗糙度</span>
          <span className="k21-sku-bom-v">{activeGrade.ra}</span>
        </div>
        <div className="k21-sku-bom-cell">
          <span className="k21-sku-bom-k">交付周期</span>
          <span className="k21-sku-bom-v">{activeGrade.lead}</span>
        </div>
      </div>

      <div className="k21-sku-foot">
        <button type="button" className="k21-sku-cta" onClick={handleDispatch}>
          生成工艺报价单
        </button>
        <span className="k21-sku-note" aria-live="polite">
          {dispatchNote ? `已签发 #Q${String(dispatchNote.seq).padStart(2, '0')} · ${dispatchNote.matLabel}` : '待签发 BOM'}
        </span>
      </div>
    </div>
  );
}

export default PricingSkuCard;
