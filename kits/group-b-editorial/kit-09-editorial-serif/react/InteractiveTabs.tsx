import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface EditorialTabItem {
  id: string;
  num: string;
  label: string;
  heading: string;
  body: string;
  folio: string;
  quote: string;
  author: string;
}

export interface InteractiveTabsProps {
  kickerLeft?: string;
  kickerRight?: string;
  tabs?: EditorialTabItem[];
  defaultTabId?: string;
  onTabChange?: (tab: EditorialTabItem) => void;
  className?: string;
}

const DEFAULT_TABS: EditorialTabItem[] = [
  {
    id: 'foreword',
    num: '01',
    label: '卷首语',
    heading: '在喧嚣的季度里重写慢读',
    body: '第九期《帷幕志》回归纸面节奏，用宽裕的栏距与手写体注脚记录织物与身体之间克制的距离，让翻页成为一种有重量的仪式。',
    folio: 'P. 006 — 主编手记 · 林砚秋',
    quote: '每一寸留白，都是为下一次目光停驻预留的呼吸。',
    author: '— 编者案 · 巴黎印厂',
  },
  {
    id: 'craft',
    num: '02',
    label: '工艺志',
    heading: '十二道蒸汽定型褶皱手稿',
    body: '从牛皮纸风琴模具到低温蒸汽压褶，工坊匠人以毫米为单位校准真丝斜裁的弧度，使裙摆在行走间呈现建筑立面般的光影。',
    folio: 'P. 048 — 工坊档案 · ATELIER IV',
    quote: '褶皱不是布料的妥协，而是光线停留的阶梯。',
    author: '— 首席打版师 · C. Laurent',
  },
  {
    id: 'dialogue',
    num: '03',
    label: '对谈录',
    heading: '与三位独立出版人的午后长谈',
    body: '当影像流以秒计价，我们邀请苏黎世、东京与上海的三位艺术书设计总监，讨论棉纸触感、专色酒红油墨与纸媒收藏价值。',
    folio: 'P. 094 — 圆桌纪实 · 7,200 字',
    quote: '好刊物不会在阅读结束时合上，它会留在书架上继续发声。',
    author: '— 特约客座编辑 · 周明远',
  },
  {
    id: 'colophon',
    num: '04',
    label: '尾注',
    heading: '印制纸张与专色油墨索引',
    body: '内文采用 140gsm 暖白无酸棉纸与 300gsm 压纹护封，全部采用植物基炭黑与 Pantone 1955 定制酒红专色印制，限量 500 册。',
    folio: 'P. 182 — 版权页 · COLOPHON',
    quote: '纸页会随岁月微黄，但油墨的克制神采恒久如新。',
    author: '— 印艺监制 · VÉLOUR PRESS',
  },
];

