import React, { useId, useState } from 'react';

export interface AccordionDossierItem {
  id: string;
  numeral: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: AccordionDossierItem[];
  defaultOpenId?: string | null;
  allowMultiple?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: AccordionDossierItem[] = [
  {
    id: 'delivery',
    numeral: 'I',
    question: '定制镌刻与交付周期需要多久？',
    answer: '每枚曜金典藏腕表均在日内瓦工坊完成独立编号、底盖手工铭文镌刻与六方位精密校时，标准定制周期为 6 至 8 周，并由私人礼宾专程递送。',
  },
  {
    id: 'care',
    numeral: 'II',
    question: '18K 鎏金表壳与曜石珐琅如何日常养护？',
    answer: '建议使用随附超细丝绒拭布轻拭表壳光泽，避免接触强磁环境与香水喷雾；工坊为藏家提供每两年一次免费超声洁净与密封圈焕新。',
  },
  {
    id: 'salon',
    numeral: 'III',
    question: '私人沙龙品鉴如何预约专属配额？',
    answer: '点击页面「预约私人品鉴」并选择心仪机芯版本后，专属顾问将在 24 小时内致电确认巴黎芳登广场或上海外滩私享沙龙档期。',
  },
  {
    id: 'warranty',
    numeral: 'IV',
    question: '终身机芯保修包含哪些传承礼遇？',
    answer: '凭日内瓦金箔典藏证书，首任及继承藏家均可享机芯终身原厂维护、官方溯源档案登记以及年度高定新品优先品鉴权。',
  },
];

const STYLES = `
.k08-acc-stage {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-acc-stage, .k08-acc-stage *, .k08-acc-stage *::before, .k08-acc-stage *::after { box-sizing: border-box; }
.k08-acc-stage :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: -2px; }
.k08-accordion { background: linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.54), inset 0 0 0 1px rgba(212, 175, 55, 0.14); overflow: hidden; }
.k08-acc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-bottom: 1px solid rgba(212, 175, 55, 0.18); }
.k08-acc-kicker { font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--k08-accent); font-weight: 600; }
.k08-acc-mark { font-family: var(--k08-font-serif); font-size: 10px; letter-spacing: 0.12em; color: var(--k08-muted); }
.k08-acc-item { border-bottom: 1px solid rgba(212, 175, 55, 0.14); }
.k08-acc-item:last-child { border-bottom: 0; }
.k08-acc-trigger { width: 100%; appearance: none; border: 0; background: transparent; color: var(--k08-text); padding: 12px 16px; text-align: left; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: background-color 320ms var(--k08-ease); }
.k08-acc-trigger:hover { background: rgba(212, 175, 55, 0.06); }
.k08-acc-roman { width: 24px; font-family: var(--k08-font-serif); font-size: 12px; letter-spacing: 0.08em; color: var(--k08-muted); flex-shrink: 0; transition: color 340ms var(--k08-ease); }
.k08-acc-item.k08-is-open .k08-acc-roman { color: var(--k08-gold-soft); }
.k08-acc-question { flex: 1 1 auto; font-family: var(--k08-font-serif); font-size: 13px; letter-spacing: 0.03em; color: var(--k08-text); transition: color 340ms var(--k08-ease); }
.k08-acc-item.k08-is-open .k08-acc-question { color: var(--k08-gold-soft); }
.k08-acc-diamond { width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; color: var(--k08-accent); flex-shrink: 0; }
.k08-acc-chevron { width: 16px; height: 16px; transition: transform 380ms var(--k08-ease); }
.k08-acc-item.k08-is-open .k08-acc-chevron { transform: rotate(180deg); }
.k08-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 380ms var(--k08-ease); }
.k08-acc-item.k08-is-open .k08-acc-panel { grid-template-rows: 1fr; }
.k08-acc-body { overflow: hidden; }
.k08-acc-answer { margin: 0; padding: 0 18px 14px 52px; font-size: 12px; line-height: 1.65; color: var(--k08-muted); opacity: 0; transition: opacity 320ms var(--k08-ease); }
.k08-acc-item.k08-is-open .k08-acc-answer { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .k08-acc-stage, .k08-acc-stage *, .k08-acc-stage *::before, .k08-acc-stage *::after { transition-duration: 0.01ms !important; }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultOpenId,
  allowMultiple = false,
  className = '',
}: AccordionFaqProps): React.ReactElement {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const uid = useId();
  const initial =
    defaultOpenId === null
      ? []
      : [defaultOpenId !== undefined ? defaultOpenId : safeItems[0].id];
  const [openIds, setOpenIds] = useState<string[]>(initial);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div className={['k08-stage', 'k08-acc-stage', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section className="k08-accordion" aria-label="私人礼宾与养护典籍">
        <header className="k08-acc-head">
          <span className="k08-acc-kicker">PRIVATE CONCIERGE · 私人礼宾与养护典籍</span>
          <span className="k08-acc-mark">I – IV</span>
        </header>

        {safeItems.map((item) => {
          const isOpen = openIds.includes(item.id);
          const btnId = `${uid}-b-${item.id}`;
          const panelId = `${uid}-p-${item.id}`;
          return (
            <div key={item.id} className={isOpen ? 'k08-acc-item k08-is-open' : 'k08-acc-item'}>
              <button
                id={btnId}
                type="button"
                className="k08-acc-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
              >
                <span className="k08-acc-roman">{item.numeral}</span>
                <span className="k08-acc-question">{item.question}</span>
                <span className="k08-acc-diamond" aria-hidden="true">
                  <svg className="k08-acc-chevron" viewBox="0 0 18 18" fill="none">
                    <polygon points="9,1 17,9 9,17 1,9" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
                    <path
                      d="M6.2 7.8L9 10.6L11.8 7.8"
                      stroke="#f3df9b"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              <div
                id={panelId}
                className="k08-acc-panel"
                role="region"
                aria-labelledby={btnId}
                aria-hidden={!isOpen}
              >
                <div className="k08-acc-body">
                  <p className="k08-acc-answer">{item.answer}</p>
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
