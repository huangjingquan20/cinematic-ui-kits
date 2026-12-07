import { useState } from 'react';

export interface AcrylicReviewItem {
  quote: string;
  author: string;
}

export interface MarqueeWallProps {
  title?: string;
  swatches?: string[];
  reviews?: AcrylicReviewItem[];
  defaultPaused?: boolean;
  className?: string;
}

const DEFAULT_SWATCHES: string[] = [
  'PMMA-CAST 8MM',
  'RA 0.8μM SATIN',
  'CNC ±0.05MM',
  'UV-STABLE 10YR',
];

const DEFAULT_REVIEWS: AcrylicReviewItem[] = [
  { quote: '“8mm 倒角边缘在侧光下像一块温润冰砖，展厅灯箱零炫光。”', author: '林致远 · 建筑照明总监' },
  { quote: '“微珠磨砂不沾指纹，五轴铣槽公差严丝合缝卡进铝框。”', author: '周沐白 · 工业设计主理人' },
  { quote: '“靛蓝激光边在自然光下克制高级，实物比渲染图更有分量。”', author: '陈知微 · 策展空间顾问' },
];

const STYLES = `
.k17-strip-root,
.k17-strip-root *,
.k17-strip-root *::before,
.k17-strip-root *::after {
  box-sizing: border-box;
}
.k17-strip-root {
  width: 100%;
  max-width: 540px;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 14px;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-strip-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-strip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k17-strip-title { font-size: 13px; font-weight: 700; }
.k17-strip-pause {
  appearance: none;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-accent-deep, #3730a3);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-strip-lanes { width: 100%; min-width: 0; }
.k17-strip-lane {
  width: 100%;
  overflow: hidden;
  overflow: clip;
  padding: 4px 0;
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%);
}
.k17-strip-lane + .k17-strip-lane { margin-top: 8px; }
.k17-strip-belt {
  display: flex;
  width: max-content;
  gap: 8px;
  animation: k17-scroll-left 20s linear infinite;
}
.k17-strip-belt-rev { animation: k17-scroll-right 26s linear infinite; }
.k17-strip-lanes:hover .k17-strip-belt,
.k17-strip-lanes:focus-within .k17-strip-belt,
.k17-strip-root[data-k17-paused="1"] .k17-strip-belt {
  animation-play-state: paused;
}
.k17-strip-group {
  display: flex;
  align-items: stretch;
  gap: 8px;
  flex-shrink: 0;
}
.k17-strip-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--k17-text, #182234);
  white-space: nowrap;
}
.k17-strip-pin {
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--k17-accent, #4f46e5);
}
.k17-strip-review {
  width: 210px;
  padding: 9px 11px;
  border-radius: 10px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 3px rgba(24, 34, 52, 0.08);
  flex-shrink: 0;
}
.k17-strip-quote {
  font-size: 11px;
  line-height: 1.45;
  color: var(--k17-text, #182234);
  margin-bottom: 5px;
}
.k17-strip-author {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  color: var(--k17-cyan-etch, #0c627a);
}
@keyframes k17-scroll-left {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes k17-scroll-right {
  from { transform: translateX(-50%); }
  to { transform: translateX(0); }
}
.k17-strip-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k17-strip-lane {
    overflow-x: auto;
    mask-image: none;
    -webkit-mask-image: none;
  }
  .k17-strip-belt,
  .k17-strip-belt-rev {
    animation: none !important;
    width: auto;
  }
  .k17-strip-group[aria-hidden="true"] {
    display: none;
  }
}
`;

export function MarqueeWall({
  title = '磨砂亚克力材质铭片与设计师口碑',
  swatches = DEFAULT_SWATCHES,
  reviews = DEFAULT_REVIEWS,
  defaultPaused = false,
  className,
}: MarqueeWallProps) {
  const [paused, setPaused] = useState<boolean>(defaultPaused);
  const safeSwatches = swatches.length > 0 ? swatches : DEFAULT_SWATCHES;
  const safeReviews = reviews.length > 0 ? reviews : DEFAULT_REVIEWS;

  return (
    <div
      className={className ? `k17-strip-root ${className}` : 'k17-strip-root'}
      data-k17-paused={paused ? '1' : '0'}
    >
      <style>{STYLES}</style>
      <div className="k17-strip-head">
        <span className="k17-strip-title">{title}</span>
        <button
          type="button"
          className="k17-strip-pause"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? '恢复滚动' : '暂停滚动'}
        </button>
      </div>

      <div className="k17-strip-lanes">
        <div className="k17-strip-lane">
          <div className="k17-strip-belt">
            <div className="k17-strip-group">
              {safeSwatches.map((text, idx) => (
                <span key={`a-${idx}`} className="k17-strip-swatch">
                  <span className="k17-strip-pin" aria-hidden="true" />
                  {text}
                </span>
              ))}
            </div>
            <div className="k17-strip-group" aria-hidden="true">
              {safeSwatches.map((text, idx) => (
                <span key={`b-${idx}`} className="k17-strip-swatch">
                  <span className="k17-strip-pin" />
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="k17-strip-lane">
          <div className="k17-strip-belt k17-strip-belt-rev">
            <div className="k17-strip-group">
              {safeReviews.map((item, idx) => (
                <article key={`ra-${idx}`} className="k17-strip-review">
                  <div className="k17-strip-quote">{item.quote}</div>
                  <div className="k17-strip-author">{item.author}</div>
                </article>
              ))}
            </div>
            <div className="k17-strip-group" aria-hidden="true">
              {safeReviews.map((item, idx) => (
                <article key={`rb-${idx}`} className="k17-strip-review">
                  <div className="k17-strip-quote">{item.quote}</div>
                  <div className="k17-strip-author">{item.author}</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarqueeWall;
