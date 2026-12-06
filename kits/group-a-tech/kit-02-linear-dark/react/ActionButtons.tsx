import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  ghostLabel?: string;
  commandLabel?: string;
  onAction?: (actionId: string) => void;
  className?: string;
}

const STYLES = `
.k02-root[data-k02-r-buttons],
.k02-root[data-k02-r-buttons] *,
.k02-root[data-k02-r-buttons] *::before,
.k02-root[data-k02-r-buttons] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-buttons] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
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
.k02-btn-frame {
  width: 100%;
  max-width: 520px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-btn-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background: var(--k02-surface);
  border-bottom: 1px solid var(--k02-hairline);
  font-family: var(--k02-font-mono);
  font-size: 10.5px;
  color: var(--k02-text-3);
}
.k02-btn-body { padding: 16px 14px; display: flex; flex-direction: column; gap: 12px; }
.k02-btn-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; }
.k02-keycap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 4px;
  font-family: var(--k02-font-mono);
  font-size: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.45);
  color: var(--k02-text-2);
}
.k02-btn-primary {
  appearance: none;
  height: 36px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1px solid rgba(199, 210, 254, 0.24);
  background: linear-gradient(180deg, #5e6ad2 0%, #4b55be 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 1px 2px rgba(0, 0, 0, 0.45);
  color: #ffffff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: filter 0.16s ease, transform 0.12s var(--k02-ease);
}
.k02-btn-primary:hover { filter: brightness(1.08); }
.k02-btn-primary:active { transform: translateY(1px); }
.k02-btn-primary .k02-keycap {
  background: rgba(9, 9, 11, 0.28);
  border-color: rgba(255, 255, 255, 0.22);
  color: #e0e7ff;
}
.k02-btn-ghost {
  position: relative;
  appearance: none;
  height: 36px;
  padding: 0 13px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface);
  color: var(--k02-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.12s var(--k02-ease);
}
.k02-btn-ghost::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 32%, rgba(199, 210, 254, 0.14) 50%, transparent 68%);
  transform: translateX(-110%);
  transition: transform 0.42s var(--k02-ease);
  pointer-events: none;
}
.k02-btn-ghost:hover { border-color: rgba(129, 140, 248, 0.48); background: var(--k02-surface-2); }
.k02-btn-ghost:hover::after { transform: translateX(110%); }
.k02-btn-ghost:active { transform: translateY(1px); }
.k02-btn-cmd {
  appearance: none;
  height: 34px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline);
  background: #14141a;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: color 0.16s ease, border-color 0.16s ease, transform 0.12s var(--k02-ease);
}
.k02-btn-cmd:hover { color: var(--k02-text); border-color: var(--k02-hairline-strong); }
.k02-btn-cmd:active { transform: translateY(1px); }
.k02-seg-pair {
  display: inline-flex;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface);
  overflow: hidden;
  margin-left: auto;
}
.k02-seg-btn {
  appearance: none;
  height: 32px;
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}
.k02-seg-btn + .k02-seg-btn { border-left: 1px solid var(--k02-hairline); }
.k02-seg-btn[aria-pressed="true"] { background: rgba(129, 140, 248, 0.16); color: var(--k02-accent-soft); }
.k02-btn-log {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  background: var(--k02-surface);
  border-top: 1px solid var(--k02-hairline);
  font-family: var(--k02-font-mono);
  font-size: 11px;
  color: var(--k02-text-2);
}
.k02-btn-log-seq { color: var(--k02-accent-soft); white-space: nowrap; }
.k02-root[data-k02-r-buttons] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k02-btn-primary, .k02-btn-ghost, .k02-btn-ghost::after, .k02-btn-cmd, .k02-seg-btn { transition: none; }
  .k02-btn-ghost:hover::after { transform: translateX(-110%); }
}
`;

