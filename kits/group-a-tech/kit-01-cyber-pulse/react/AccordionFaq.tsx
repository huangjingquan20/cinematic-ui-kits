import { useId, useRef, useState, type KeyboardEvent } from 'react';

export interface CyberFaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
}

export interface AccordionFaqProps {
  items?: CyberFaqItem[];
  defaultOpenId?: string;
  defaultAllowMultiple?: boolean;
  title?: string;
  className?: string;
}

const DEFAULT_ITEMS: CyberFaqItem[] = [
  {
    id: 'models',
    index: '01',
    question: '支持哪些主流本地大模型与推理引擎？',
    answer: '原生适配 llama.cpp、vLLM 与 TensorRT-LLM，开箱即跑 DeepSeek、Qwen 与 Llama 全系量化权重，零繁琐驱动配置。',
  },
  {
    id: 'thermal',
    index: '02',
    question: '满载 240 TOPS 时散热与噪音表现如何？',
    answer: '采用磁悬浮静音一体液冷回路，满载核心温度稳定在 64°C 以内，距机箱 50cm 实测噪音仅 18 dBA。',
  },
  {
    id: 'cluster',
    index: '03',
    question: '多台 AETHER-X1 如何实现高速集群互联？',
    answer: '通过背部双雷电 5 端口一线直连，自动组建 120 Gbps RDMA 算力环网，最多串联 4 台合并至 1TB 统一显存池。',
  },
  {
    id: 'warranty',
    index: '04',
    question: '质保服务与固件长期更新政策？',
    answer: '标配 3 年只换不修硬件质保与 5 年免费固件与算子内核推送，支持离线加密签名包一键升级。',
  },
];

const STYLES = `
.k01-root[data-k01-r-accordion],
.k01-root[data-k01-r-accordion] *,
.k01-root[data-k01-r-accordion] *::before,
.k01-root[data-k01-r-accordion] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-accordion] {
  --k01-accent: #22d3ee;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-acc-shell {
  width: 100%;
  max-width: 520px;
  padding: 16px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(240px circle at 10% 0%, rgba(34, 211, 238, 0.12), transparent 62%),
    radial-gradient(220px circle at 92% 108%, rgba(168, 85, 247, 0.14), transparent 62%),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k01-acc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 4px; }
.k01-acc-title { margin: 0; font-size: 14px; font-weight: 700; color: #ffffff; }
.k01-acc-mode {
  appearance: none;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.38);
  background: rgba(15, 23, 42, 0.9);
  color: #bae6fd;
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
}
.k01-acc-mode[aria-pressed="true"] { border-color: rgba(168, 85, 247, 0.65); background: rgba(168, 85, 247, 0.2); color: #f3e8ff; }
.k01-acc-list { display: flex; flex-direction: column; gap: 8px; }
.k01-acc-item {
  position: relative;
  border-radius: 13px;
  border: 1px solid rgba(30, 41, 59, 0.96);
  background: rgba(7, 11, 20, 0.78);
  overflow: hidden;
  transition: border-color 0.24s ease, box-shadow 0.24s ease;
}
.k01-acc-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(180deg, #22d3ee, #a855f7);
  opacity: 0;
  transform: scaleY(0.3);
  transition: opacity 0.24s ease, transform 0.26s var(--k01-ease-out);
}
.k01-acc-item[data-k01-open="1"] { border-color: rgba(34, 211, 238, 0.48); box-shadow: 0 8px 22px rgba(34, 211, 238, 0.1); }
.k01-acc-item[data-k01-open="1"]::before { opacity: 1; transform: scaleY(1); }
.k01-acc-trigger {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  color: #e2e8f0;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  padding: 11px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}
.k01-acc-trigger:hover { color: #ffffff; }
.k01-acc-q { display: inline-flex; align-items: center; gap: 8px; }
.k01-acc-idx { font-family: var(--k01-font-mono); font-size: 11px; color: var(--k01-accent); }
.k01-acc-chevron { color: var(--k01-muted); flex-shrink: 0; transition: transform 0.28s var(--k01-ease-out), color 0.2s ease; }
.k01-acc-item[data-k01-open="1"] .k01-acc-chevron { transform: rotate(180deg); color: var(--k01-accent); }
.k01-acc-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.28s var(--k01-ease-out); }
.k01-acc-item[data-k01-open="1"] .k01-acc-panel { grid-template-rows: 1fr; }
.k01-acc-collapse { overflow: hidden; min-height: 0; }
.k01-acc-body { padding: 0 14px 12px 36px; font-size: 12.2px; line-height: 1.55; color: var(--k01-muted); }
.k01-root[data-k01-r-accordion] :focus-visible { outline: 2px solid var(--k01-accent); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) {
  .k01-acc-item, .k01-acc-item::before, .k01-acc-chevron, .k01-acc-panel { transition: none; }
}
`;

export function AccordionFaq({
  items = DEFAULT_ITEMS,
  defaultOpenId,
  defaultAllowMultiple = false,
  title = '技术规格与常见问题',
  className = '',
}: AccordionFaqProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const uid = useId();
  const [allowMultiple, setAllowMultiple] = useState(defaultAllowMultiple);
  const [openIds, setOpenIds] = useState<string[]>(() => [defaultOpenId ?? safeItems[0].id]);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  const toggleMode = () => {
    const next = !allowMultiple;
    setAllowMultiple(next);
    if (!next) {
      setOpenIds((curr) => (curr.length > 0 ? [curr[0]] : []));
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      triggerRefs.current[(idx + 1) % safeItems.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      triggerRefs.current[(idx - 1 + safeItems.length) % safeItems.length]?.focus();
    }
  };

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-accordion="">
      <style>{STYLES}</style>
      <section className="k01-acc-shell" aria-label="参数矩阵丝滑手风琴">
        <div className="k01-acc-head">
          <h3 className="k01-acc-title">{title}</h3>
          <button type="button" className="k01-acc-mode" aria-pressed={allowMultiple} onClick={toggleMode}>
            {allowMultiple ? '多开模式' : '单开模式'}
          </button>
        </div>

        <div className="k01-acc-list">
          {safeItems.map((item, idx) => {
            const isOpen = openIds.includes(item.id);
            const btnId = `${uid}-btn-${item.id}`;
            const panelId = `${uid}-panel-${item.id}`;
            return (
              <div key={item.id} className="k01-acc-item" data-k01-open={isOpen ? '1' : '0'}>
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  id={btnId}
                  className="k01-acc-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  <span className="k01-acc-q">
                    <span className="k01-acc-idx">{item.index}</span>
                    {item.question}
                  </span>
                  <svg className="k01-acc-chevron" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div id={panelId} className="k01-acc-panel" role="region" aria-labelledby={btnId} aria-hidden={!isOpen}>
                  <div className="k01-acc-collapse">
                    <div className="k01-acc-body">{item.answer}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default AccordionFaq;
