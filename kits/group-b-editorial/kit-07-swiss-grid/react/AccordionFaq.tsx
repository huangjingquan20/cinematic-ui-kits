import React, { useId, useState } from 'react';

export interface SwissFaqItem {
  id: string;
  num: string;
  specCode: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  className?: string;
  title?: string;
  items?: SwissFaqItem[];
  defaultOpenIds?: string[];
  allowMultiple?: boolean;
}

const DEFAULT_ITEMS: SwissFaqItem[] = [
  {
    id: 'modulus',
    num: '01',
    specCode: 'SPEC-A1',
    question: '苏黎世网格模数如何换算至数字界面？',
    answer: '所有栅格、间距与边框均以 8px 建筑基准模数及 1px 坐标线构建，数据列统一采用等宽表格数字（tabular-nums），确保多列排版零偏移。',
  },
  {
    id: 'binding',
    num: '02',
    specCode: 'SPEC-B2',
    question: '年展典藏图录采用何种装帧与编号工艺？',
    answer: '典藏版选用 135g 瑞士无酸冷白哑粉纸与裸脊锁线工艺，每册扉页均带独立钢印编号及信号红坐标检验签章。',
  },
  {
    id: 'offline',
    num: '03',
    specCode: 'SPEC-C3',
    question: '双版本源码是否支持离线静态集成与键盘访问？',
    answer: '原生版本零构建、零外部 CDN 与外链图片依赖，所有组件支持清晰焦点环、键盘导航及 prefers-reduced-motion 减弱动态偏好。',
  },
  {
    id: 'tour',
    num: '04',
    specCode: 'SPEC-D4',
    question: '如何预约精密造物工作室现场导览？',
    answer: '展期每周二至周日 10:00–18:00 开放预约，现场提供 1:20 建筑立面原稿观摩与游标刻度仪互动演示，每场限 16 人。',
  },
];

const STYLES = `
.k07-acc-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-accent: #e11d2e;
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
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
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-acc-stage, .k07-acc-stage *, .k07-acc-stage *::before, .k07-acc-stage *::after { box-sizing: border-box; }
.k07-acc-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: -2px; }
.k07-acc-box { background: var(--k07-surface); border: 1px solid var(--k07-border); }
.k07-acc-head { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-bottom: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); }
.k07-acc-active-tag { color: var(--k07-accent); font-weight: 700; }
.k07-acc-item { border-bottom: 1px solid var(--k07-border); }
.k07-acc-item:last-child { border-bottom: 0; }
.k07-acc-trigger { position: relative; width: 100%; appearance: none; border: 0; background: var(--k07-surface); color: var(--k07-text); padding: 11px 12px 11px 14px; text-align: left; cursor: pointer; display: flex; align-items: center; gap: 10px; transition: background-color 160ms var(--k07-ease); }
.k07-acc-trigger::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--k07-accent); transform: scaleY(0); transform-origin: center top; transition: transform 200ms var(--k07-ease); }
.k07-acc-trigger:hover { background: var(--k07-bg); }
.k07-acc-item.k07-is-open .k07-acc-trigger::before { transform: scaleY(1); }
.k07-acc-num { font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 11px; font-weight: 700; color: var(--k07-muted); flex-shrink: 0; transition: color 180ms var(--k07-ease); }
.k07-acc-item.k07-is-open .k07-acc-num { color: var(--k07-accent); }
.k07-acc-q { flex: 1 1 auto; font-size: 13px; font-weight: 600; color: var(--k07-text); }
.k07-acc-icon-box { width: 24px; height: 24px; border: 1px solid var(--k07-border); display: inline-flex; align-items: center; justify-content: center; color: var(--k07-text); flex-shrink: 0; transition: border-color 180ms var(--k07-ease), color 180ms var(--k07-ease); }
.k07-acc-item.k07-is-open .k07-acc-icon-box { border-color: var(--k07-accent); color: var(--k07-accent); }
.k07-acc-plus { width: 12px; height: 12px; transition: transform 220ms var(--k07-ease); }
.k07-acc-item.k07-is-open .k07-acc-plus { transform: rotate(45deg); }
.k07-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms var(--k07-ease); }
.k07-acc-item.k07-is-open .k07-acc-panel { grid-template-rows: 1fr; }
.k07-acc-body { overflow: hidden; }
.k07-acc-content { padding: 0 14px 12px 38px; font-size: 12px; color: var(--k07-muted); line-height: 1.6; opacity: 0; transition: opacity 200ms var(--k07-ease); }
.k07-acc-item.k07-is-open .k07-acc-content { opacity: 1; }
.k07-acc-spec-tag { display: inline-block; margin-bottom: 4px; font-family: var(--k07-font-mono); font-size: 9px; letter-spacing: 0.08em; color: var(--k07-accent); font-weight: 700; }
.k07-acc-content p { margin: 0; }
@media (prefers-reduced-motion: reduce) {
  .k07-acc-stage, .k07-acc-stage *, .k07-acc-stage *::before, .k07-acc-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function AccordionFaq({
  className = '',
  title = 'SPECIFICATION FAQ · INDEX 01–04',
  items = DEFAULT_ITEMS,
  defaultOpenIds,
  allowMultiple = false,
}: AccordionFaqProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const uid = useId();
  const [openIds, setOpenIds] = useState<string[]>(
    defaultOpenIds !== undefined ? defaultOpenIds : [safeItems[0].id]
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (exists) return prev.filter((item) => item !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  const openNums = safeItems.filter((item) => openIds.includes(item.id)).map((item) => item.num);

  return (
    <div className={['k07-root', 'k07-acc-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k07-acc-box" aria-label="建筑规范折叠索引">
        <header className="k07-acc-head">
          <span>{title}</span>
          <span className="k07-acc-active-tag">
            OPEN: {openNums.length > 0 ? openNums.join(', ') : 'NONE'}
          </span>
        </header>

        {safeItems.map((item) => {
          const isOpen = openIds.includes(item.id);
          const btnId = `${uid}-btn-${item.id}`;
          const panelId = `${uid}-panel-${item.id}`;
          return (
            <div key={item.id} className={isOpen ? 'k07-acc-item k07-is-open' : 'k07-acc-item'}>
              <button
                id={btnId}
                type="button"
                className="k07-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                <span className="k07-acc-num">{item.num}</span>
                <span className="k07-acc-q">{item.question}</span>
                <span className="k07-acc-icon-box" aria-hidden="true">
                  <svg className="k07-acc-plus" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1.5V10.5M1.5 6H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  </svg>
                </span>
              </button>
              <div
                id={panelId}
                className="k07-acc-panel"
                role="region"
                aria-labelledby={btnId}
                aria-hidden={!isOpen}
              >
                <div className="k07-acc-body">
                  <div className="k07-acc-content">
                    <span className="k07-acc-spec-tag">{item.specCode}</span>
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default AccordionFaq;
