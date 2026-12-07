import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface PaperGradeOption {
  id: string;
  label: string;
  contrast: number;
  description: string;
}

export interface FeatureCardProps {
  plateCode?: string;
  title?: string;
  grades?: PaperGradeOption[];
  defaultGradeIndex?: number;
  onGradeChange?: (grade: PaperGradeOption, index: number) => void;
}

const DEFAULT_GRADES: PaperGradeOption[] = [
  { id: 'g1', label: '柔和 G1', contrast: 0.84, description: '柔和 1 号滤镜 · 扩展暗部细微纹理' },
  { id: 'g3', label: '标准 G3', contrast: 1.08, description: '标准 3 号滤镜 · 全灰阶过渡与高光保留' },
  { id: 'g5', label: '高反差 G5', contrast: 1.42, description: '高反差 5 号滤镜 · 强化极黑剪影与亮部' },
];

const ZONES = ['ZONE II', 'ZONE III', 'ZONE IV', 'ZONE V', 'ZONE VI', 'ZONE VII', 'ZONE VIII'] as const;

const STYLES = `
.k12-mount-root {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  margin: 0;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  padding: 14px;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-mount-root *, .k12-mount-root *::before, .k12-mount-root *::after {
  box-sizing: border-box;
}
.k12-mount-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  flex-wrap: wrap;
}
.k12-mount-plate {
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-mount-zone {
  padding: 2px 7px;
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.k12-mount-easel {
  position: relative;
  padding: 8px;
  background-color: var(--k12-surface, #fbfbf9);
  border: 1px solid var(--k12-border, #d0d0ca);
  margin-bottom: 10px;
}
.k12-mount-blade {
  position: absolute;
  width: 11px;
  height: 11px;
  border-color: var(--k12-accent, #111111);
  border-style: solid;
  pointer-events: none;
}
.k12-mount-b1 { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
.k12-mount-b2 { top: -1px; right: -1px; border-width: 2px 2px 0 0; }
.k12-mount-b3 { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; }
.k12-mount-b4 { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
.k12-mount-print {
  position: relative;
  width: 100%;
  height: 138px;
  overflow: hidden;
  background-color: #111111;
  cursor: crosshair;
}
.k12-mount-art {
  width: 100%;
  height: 100%;
  display: block;
  filter: contrast(var(--k12-mount-contrast, 1.08));
  transition: filter 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k12-mount-loupe {
  position: absolute;
  left: var(--k12-mount-lx, 54%);
  top: var(--k12-mount-ly, 46%);
  width: 46px;
  height: 46px;
  border: 1.5px solid #fbfbf9;
  box-shadow: 0 0 0 1px #111111, inset 0 0 0 1px #111111;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0.92;
}
.k12-mount-loupe::before, .k12-mount-loupe::after {
  content: '';
  position: absolute;
  background-color: #fbfbf9;
  box-shadow: 0 0 1px #111111;
}
.k12-mount-loupe::before {
  left: 50%;
  top: 10px;
  bottom: 10px;
  width: 1px;
  transform: translateX(-0.5px);
}
.k12-mount-loupe::after {
  top: 50%;
  left: 10px;
  right: 10px;
  height: 1px;
  transform: translateY(-0.5px);
}
.k12-mount-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.k12-mount-caption { min-width: 0; }
.k12-mount-title {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 700;
  color: var(--k12-text, #151514);
}
.k12-mount-desc {
  margin: 0;
  font-size: 11px;
  color: var(--k12-muted, #52524e);
}
.k12-mount-grades {
  display: inline-flex;
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
  flex-wrap: wrap;
}
.k12-mount-grade-btn {
  appearance: none;
  border: none;
  border-right: 1px solid var(--k12-border, #d0d0ca);
  border-radius: 0;
  background-color: transparent;
  color: var(--k12-text, #151514);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  padding: 6px 9px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.k12-mount-grade-btn:last-child { border-right: none; }
.k12-mount-grade-btn:hover { background-color: var(--k12-surface-recessed, #e7e7e2); }
.k12-mount-grade-btn[aria-pressed='true'] {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-mount-grade-btn:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: -2px;
}
@media (max-width: 440px) {
  .k12-mount-root { padding: 10px; }
  .k12-mount-print { height: 122px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-mount-root *, .k12-mount-root *::before, .k12-mount-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

function clampGradeIdx(raw: number | undefined, len: number): number {
  if (len <= 0) return 0;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return Math.min(1, len - 1);
  return Math.min(Math.max(0, Math.trunc(raw)), len - 1);
}

export function FeatureCard({
  plateCode = 'PLATE 07 · SILVER GELATIN',
  title = '柱廊斜光 · 硫酸钡手工印相',
  grades,
  defaultGradeIndex = 1,
  onGradeChange,
}: FeatureCardProps = {}) {
  const safeGrades = grades && grades.length > 0 ? grades : DEFAULT_GRADES;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [gradeIdx, setGradeIdx] = useState(() =>
    clampGradeIdx(defaultGradeIndex, safeGrades.length),
  );
  const [loupe, setLoupe] = useState(() => ({ x: 54, y: 46 }));

  const boundedIdx = Math.min(Math.max(0, gradeIdx), safeGrades.length - 1);
  const activeGrade = safeGrades[boundedIdx] ?? safeGrades[0];
  const safeContrast =
    activeGrade && Number.isFinite(activeGrade.contrast) ? activeGrade.contrast : 1.08;

  const zoneIdx = Math.min(ZONES.length - 1, Math.max(0, Math.floor((loupe.x / 100) * ZONES.length)));
  const zoneLabel = ZONES[zoneIdx] ?? 'ZONE V';
  const dmax = (2.42 - (loupe.x / 100) * 0.28 + boundedIdx * 0.06).toFixed(2);

  const handleSelectGrade = (idx: number) => {
    const clamped = Math.min(Math.max(0, idx), safeGrades.length - 1);
    setGradeIdx(clamped);
    const chosen = safeGrades[clamped];
    if (chosen) onGradeChange?.(chosen, clamped);
  };

  const handleMove = (ev: PointerEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(8, Math.min(92, ((ev.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(14, Math.min(86, ((ev.clientY - rect.top) / rect.height) * 100));
    setLoupe({ x, y });
  };

  const rootStyle = {
    '--k12-mount-lx': `${loupe.x.toFixed(1)}%`,
    '--k12-mount-ly': `${loupe.y.toFixed(1)}%`,
    '--k12-mount-contrast': String(safeContrast),
  } as CSSProperties;

  const skyId = `k12-sky-${uid}`;
  const beamId = `k12-beam-${uid}`;

  return (
    <figure className="k12-mount-root" style={rootStyle}>
      <style>{STYLES}</style>
      <div className="k12-mount-meta">
        <span className="k12-mount-plate">{plateCode}</span>
        <span className="k12-mount-zone" aria-live="polite">
          {zoneLabel} · D-MAX {dmax}
        </span>
      </div>

      <div className="k12-mount-easel">
        <span className="k12-mount-blade k12-mount-b1" aria-hidden="true" />
        <span className="k12-mount-blade k12-mount-b2" aria-hidden="true" />
        <span className="k12-mount-blade k12-mount-b3" aria-hidden="true" />
        <span className="k12-mount-blade k12-mount-b4" aria-hidden="true" />

        <div
          className="k12-mount-print"
          onPointerMove={handleMove}
          onPointerLeave={() => setLoupe({ x: 54, y: 46 })}
        >
          <svg
            className="k12-mount-art"
            viewBox="0 0 420 150"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={skyId} x1="0" y1="0" x2="420" y2="150" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#141413" />
                <stop offset="48%" stopColor="#4e4e4a" />
                <stop offset="100%" stopColor="#e9e9e3" />
              </linearGradient>
              <linearGradient id={beamId} x1="110" y1="0" x2="360" y2="150" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fbfbf9" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#d2d2cc" stopOpacity="0.18" />
              </linearGradient>
            </defs>
            <rect width="420" height="150" fill={`url(#${skyId})`} />
            <polygon points="150,0 310,0 410,150 210,150" fill={`url(#${beamId})`} />
            <rect x="0" y="0" width="96" height="150" fill="#121211" />
            <rect x="112" y="18" width="28" height="132" fill="#232321" />
            <rect x="140" y="18" width="6" height="132" fill="#ecece6" />
            <rect x="206" y="12" width="24" height="138" fill="#1c1c1a" />
            <rect x="230" y="12" width="7" height="138" fill="#f7f7f3" />
            <polygon points="0,118 420,96 420,150 0,150" fill="#171716" fillOpacity="0.82" />
            <polygon points="146,110 264,104 334,150 184,150" fill="#f4f4f0" fillOpacity="0.88" />
            <circle cx="338" cy="42" r="22" fill="#fbfbf9" fillOpacity="0.92" />
          </svg>
          <div className="k12-mount-loupe" aria-hidden="true" />
        </div>
      </div>

      <figcaption className="k12-mount-footer">
        <div className="k12-mount-caption">
          <h3 className="k12-mount-title">{title}</h3>
          <p className="k12-mount-desc">{activeGrade?.description ?? ''}</p>
        </div>
        <div className="k12-mount-grades" role="group" aria-label="相纸反差号数">
          {safeGrades.map((grade, idx) => (
            <button
              key={grade.id}
              type="button"
              className="k12-mount-grade-btn"
              aria-pressed={idx === boundedIdx}
              onClick={() => handleSelectGrade(idx)}
            >
              {grade.label}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export default FeatureCard;
