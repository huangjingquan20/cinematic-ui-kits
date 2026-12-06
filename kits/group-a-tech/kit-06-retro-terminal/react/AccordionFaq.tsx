import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ManPageTopic {
  id: string;
  section: string;
  heading: string;
  body: string;
}

export interface AccordionFaqProps {
  manualHeader?: string;
  topics?: readonly ManPageTopic[];
  defaultExpandedId?: string;
  className?: string;
}

const DEFAULT_TOPICS: readonly ManPageTopic[] = [
  {
    id: 'rs232',
    section: 'TTY(4)',
    heading: '01 :: RS-232 波特率与奇偶校验如何匹配？',
    body: '│ 出厂默认 9600 8N1；拨动机背 SW2 开关即可启用偶校验，最高支持 19200 bps 无流控连续帧传输。'
  },
  {
    id: 'burnin',
    section: 'CRT(7)',
    heading: '02 :: P31 绿磷荧光屏防灼伤保护周期是多少？',
    body: '│ 空闲 15 分钟自动降低阴极束流至 18%，按任意机械键帽在 12ms 内瞬时恢复全亮扫描。'
  },
  {
    id: 'mmu',
    section: 'MEM(2)',
    heading: '03 :: 64KB 扩展内存页如何映射至用户态？',
    body: '│ 0x4000–0xBFFF 共 32KB 空间开放给用户堆，经由 MMU 分页寄存器可热切换四组扩展存储体。'
  },
  {
    id: 'irq',
    section: 'IRQ(8)',
    heading: '04 :: 触发内核中断告警后怎样冷启动自检？',
    body: '│ 在控制台执行 EXEC_BOOT 或长按前面板复位键 2 秒，ROM 自检将在 0.4 秒内完成全部 16 路向量校验。'
  }
];

const MAN_CSS = `
.k06-man-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 13px;
  border-radius: 2px;
  background-color: var(--k06-surface, #0b160c);
  background-image: repeating-linear-gradient(
    0deg,
    rgba(57, 255, 20, 0.032) 0px,
    rgba(57, 255, 20, 0.032) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.7), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-man-root, .k06-man-root *, .k06-man-root *::before, .k06-man-root *::after { box-sizing: border-box; }
.k06-man-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px dashed var(--k06-border, #19381d);
}
.k06-man-title { margin: 0; font-size: 12px; font-weight: 700; color: var(--k06-accent, #39ff14); }
.k06-man-mode {
  appearance: none;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-bg, #050a05);
  color: var(--k06-accent-alt, #ffb000);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
}
.k06-man-mode[aria-pressed="true"] { border-color: var(--k06-accent, #39ff14); color: var(--k06-accent, #39ff14); }
.k06-man-list { display: flex; flex-direction: column; gap: 6px; }
.k06-man-row { background: var(--k06-bg, #050a05); border: 1px solid var(--k06-border, #19381d); }
.k06-man-row[data-open="1"] { border-color: var(--k06-phosphor-dim, #1db954); }
.k06-man-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  padding: 9px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  cursor: pointer;
}
.k06-man-row[data-open="1"] .k06-man-btn { background: var(--k06-surface-2, #102112); color: var(--k06-accent, #39ff14); }
.k06-man-left { display: inline-flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }
.k06-man-glyph { color: var(--k06-accent, #39ff14); flex-shrink: 0; }
.k06-man-q { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-man-sec { font-size: 10px; color: var(--k06-muted, #7ec989); flex-shrink: 0; }
.k06-man-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms linear; }
.k06-man-row[data-open="1"] .k06-man-body { grid-template-rows: 1fr; }
.k06-man-inner { overflow: hidden; min-height: 0; }
.k06-man-copy {
  margin: 0 10px 10px 14px;
  padding: 4px 0 4px 10px;
  border-left: 2px solid var(--k06-border, #19381d);
  font-size: 11px;
  line-height: 1.55;
  color: var(--k06-muted, #7ec989);
}
.k06-man-btn:focus-visible, .k06-man-mode:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) {
  .k06-man-root, .k06-man-root *, .k06-man-root *::before, .k06-man-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function AccordionFaq({
  manualHeader = 'MAN(1) :: VT-906 HARDWARE MANUAL',
  topics = DEFAULT_TOPICS,
  defaultExpandedId = 'rs232',
  className = ''
}: AccordionFaqProps) {
  const uid = useId().replace(/:/g, '');
  const safeTopics = topics.length > 0 ? topics : DEFAULT_TOPICS;
  const [multi, setMulti] = useState<boolean>(false);
  const [openIds, setOpenIds] = useState<readonly string[]>(() => (defaultExpandedId ? [defaultExpandedId] : []));
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleTopic = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter((item) => item !== id);
      }
      return multi ? [...prev, id] : [id];
    });
  };

  const onKeyNav = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btnRefs.current[(idx + 1) % safeTopics.length]?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      btnRefs.current[(idx + safeTopics.length - 1) % safeTopics.length]?.focus({ preventScroll: true });
    } else if (e.key === 'Home') {
      e.preventDefault();
      btnRefs.current[0]?.focus({ preventScroll: true });
    } else if (e.key === 'End') {
      e.preventDefault();
      btnRefs.current[safeTopics.length - 1]?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <style>{MAN_CSS}</style>
      <section className={`k06-man-root${className ? ` ${className}` : ''}`} aria-label="UNIX 手册页折叠索引">
        <div className="k06-man-head">
          <h3 className="k06-man-title">{manualHeader}</h3>
          <button type="button" className="k06-man-mode" aria-pressed={multi} onClick={() => setMulti((m) => !m)}>
            {multi ? '[ MODE: MULTI ]' : '[ MODE: SINGLE ]'}
          </button>
        </div>

        <div className="k06-man-list">
          {safeTopics.map((topic, idx) => {
            const expanded = openIds.includes(topic.id);
            const bid = `k06-man-${uid}-b-${idx}`;
            const pid = `k06-man-${uid}-p-${idx}`;
            return (
              <div key={topic.id} className="k06-man-row" data-open={expanded ? '1' : '0'}>
                <button
                  id={bid}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k06-man-btn"
                  aria-expanded={expanded}
                  aria-controls={pid}
                  onClick={() => toggleTopic(topic.id)}
                  onKeyDown={(e) => onKeyNav(e, idx)}
                >
                  <span className="k06-man-left">
                    <span className="k06-man-glyph">{expanded ? '[-]' : '[+]'}</span>
                    <span className="k06-man-q">{topic.heading}</span>
                  </span>
                  <span className="k06-man-sec">{topic.section}</span>
                </button>
                <div id={pid} className="k06-man-body" role="region" aria-labelledby={bid}>
                  <div className="k06-man-inner">
                    <p className="k06-man-copy">{topic.body}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default AccordionFaq;
