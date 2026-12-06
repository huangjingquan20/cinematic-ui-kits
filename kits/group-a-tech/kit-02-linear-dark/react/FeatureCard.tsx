import { useState, type CSSProperties, type PointerEvent } from 'react';

export interface FeatureCardProps {
  moduleCode?: string;
  version?: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

const SPEC_ROWS = [
  { id: 'opt', title: '01 · 零阻塞乐观更新', meta: '< 4ms', detail: '本地操作零阻塞落盘，主线程交互恒定 16ms 内响应。' },
  { id: 'crdt', title: '02 · CRDT 冲突自动收敛', meta: '100% 一致', detail: '基于逻辑时钟的字段级 CRDT 合并，多人同时编辑零覆盖冲突。' },
  { id: 'wal', title: '03 · 离线队列断点续传', meta: 'WAL 日志', detail: '弱网或断网期间自动持久化补丁日志，恢复连接后按序增量重放。' },
];

const STYLES = `
.k02-root[data-k02-r-bento],
.k02-root[data-k02-r-bento] *,
.k02-root[data-k02-r-bento] *::before,
.k02-root[data-k02-r-bento] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-bento] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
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
.k02-bento-card {
  width: 100%;
  max-width: 472px;
  padding: 1px;
  border-radius: 10px;
  background: radial-gradient(
    240px circle at var(--k02-mx, 50%) var(--k02-my, 0%),
    rgba(199, 210, 254, 0.62),
    rgba(129, 140, 248, 0.24) 38%,
    rgba(255, 255, 255, 0.09) 74%
  );
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.54);
}
.k02-bento-inner {
  border-radius: 9px;
  background: var(--k02-surface);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.11);
  overflow: hidden;
}
.k02-bento-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 15px 11px;
  border-bottom: 1px solid var(--k02-hairline);
}
.k02-bento-code { display: block; font-family: var(--k02-font-mono); font-size: 10px; letter-spacing: 0.08em; color: var(--k02-text-3); }
.k02-bento-title { margin: 2px 0 0; font-size: 15px; font-weight: 600; letter-spacing: -0.02em; color: var(--k02-text); }
.k02-bento-switch { display: inline-flex; border-radius: 6px; border: 1px solid var(--k02-hairline); background: var(--k02-bg); padding: 2px; gap: 2px; }
.k02-bento-mode {
  appearance: none;
  border: 0;
  padding: 4px 8px;
  border-radius: 4px;
  background: transparent;
  color: var(--k02-text-3);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
}
.k02-bento-mode[aria-pressed="true"] { background: var(--k02-surface-2); color: var(--k02-accent-soft); }
.k02-bento-diagram { padding: 12px 15px; background: var(--k02-bg); border-bottom: 1px solid var(--k02-hairline); }
.k02-bento-svg { width: 100%; height: 76px; display: block; }
.k02-bento-packet { stroke-dasharray: 5 7; animation: k02-packet-flow 1.8s linear infinite; }
.k02-bento-rows { display: flex; flex-direction: column; background: var(--k02-hairline); gap: 1px; }
.k02-bento-row {
  appearance: none;
  width: 100%;
  border: 0;
  text-align: left;
  padding: 10px 15px;
  background: var(--k02-surface);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}
.k02-bento-row[aria-current="true"] { background: #171721; color: var(--k02-text); }
.k02-bento-row-meta { font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-accent-soft); }
.k02-bento-note {
  padding: 9px 15px;
  background: #0d0d11;
  border-top: 1px solid var(--k02-hairline);
  font-size: 11.5px;
  color: var(--k02-text-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k02-bento-edge { font-family: var(--k02-font-mono); font-size: 10px; color: var(--k02-text-3); white-space: nowrap; }
.k02-root[data-k02-r-bento] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@keyframes k02-packet-flow { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .k02-bento-packet { animation: none; } }
`;

export function FeatureCard({
  moduleCode = 'SYNC-ENGINE',
  version = 'v2.4.0',
  title = '亚帧级本地优先同步内核',
  subtitle,
  className = '',
}: FeatureCardProps) {
  const [mode, setMode] = useState<'delta' | 'stream'>('delta');
  const [activeSpec, setActiveSpec] = useState(SPEC_ROWS[0].id);
  const [edge, setEdge] = useState({ mx: 50, my: 0 });

  const selectedSpec = SPEC_ROWS.find((r) => r.id === activeSpec) ?? SPEC_ROWS[0];

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setEdge({
      mx: Math.round(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))),
      my: Math.round(Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))),
    });
  };

  const cardStyle = { '--k02-mx': `${edge.mx}%`, '--k02-my': `${edge.my}%` } as CSSProperties;

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-bento="">
      <style>{STYLES}</style>
      <div
        className="k02-bento-card"
        style={cardStyle}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setEdge({ mx: 50, my: 0 })}
      >
        <article className="k02-bento-inner">
          <header className="k02-bento-head">
            <div>
              <span className="k02-bento-code">
                {moduleCode} · {version}
              </span>
              <h3 className="k02-bento-title">{title}</h3>
            </div>
            <div className="k02-bento-switch" role="group" aria-label="同步协议模式">
              <button
                type="button"
                className="k02-bento-mode"
                aria-pressed={mode === 'delta'}
                onClick={() => setMode('delta')}
              >
                增量快照
              </button>
              <button
                type="button"
                className="k02-bento-mode"
                aria-pressed={mode === 'stream'}
                onClick={() => setMode('stream')}
              >
                实时推送
              </button>
            </div>
          </header>

          <div className="k02-bento-diagram">
            <svg className="k02-bento-svg" viewBox="0 0 430 76" aria-hidden="true">
              <rect x="6" y="16" width="108" height="44" rx="6" fill="#121217" stroke="rgba(255,255,255,0.16)" />
              <text x="60" y="35" textAnchor="middle" fill="#f4f4f5" fontSize="11" fontFamily="sans-serif">
                本地客户端
              </text>
              <text x="60" y="50" textAnchor="middle" fill="#71717a" fontSize="9.5" fontFamily="ui-monospace, monospace">
                Indexed Cache
              </text>
              <line x1="114" y1="38" x2="161" y2="38" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <line className="k02-bento-packet" x1="114" y1="38" x2="161" y2="38" stroke="#818cf8" strokeWidth="1.5" />
              <rect x="161" y="16" width="108" height="44" rx="6" fill="#18181f" stroke="#818cf8" strokeOpacity="0.55" />
              <text x="215" y="35" textAnchor="middle" fill="#c7d2fe" fontSize="11" fontFamily="sans-serif">
                {mode === 'stream' ? '实时流通道' : '增量队列'}
              </text>
              <text x="215" y="50" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="ui-monospace, monospace">
                {mode === 'stream' ? 'WS · 6ms' : 'Delta · 12ms'}
              </text>
              <line x1="269" y1="38" x2="316" y2="38" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <line className="k02-bento-packet" x1="269" y1="38" x2="316" y2="38" stroke="#c7d2fe" strokeWidth="1.5" />
              <rect x="316" y="16" width="108" height="44" rx="6" fill="#121217" stroke="rgba(255,255,255,0.16)" />
              <text x="370" y="35" textAnchor="middle" fill="#f4f4f5" fontSize="11" fontFamily="sans-serif">
                边缘节点
              </text>
              <text x="370" y="50" textAnchor="middle" fill="#71717a" fontSize="9.5" fontFamily="ui-monospace, monospace">
                CN-East PoP
              </text>
            </svg>
          </div>

          <div className="k02-bento-rows">
            {SPEC_ROWS.map((row) => (
              <button
                key={row.id}
                type="button"
                className="k02-bento-row"
                aria-current={row.id === selectedSpec.id ? 'true' : undefined}
                onClick={() => setActiveSpec(row.id)}
              >
                <span>{row.title}</span>
                <span className="k02-bento-row-meta">{row.meta}</span>
              </button>
            ))}
          </div>

          <div className="k02-bento-note" role="status" aria-live="polite">
            <span>{subtitle ?? selectedSpec.detail}</span>
            <span className="k02-bento-edge">
              EDGE {edge.mx}% · {edge.my}%
            </span>
          </div>
        </article>
      </div>
    </div>
  );
}

export default FeatureCard;