export function ActionButtons({
  primaryLabel = '创建议题',
  ghostLabel = '部署预览',
  commandLabel = '合并并归档',
  onAction,
  className = '',
}: ActionButtonsProps) {
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [mergeState, setMergeState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [log, setLog] = useState({ msg: '等待操作 · 快捷键已就绪', latency: '11ms', seq: 0 });
  const createTimerRef = useRef<number | null>(null);
  const mergeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (createTimerRef.current !== null) {
        window.clearTimeout(createTimerRef.current);
        createTimerRef.current = null;
      }
      if (mergeTimerRef.current !== null) {
        window.clearTimeout(mergeTimerRef.current);
        mergeTimerRef.current = null;
      }
    };
  }, []);

  const pushLog = (actionId: string, msg: string, latency: string) => {
    setLog((prev) => ({ msg, latency, seq: prev.seq + 1 }));
    onAction?.(actionId);
  };

  const handleCreate = () => {
    if (createTimerRef.current !== null) {
      window.clearTimeout(createTimerRef.current);
      createTimerRef.current = null;
    }
    const nextId = 409 + log.seq;
    setCreatedId(nextId);
    pushLog('create', `新建议题 LIN-${nextId} 并写入增量队列`, '9ms');
    createTimerRef.current = window.setTimeout(() => {
      createTimerRef.current = null;
      setCreatedId(null);
    }, 1600);
  };

  const handleMerge = () => {
    if (mergeTimerRef.current !== null) {
      window.clearTimeout(mergeTimerRef.current);
      mergeTimerRef.current = null;
    }
    setMergeState('busy');
    pushLog('merge-start', '正在压缩合并提交记录...', '12ms');
    mergeTimerRef.current = window.setTimeout(() => {
      setMergeState('done');
      pushLog('merge-done', '分支 feat/delta-sync 已合并并归档', '11ms');
      mergeTimerRef.current = window.setTimeout(() => {
        mergeTimerRef.current = null;
        setMergeState('idle');
      }, 1500);
    }, 420);
  };

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-buttons="">
      <style>{STYLES}</style>
      <div className="k02-btn-frame">
        <div className="k02-btn-topbar">
          <span>COMMAND SURFACE · SPECULAR 1PX</span>
          <span>KEYMAP ACTIVE</span>
        </div>

        <div className="k02-btn-body">
          <div className="k02-btn-cluster">
            <button type="button" className="k02-btn-primary" onClick={handleCreate}>
              <span>{createdId !== null ? `已创建 LIN-${createdId} ✓` : primaryLabel}</span>
              <kbd className="k02-keycap">C</kbd>
            </button>

            <button
              type="button"
              className="k02-btn-ghost"
              onClick={() => pushLog('deploy', '已派发预览构建至边缘节点 CN-East', '14ms')}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" stroke="#c7d2fe" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{ghostLabel}</span>
            </button>
          </div>

          <div className="k02-btn-cluster">
            <button type="button" className="k02-btn-cmd" onClick={handleMerge}>
              <span>
                {mergeState === 'busy' ? '执行中...' : mergeState === 'done' ? '已完成 ✓' : commandLabel}
              </span>
              <kbd className="k02-keycap">⌘</kbd>
              <kbd className="k02-keycap">↵</kbd>
            </button>

            <div className="k02-seg-pair" role="group" aria-label="视图切换按钮对">
              <button
                type="button"
                className="k02-seg-btn"
                aria-pressed={viewMode === 'list'}
                onClick={() => {
                  setViewMode('list');
                  pushLog('view-list', '视图模式切换为「列表」', '6ms');
                }}
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 4.5H13M3 8H13M3 11.5H13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <span>列表</span>
              </button>
              <button
                type="button"
                className="k02-seg-btn"
                aria-pressed={viewMode === 'board'}
                onClick={() => {
                  setViewMode('board');
                  pushLog('view-board', '视图模式切换为「看板」', '6ms');
                }}
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="2.5" y="3" width="3.5" height="10" rx="1" stroke="currentColor" strokeWidth="1.3" />
                  <rect x="10" y="3" width="3.5" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
                </svg>
                <span>看板</span>
              </button>
            </div>
          </div>
        </div>

        <div className="k02-btn-log" role="status" aria-live="polite">
          <span>指令回执：{log.msg}</span>
          <span className="k02-btn-log-seq">
            #{log.seq} · {log.latency}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ActionButtons;