const STYLES = `
.k09-tab-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 18px;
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
.k09-tab-root,
.k09-tab-root *,
.k09-tab-root *::before,
.k09-tab-root *::after {
  box-sizing: border-box;
}
.k09-tab-kicker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k09-muted, #635850);
}
.k09-tab-list {
  position: relative;
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
}
.k09-tab-btn {
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--k09-muted, #635850);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  padding: 10px 4px;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-tab-btn:hover {
  color: var(--k09-text, #1c1714);
}
.k09-tab-btn[aria-selected='true'] {
  color: var(--k09-accent, #8c1d2c);
  font-weight: 700;
}
.k09-tab-idx {
  font-family: var(--k09-font-mono, monospace);
  font-size: 9.5px;
  opacity: 0.72;
}
.k09-tab-bar {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  background-color: var(--k09-accent, #8c1d2c);
  pointer-events: none;
  transition: transform 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    width 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-tab-panel {
  padding-top: 14px;
  animation: k09-tab-reveal 0.28s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-tab-panel[hidden] {
  display: none;
}
@keyframes k09-tab-reveal {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
.k09-tab-spread {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
  gap: 14px;
  align-items: start;
}
.k09-tab-heading {
  margin: 0 0 6px;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 16.5px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
  line-height: 1.3;
}
.k09-tab-body {
  margin: 0 0 10px;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--k09-text, #1c1714);
}
.k09-tab-folio {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  color: var(--k09-muted, #635850);
  letter-spacing: 0.06em;
}
.k09-tab-pull {
  border-left: 1px solid var(--k09-border, #dfd7ca);
  padding-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k09-tab-glyph {
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', serif);
  font-size: 28px;
  line-height: 0.7;
  color: var(--k09-accent, #8c1d2c);
}
.k09-tab-quote {
  margin: 0;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--k09-accent, #8c1d2c);
}
.k09-tab-author {
  font-size: 10.5px;
  color: var(--k09-muted, #635850);
}
.k09-tab-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: -2px;
}
@container (max-width: 410px) {
  .k09-tab-idx { display: none; }
  .k09-tab-btn { font-size: 12px; padding: 9px 2px; }
  .k09-tab-spread { grid-template-columns: 1fr; gap: 10px; }
  .k09-tab-pull {
    border-left: 2px solid var(--k09-accent, #8c1d2c);
    padding-left: 10px;
  }
}
@media (max-width: 440px) {
  .k09-tab-root { padding: 13px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-tab-root,
  .k09-tab-root *,
  .k09-tab-root *::before,
  .k09-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function InteractiveTabs({
  kickerLeft = 'FOLIO CONTENTS · 卷目分栏',
  kickerRight = 'AUTUMN NO. 09',
  tabs = DEFAULT_TABS,
  defaultTabId,
  onTabChange,
  className,
}: InteractiveTabsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeTabs = tabs.length > 0 ? tabs : DEFAULT_TABS;
  const initIdx = Math.max(
    0,
    safeTabs.findIndex((t) => t.id === defaultTabId)
  );
  const [activeIdx, setActiveIdx] = useState(initIdx);
  const [barRect, setBarRect] = useState({ x: 0, w: 0 });

  const listRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef(0);

  const clampedIdx = Number.isFinite(activeIdx)
    ? Math.min(Math.max(0, Math.trunc(activeIdx)), safeTabs.length - 1)
    : 0;

  const measureBar = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (!btn) return;
    setBarRect({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, [clampedIdx]);

  const scheduleMeasure = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      measureBar();
    });
  }, [measureBar]);

  useLayoutEffect(() => {
    measureBar();
  }, [measureBar, safeTabs.length]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(list);
    }
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [scheduleMeasure]);

  const activate = (idx: number, shouldFocus: boolean) => {
    const next = (idx + safeTabs.length) % safeTabs.length;
    setActiveIdx(next);
    const chosen = safeTabs[next];
    if (chosen && onTabChange) onTabChange(chosen);
    if (shouldFocus) {
      btnRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      activate(clampedIdx + 1, true);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      activate(clampedIdx - 1, true);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      activate(0, true);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      activate(safeTabs.length - 1, true);
    }
  };

  return (
    <div className={className ? `k09-tab-root ${className}` : 'k09-tab-root'}>
      <style>{STYLES}</style>
      <div className="k09-tab-kicker">
        <span>{kickerLeft}</span>
        <span>{kickerRight}</span>
      </div>

      <div className="k09-tab-list" role="tablist" aria-label="杂志卷目" ref={listRef}>
        {safeTabs.map((tab, idx) => {
          const isSelected = idx === clampedIdx;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${idx}`}
              aria-controls={`${uid}-panel-${idx}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className="k09-tab-btn"
              onClick={() => activate(idx, false)}
              onKeyDown={handleKeyDown}
            >
              <span className="k09-tab-idx">{tab.num}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
        <span
          className="k09-tab-bar"
          aria-hidden="true"
          style={{
            width: `${barRect.w}px`,
            transform: `translate3d(${barRect.x}px, 0, 0)`,
          }}
        />
      </div>

      {safeTabs.map((tab, idx) => (
        <section
          key={tab.id}
          role="tabpanel"
          id={`${uid}-panel-${idx}`}
          aria-labelledby={`${uid}-tab-${idx}`}
          className="k09-tab-panel"
          hidden={idx !== clampedIdx}
        >
          <div className="k09-tab-spread">
            <div>
              <h3 className="k09-tab-heading">{tab.heading}</h3>
              <p className="k09-tab-body">{tab.body}</p>
              <div className="k09-tab-folio">{tab.folio}</div>
            </div>
            <div className="k09-tab-pull">
              <span className="k09-tab-glyph" aria-hidden="true">
                “
              </span>
              <p className="k09-tab-quote">{tab.quote}</p>
              <span className="k09-tab-author">{tab.author}</span>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

export default InteractiveTabs;
