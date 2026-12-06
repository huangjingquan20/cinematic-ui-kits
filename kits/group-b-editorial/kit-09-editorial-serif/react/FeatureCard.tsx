import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface FeatureCardProps {
  kicker?: string;
  heading?: string;
  dropCap?: string;
  prose?: string;
  quote?: string;
  marginNote?: string;
  className?: string;
}

const STYLES = `
.k09-feat-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-feat-root,
.k09-feat-root *,
.k09-feat-root *::before,
.k09-feat-root *::after {
  box-sizing: border-box;
}
.k09-feat-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 14px;
}
.k09-feat-kicker {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k09-accent, #8c1d2c);
  text-transform: uppercase;
}
.k09-feat-plates {
  display: inline-flex;
  gap: 4px;
}
.k09-feat-platebtn {
  appearance: none;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-muted, #635850);
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.06em;
  padding: 3px 7px;
  border-radius: 1px;
  cursor: pointer;
  transition: background-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-feat-platebtn[aria-pressed='true'] {
  background-color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
}
.k09-feat-spread {
  display: grid;
  grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
  gap: 16px;
  align-items: stretch;
}
.k09-feat-figure {
  position: relative;
  padding: 12px;
  background-color: var(--k09-surface, #f3eee6);
  border: 1px solid var(--k09-border, #dfd7ca);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}
.k09-feat-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle 140px at var(--k09-feat-mx, 50%) var(--k09-feat-my, 45%), rgba(255, 253, 249, 0.72), transparent 72%);
  transition: opacity 0.28s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-feat-figure:hover .k09-feat-sheen {
  opacity: 1;
}
.k09-feat-crop {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 4.4;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k09-feat-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.k09-feat-plate-g {
  transition: opacity 0.34s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    transform 0.34s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
  transform-origin: center;
}
.k09-feat-plate-g[data-visible='false'] {
  opacity: 0;
  transform: scale(0.96);
  pointer-events: none;
}
.k09-feat-caption {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--k09-border, #dfd7ca);
  display: flex;
  justify-content: space-between;
  gap: 6px;
  font-family: var(--k09-font-mono, monospace);
  font-size: 9.5px;
  color: var(--k09-muted, #635850);
}
.k09-feat-copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-left: 1px solid var(--k09-border, #dfd7ca);
  padding-left: 14px;
  min-width: 0;
}
.k09-feat-heading {
  margin: 0 0 8px;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 18px;
  line-height: 1.25;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
}
.k09-feat-prose {
  margin: 0 0 10px;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k09-text, #1c1714);
}
.k09-feat-dropcap {
  float: left;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 34px;
  line-height: 0.84;
  font-weight: 700;
  color: var(--k09-accent, #8c1d2c);
  padding: 3px 7px 0 0;
}
.k09-feat-quote {
  margin: 0 0 10px;
  padding: 7px 0;
  border-top: 1px solid var(--k09-border, #dfd7ca);
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 12px;
  line-height: 1.5;
  color: var(--k09-accent, #8c1d2c);
}
.k09-feat-notebtn {
  appearance: none;
  align-self: flex-start;
  border: 0;
  border-bottom: 1px solid var(--k09-accent, #8c1d2c);
  background: transparent;
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 11.5px;
  padding: 2px 0;
  cursor: pointer;
  transition: color 0.2s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-feat-notebtn:hover {
  color: var(--k09-accent, #8c1d2c);
}
.k09-feat-margin {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.28s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-feat-margin[data-open='true'] {
  grid-template-rows: 1fr;
}
.k09-feat-margininner {
  overflow: hidden;
  min-height: 0;
}
.k09-feat-marginbody {
  margin-top: 8px;
  padding: 7px 9px;
  border-left: 2px solid var(--k09-accent, #8c1d2c);
  background-color: var(--k09-surface, #f3eee6);
  font-size: 11px;
  line-height: 1.5;
  color: var(--k09-muted, #635850);
}
.k09-feat-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@container (max-width: 420px) {
  .k09-feat-spread { grid-template-columns: 1fr; gap: 12px; }
  .k09-feat-copy {
    border-left: 0;
    border-top: 1px solid var(--k09-border, #dfd7ca);
    padding-left: 0;
    padding-top: 12px;
  }
  .k09-feat-crop { aspect-ratio: 16 / 10; }
}
@media (max-width: 440px) {
  .k09-feat-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-feat-root,
  .k09-feat-root *,
  .k09-feat-root *::before,
  .k09-feat-root *::after {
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
  kicker = 'LOOKBOOK SPREAD · P. 024',
  heading,
  dropCap = 'V',
  prose = '斜裁真丝在自然垂坠中勾勒出克制的棱角，借由极细锁线与高克重棉纸的肌理对照，呈现秋冬高定系列的静谧张力。',
  quote = '“真正的优雅并非繁复缀饰，而是留白与褶皱之间恰到好处的停顿。”',
  marginNote = '注：本图版取自巴黎玛黑区工坊 1978 年版型原稿，采用酒红专色与哑光棉纸四色叠印复原。',
  className,
}: FeatureCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [plate, setPlate] = useState<'1' | '2'>('1');
  const [noteOpen, setNoteOpen] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 45 });

  const silkId = `${uid}-silk`;
  const ivoryId = `${uid}-ivory`;
  const marginId = `${uid}-margin`;

  const displayHeading =
    heading ?? (plate === '2' ? '立体翻领与比例秩序' : '剪裁中的静默建筑感');

  const handlePointerMove = (ev: PointerEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setSpot({
      x: Number((((ev.clientX - rect.left) / rect.width) * 100).toFixed(1)),
      y: Number((((ev.clientY - rect.top) / rect.height) * 100).toFixed(1)),
    });
  };

  const figureStyle = {
    '--k09-feat-mx': `${spot.x}%`,
    '--k09-feat-my': `${spot.y}%`,
  } as CSSProperties;

  return (
    <div className={className ? `k09-feat-root ${className}` : 'k09-feat-root'}>
      <style>{STYLES}</style>
      <div className="k09-feat-topbar">
        <span className="k09-feat-kicker">{kicker}</span>
        <div className="k09-feat-plates" role="group" aria-label="图版切换">
          <button
            type="button"
            className="k09-feat-platebtn"
            aria-pressed={plate === '1'}
            onClick={() => setPlate('1')}
          >
            PLATE I
          </button>
          <button
            type="button"
            className="k09-feat-platebtn"
            aria-pressed={plate === '2'}
            onClick={() => setPlate('2')}
          >
            PLATE II
          </button>
        </div>
      </div>

      <div className="k09-feat-spread">
        <div
          className="k09-feat-figure"
          style={figureStyle}
          onPointerMove={handlePointerMove}
        >
          <div className="k09-feat-sheen" aria-hidden="true" />
          <div className="k09-feat-crop">
            <svg className="k09-feat-svg" viewBox="0 0 200 220" aria-hidden="true">
              <defs>
                <linearGradient id={silkId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8c1d2c" />
                  <stop offset="52%" stopColor="#b53345" />
                  <stop offset="100%" stopColor="#5d101c" />
                </linearGradient>
                <linearGradient id={ivoryId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fffdf9" />
                  <stop offset="100%" stopColor="#dfd3c2" />
                </linearGradient>
              </defs>
              <g stroke="#635850" strokeWidth="0.9" opacity="0.7">
                <path d="M8 18V8H18 M182 8H192V18 M8 202V212H18 M182 212H192V202" fill="none" />
              </g>
              <rect
                x="18"
                y="18"
                width="164"
                height="184"
                fill={`url(#${ivoryId})`}
                stroke="#dfd7ca"
                strokeWidth="1"
              />
              <g className="k09-feat-plate-g" data-visible={plate === '1' ? 'true' : 'false'}>
                <path
                  d="M100 34 C122 44 148 76 156 178 C134 188 118 176 100 186 C82 176 66 188 44 178 C52 76 78 44 100 34 Z"
                  fill={`url(#${silkId})`}
                />
                <path
                  d="M100 34 C94 84 86 132 76 182"
                  stroke="#faf8f5"
                  strokeWidth="1.2"
                  opacity="0.48"
                  fill="none"
                />
                <path
                  d="M100 34 C108 86 118 134 128 182"
                  stroke="#2d070d"
                  strokeWidth="1.4"
                  opacity="0.4"
                  fill="none"
                />
                <path
                  d="M84 52 C94 96 98 138 100 186"
                  stroke="#faf8f5"
                  strokeWidth="0.9"
                  opacity="0.35"
                  fill="none"
                />
                <circle cx="100" cy="40" r="3.5" fill="#faf8f5" stroke="#8c1d2c" strokeWidth="1.2" />
                <line x1="34" y1="186" x2="166" y2="186" stroke="#1c1714" strokeWidth="0.8" />
              </g>
              <g className="k09-feat-plate-g" data-visible={plate === '2' ? 'true' : 'false'}>
                <path d="M46 168 L74 62 C88 48 112 48 126 62 L154 168 Z" fill="#1c1714" />
                <path
                  d="M74 62 L100 124 L126 62 C110 74 90 74 74 62 Z"
                  fill={`url(#${silkId})`}
                />
                <path
                  d="M58 104 L100 148 L142 104"
                  stroke="#faf8f5"
                  strokeWidth="1.1"
                  fill="none"
                  opacity="0.72"
                />
                <circle cx="100" cy="54" r="10" fill="none" stroke="#8c1d2c" strokeWidth="1.2" />
                <line
                  x1="100"
                  y1="36"
                  x2="100"
                  y2="186"
                  stroke="#8c1d2c"
                  strokeWidth="0.7"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
              </g>
            </svg>
          </div>
          <div className="k09-feat-caption">
            <span>{plate === '2' ? 'FIG. II · 立体翻领结构' : 'FIG. I · 丝绒垂坠廓形'}</span>
            <span>300 GSM</span>
          </div>
        </div>

        <div className="k09-feat-copy">
          <div>
            <h3 className="k09-feat-heading">{displayHeading}</h3>
            <p className="k09-feat-prose">
              <span className="k09-feat-dropcap">{dropCap}</span>
              {prose}
            </p>
            <blockquote className="k09-feat-quote">{quote}</blockquote>
          </div>

          <div>
            <button
              type="button"
              className="k09-feat-notebtn"
              aria-expanded={noteOpen}
              aria-controls={marginId}
              onClick={() => setNoteOpen((prev) => !prev)}
            >
              {noteOpen ? '收起编者批注 —' : '展开编者批注 +'}
            </button>
            <div className="k09-feat-margin" id={marginId} data-open={noteOpen ? 'true' : 'false'}>
              <div className="k09-feat-margininner">
                <div className="k09-feat-marginbody">{marginNote}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
