import { useId, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface FeatureCardProps {
  readonly referenceCode?: string;
  readonly latinTitle?: string;
  readonly title?: string;
  readonly description?: string;
  readonly defaultUvMode?: boolean;
  readonly className?: string;
}

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const STYLES = `
.k24-illum-root,
.k24-illum-root *,
.k24-illum-root *::before,
.k24-illum-root *::after {
  box-sizing: border-box;
}
.k24-illum-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 16px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(circle 190px at var(--k24-cx, 28%) var(--k24-cy, 30%), rgba(196, 154, 56, 0.28), transparent 68%),
    radial-gradient(ellipse at 92% 90%, rgba(180, 146, 88, 0.2), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 16px 32px -18px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k24-illum-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 11px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
}
.k24-illum-ref {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k24-gold-ink, #75520e);
}
.k24-illum-toggle {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k24-lapis, #243b6b);
  background-color: var(--k24-surface, #f8f0dc);
  color: var(--k24-lapis, #243b6b);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}
.k24-illum-toggle[aria-pressed="true"] {
  background-color: var(--k24-lapis, #243b6b);
  color: #ffffff;
}
.k24-illum-toggle:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-illum-grid {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.k24-illum-miniature {
  width: 128px;
  height: 136px;
  margin: 0 auto;
  padding: 6px;
  border-radius: 4px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1.5px solid var(--k24-gold-ink, #75520e);
  box-shadow: inset 0 0 0 2px rgba(196, 154, 56, 0.35);
  display: grid;
  place-items: center;
}
.k24-illum-body {
  min-width: 0;
}
.k24-illum-latin {
  font-family: var(--k24-font-serif, Palatino, Georgia, serif);
  font-style: italic;
  font-size: 11.5px;
  color: var(--k24-accent, #8f251b);
  margin-bottom: 3px;
}
.k24-illum-title {
  margin: 0 0 6px;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 16.5px;
  line-height: 1.3;
  color: var(--k24-text, #231a12);
}
.k24-illum-copy {
  margin: 0 0 10px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--k24-muted, #574636);
}
.k24-illum-marginalia {
  padding: 8px 10px;
  border-radius: 3px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px dashed var(--k24-border, #ccb98e);
  border-left: 3px solid var(--k24-lapis, #243b6b);
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--k24-text, #231a12);
}
.k24-illum-root[data-inspect="uv"] .k24-illum-marginalia {
  background-color: #eef1f7;
  border-color: var(--k24-lapis, #243b6b);
  color: var(--k24-lapis, #243b6b);
}
.k24-illum-mtag {
  display: inline-block;
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  margin-right: 6px;
  color: var(--k24-accent, #8f251b);
}
.k24-illum-root[data-inspect="uv"] .k24-illum-mtag {
  color: var(--k24-lapis, #243b6b);
}
@media (max-width: 440px) {
  .k24-illum-root {
    padding: 12px 10px;
  }
  .k24-illum-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .k24-illum-miniature {
    width: 112px;
    height: 118px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-illum-root,
  .k24-illum-root *,
  .k24-illum-root *::before,
  .k24-illum-root *::after {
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
  referenceCode = 'CODEX AUREUS · FOL. 14r',
  latinTitle = 'Incipit Psalterium · 泥金首字母 A',
  title = '青金石藤蔓泥金圣咏开篇叶',
  description = '以阿富汗青金石矿粉敷底，叠覆 23.5K 锤打真金箔与朱砂花蔓，移动光标可见烛光漫射金辉。',
  defaultUvMode = false,
  className = '',
}: FeatureCardProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `k24-gold-foil-${uid}`;
  const [uvMode, setUvMode] = useState<boolean>(defaultUvMode);
  const [candle, setCandle] = useState<{ x: string; y: string }>({ x: '28%', y: '30%' });

  const rootStyle: CssVars = { '--k24-cx': candle.x, '--k24-cy': candle.y };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setCandle({
      x: `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`,
      y: `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`,
    });
  };

  return (
    <div
      className={`k24-codex-root k24-illum-root${className ? ` ${className}` : ''}`}
      data-inspect={uvMode ? 'uv' : 'candle'}
      style={rootStyle}
      onPointerMove={handlePointerMove}
    >
      <style>{STYLES}</style>
      <div className="k24-illum-top">
        <span className="k24-illum-ref">{referenceCode}</span>
        <button
          type="button"
          className="k24-illum-toggle"
          aria-pressed={uvMode}
          onClick={() => setUvMode((v) => !v)}
        >
          {uvMode ? '切回烛光鉴赏' : '紫外考据边注'}
        </button>
      </div>

      <div className="k24-illum-grid">
        <div className="k24-illum-miniature" aria-hidden="true">
          <svg width="112" height="120" viewBox="0 0 112 120" fill="none">
            <defs>
              <linearGradient id={gradId} x1="8" y1="8" x2="104" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#e3c068" />
                <stop offset="50%" stopColor="#c49a38" />
                <stop offset="100%" stopColor="#96701e" />
              </linearGradient>
            </defs>
            <rect x="4" y="4" width="104" height="112" rx="3" fill="#243b6b" stroke={`url(#${gradId})`} strokeWidth="3" />
            <rect x="11" y="11" width="90" height="98" rx="2" fill="none" stroke="#c49a38" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M24 94L56 24l32 70" stroke={`url(#${gradId})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M35 71h42" stroke="#8f251b" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M18 34c8-6 18-6 24 2M70 36c6-8 16-8 24-2M22 86c7-7 16-5 20 2"
              stroke="#f8f0dc"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="56" cy="48" r="5" fill="#8f251b" stroke="#c49a38" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="k24-illum-body">
          <div className="k24-illum-latin">{latinTitle}</div>
          <h3 className="k24-illum-title">{title}</h3>
          <p className="k24-illum-copy">{description}</p>
          <div className="k24-illum-marginalia" role="status" aria-live="polite">
            <span className="k24-illum-mtag">{uvMode ? '紫外显影' : '烛光鉴赏'}</span>
            <span>
              {uvMode
                ? '显现底层银尖笔起稿格线与 1412 年修道院院长拉丁文藏书暗记。'
                : '纸面可见铁胆墨经六百年微氧化形成的深褐光泽与鹅毛笔落锋。'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
