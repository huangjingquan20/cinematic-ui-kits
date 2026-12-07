import { useId, useState, type CSSProperties, type PointerEvent } from 'react';

export interface FeatureSpec {
  label: string;
  value: string;
}

export interface FeatureCardProps {
  title?: string;
  verticalTag?: string;
  sealChar?: string;
  description?: string;
  specs?: FeatureSpec[];
  className?: string;
}

const DEFAULT_SPECS: FeatureSpec[] = [
  { label: '克重', value: '42g/m²' },
  { label: '润墨', value: '五色分明' },
  { label: '陈化', value: '三年窖藏' },
];

const STYLES = `
.k19-card-root,
.k19-card-root *,
.k19-card-root *::before,
.k19-card-root *::after {
  box-sizing: border-box;
}
.k19-card-root {
  position: relative;
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 12px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  perspective: 900px;
  overflow: hidden;
}
.k19-card-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-card-plate {
  position: relative;
  z-index: 1;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-radius: var(--k19-radius-md, 4px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
  transform-style: preserve-3d;
  transition: transform 300ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1)),
    box-shadow 300ms ease;
}
.k19-card-bloom {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    240px circle at var(--k19-mx, 50%) var(--k19-my, 35%),
    rgba(28, 25, 23, 0.1),
    rgba(75, 99, 88, 0.06) 42%,
    transparent 72%
  );
  opacity: 0;
  pointer-events: none;
  transition: opacity 280ms ease;
  z-index: 2;
}
.k19-card-plate:hover .k19-card-bloom {
  opacity: 1;
}
.k19-card-art {
  position: relative;
  height: 118px;
  background: linear-gradient(180deg, #f0e8d8 0%, #fbf8f2 100%);
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  overflow: hidden;
}
.k19-card-svg {
  display: block;
  width: 100%;
  height: 100%;
}
.k19-card-vtag {
  position: absolute;
  top: 10px;
  right: 12px;
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 0.18em;
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11px;
  color: var(--k19-ink-mid, #3b3530);
  background: rgba(251, 248, 242, 0.86);
  padding: 5px 4px;
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.18));
  border-radius: 2px;
}
.k19-card-chop {
  position: absolute;
  top: 12px;
  left: 14px;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 13px;
  font-weight: 700;
  border: 1px solid var(--k19-accent-deep, #94251c);
  border-radius: 2px 1px 2px 1.5px;
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.4);
  transform: rotate(-3deg);
}
.k19-card-body {
  position: relative;
  z-index: 3;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k19-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k19-card-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k19-text, #1c1917);
}
.k19-card-stamp-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-accent, #b83227);
  border: 1.5px solid var(--k19-accent, #b83227);
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 200ms ease, color 200ms ease, transform 200ms var(--k19-ease-seal, cubic-bezier(0.34, 1.32, 0.64, 1));
}
.k19-card-stamp-btn[aria-pressed="true"] {
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  transform: rotate(-2deg);
  box-shadow: inset 0 0 0 1px rgba(251, 248, 242, 0.42);
}
.k19-card-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k19-muted, #625950);
}
.k19-card-ledger {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.22));
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  background: rgba(246, 241, 231, 0.45);
}
.k19-card-cell {
  padding: 8px 6px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k19-card-cell + .k19-card-cell {
  border-left: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
}
.k19-card-cell-label {
  font-size: 10.5px;
  color: var(--k19-muted, #625950);
  letter-spacing: 0.08em;
}
.k19-card-cell-val {
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--k19-text, #1c1917);
}
.k19-card-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-card-root *,
  .k19-card-root *::before,
  .k19-card-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k19-card-plate {
    transform: none !important;
  }
}
`;

export function FeatureCard({
  title = '古法净皮四尺宣',
  verticalTag = '泾县古法',
  sealChar = '雅',
  description = '取三年陈檀皮与沙田稻草，百道捞帘晒纸，落墨五色分明，经百年而不脆。',
  specs = DEFAULT_SPECS,
  className = '',
}: FeatureCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-card-${uid}`;
  const farId = `k19-mtn-far-${uid}`;
  const midId = `k19-mtn-mid-${uid}`;
  const nearId = `k19-mtn-near-${uid}`;

  const [stamped, setStamped] = useState(false);
  const [motionState, setMotionState] = useState({ mx: '50%', my: '35%', rotX: 0, rotY: 0 });

  const handleMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nx = rect.width > 0 ? (x / rect.width - 0.5) * 2 : 0;
    const ny = rect.height > 0 ? (y / rect.height - 0.5) * 2 : 0;
    setMotionState({
      mx: `${x.toFixed(1)}px`,
      my: `${y.toFixed(1)}px`,
      rotX: reduceMotion ? 0 : Number((-ny * 3.5).toFixed(2)),
      rotY: reduceMotion ? 0 : Number((nx * 3.5).toFixed(2)),
    });
  };

  const handleLeave = () => {
    setMotionState((prev) => ({ ...prev, rotX: 0, rotY: 0 }));
  };

  const plateStyle = {
    '--k19-mx': motionState.mx,
    '--k19-my': motionState.my,
    transform: `rotateX(${motionState.rotX}deg) rotateY(${motionState.rotY}deg)`,
  } as CSSProperties;

  return (
    <div className={`k19-card-root ${className}`.trim()} data-k19-feature-card="">
      <style>{STYLES}</style>
      <svg className="k19-card-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <article
        className="k19-card-plate"
        style={plateStyle}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div className="k19-card-bloom" aria-hidden="true" />

        <div className="k19-card-art">
          <svg className="k19-card-svg" viewBox="0 0 440 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id={farId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4b6358" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#f6f1e7" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id={midId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2e2925" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#2e2925" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id={nearId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1c1917" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#1c1917" stopOpacity="0.12" />
              </linearGradient>
            </defs>
            <circle cx="310" cy="36" r="18" fill="#b89b6a" fillOpacity="0.22" />
            <path d="M0 92 Q56 44 120 68 T242 50 T358 64 T440 46 L440 120 L0 120 Z" fill={`url(#${farId})`} />
            <path d="M0 104 Q76 58 148 80 T296 58 T440 78 L440 120 L0 120 Z" fill={`url(#${midId})`} />
            <path d="M0 112 Q92 80 184 96 T364 84 L440 94 L440 120 L0 120 Z" fill={`url(#${nearId})`} />
            <path d="M44 120 C52 90 60 66 74 34" stroke="#3b3530" strokeWidth="1.4" fill="none" strokeOpacity="0.65" />
            <path d="M62 68 C78 62 92 56 102 48" stroke="#4b6358" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            <path d="M68 54 C54 48 44 46 34 48" stroke="#4b6358" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M72 42 C86 35 98 34 108 36" stroke="#4b6358" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          </svg>
          <span className="k19-card-chop" aria-hidden="true">
            {sealChar}
          </span>
          <span className="k19-card-vtag">{verticalTag}</span>
        </div>

        <div className="k19-card-body">
          <div className="k19-card-head">
            <h3 className="k19-card-title">{title}</h3>
            <button
              type="button"
              className="k19-card-stamp-btn"
              aria-pressed={stamped}
              onClick={() => setStamped((prev) => !prev)}
            >
              <span>{stamped ? `已赏 · ${sealChar}` : '钤印赏析'}</span>
            </button>
          </div>

          <p className="k19-card-desc">{description}</p>

          <div className="k19-card-ledger" aria-label="工艺规格">
            {specs.map((spec) => (
              <div key={spec.label} className="k19-card-cell">
                <span className="k19-card-cell-label">{spec.label}</span>
                <span className="k19-card-cell-val">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}

export default FeatureCard;
