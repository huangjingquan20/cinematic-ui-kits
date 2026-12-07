import { useId, useRef, useState, type KeyboardEvent } from 'react';

export interface SpecFaqItem {
  id: string;
  index: string;
  tag: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: SpecFaqItem[];
  defaultOpenId?: string;
  allowMultiple?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: SpecFaqItem[] = [
  {
    id: 'sync',
    index: '01',
    tag: 'SYNC',
    question: '增量状态同步如何做到 15ms 以内端到端响应？',
    answer: '客户端维持轻量对象图快照，所有交互先写入本地内存并乐观渲染，仅将字节级增量补丁经持久连接异步同步至就近 PoP 节点。',
  },
  {
    id: 'auth',
    index: '02',
    tag: 'AUTH',
    question: '企业工作区如何配置 SAML SSO 与精细权限策略？',
    answer: '支持 Okta、Azure AD 与飞书单点登录，可按项目空间划分只读、研发成员与审计员角色，所有操作写入不可篡改审计日志。',
  },
  {
    id: 'cli',
    index: '03',
    tag: 'CLI',
    question: 'GitHub PR 与分支如何自动绑定议题状态流转？',
    answer: '在分支名或提交消息中包含议题编号（如 LIN-408）即可自动触发 Webhook：创建 PR 自动转「待评审」，合入主干自动标记「已完成」。',
  },
  {
    id: 'sla',
    index: '04',
    tag: 'SLA',
    question: '离线编辑队列与多端并发冲突的收敛机制是什么？',
    answer: '采用混合逻辑时钟（HLC）对字段级变更进行排序，断网恢复后自动合并无冲突属性并保留完整版本回溯点。',
  },
];

const STYLES = `
.k02-root[data-k02-r-accordion],
.k02-root[data-k02-r-accordion] *,
.k02-root[data-k02-r-accordion] *::before,
.k02-root[data-k02-r-accordion] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-accordion] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-spec-frame {
  width: 100%;
  max-width: 520px;
  border-radius: 10px;
  background: var(--k02-surface);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-spec-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--k02-bg); border-bottom: 1px solid var(--k02-hairline); font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); }
.k02-spec-row + .k02-spec-row { border-top: 1px solid var(--k02-hairline); }
.k02-spec-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}
.k02-spec-btn:hover { background: rgba(255, 255, 255, 0.025); color: var(--k02-text); }
.k02-spec-row[data-k02-open="1"] .k02-spec-btn { color: var(--k02-text); }
.k02-spec-left { display: inline-flex; align-items: center; gap: 9px; }
.k02-spec-num { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-text-3); }
.k02-spec-row[data-k02-open="1"] .k02-spec-num { color: var(--k02-accent); }
.k02-spec-tag { font-family: var(--k02-font-mono); font-size: 9.5px; padding: 1px 5px; border-radius: 4px; border: 1px solid var(--k02-hairline); color: var(--k02-text-3); }
.k02-spec-plus { color: var(--k02-text-3); flex-shrink: 0; transition: transform 0.22s var(--k02-ease), color 0.18s ease; }
.k02-spec-row[data-k02-open="1"] .k02-spec-plus { transform: rotate(45deg); color: var(--k02-accent-soft); }
.k02-spec-region { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.22s var(--k02-ease); }
.k02-spec-row[data-k02-open="1"] .k02-spec-region { grid-template-rows: 1fr; }
.k02-spec-clip { overflow: hidden; min-height: 0; }
.k02-spec-body { padding: 0 14px 13px 40px; font-size: 12px; line-height: 1.58; color: var(--k02-text-2); }
.k02-root[data-k02-r-accordion] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) { .k02-spec-plus, .k02-spec-region { transition: none; } }
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultOpenId,
  allowMultiple = false,
  className = '',
}: AccordionFaqProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const uid = useId();
  const [openIds, setOpenIds] = useState<string[]>(() => [defaultOpenId ?? safeItems[0].id]);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const has = prev.includes(id);
      if (allowMultiple) {
        return has ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return has ? [] : [id];
    });
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      btnRefs.current[(idx + 1) % safeItems.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      btnRefs.current[(idx - 1 + safeItems.length) % safeItems.length]?.focus();
    }
  };

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-accordion="">
      <style>{STYLES}</style>
      <section className="k02-spec-frame" aria-label="编号微分割线规范折叠表">
        <div className="k02-spec-head">
          <span>ARCHITECTURE SPEC · FAQ</span>
          <span>{`${String(safeItems.length).padStart(2, '0')} ENTRIES`}</span>
        </div>

        {safeItems.map((item, idx) => {
          const isOpen = openIds.includes(item.id);
          const btnId = `${uid}-b-${item.id}`;
          const panelId = `${uid}-p-${item.id}`;
          return (
            <div key={item.id} className="k02-spec-row" data-k02-open={isOpen ? '1' : '0'}>
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                id={btnId}
                className="k02-spec-btn"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                <span className="k02-spec-left">
                  <span className="k02-spec-num">{item.index}</span>
                  <span className="k02-spec-tag">{item.tag}</span>
                  <span>{item.question}</span>
                </span>
                <svg className="k02-spec-plus" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
              <div id={panelId} className="k02-spec-region" role="region" aria-labelledby={btnId} aria-hidden={!isOpen}>
                <div className="k02-spec-clip">
                  <div className="k02-spec-body">{item.answer}</div>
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
