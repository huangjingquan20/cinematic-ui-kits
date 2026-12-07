import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  issueCode?: string;
  issueTitle?: string;
  defaultDrawerOpen?: boolean;
  toastDurationMs?: number;
  className?: string;
}

interface LinearToast {
  id: number;
  text: string;
  undoStateIdx?: number;
}

const ISSUE_STATES = ['进行中', '待评审', '已完成'];

const STYLES = `
.k02-root[data-k02-r-workbench],
.k02-root[data-k02-r-workbench] *,
.k02-root[data-k02-r-workbench] *::before,
.k02-root[data-k02-r-workbench] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-workbench] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-success: #34d399;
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
.k02-wb-frame {
  position: relative;
  width: 100%;
  max-width: 548px;
  min-height: 312px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.54), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.k02-wb-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; padding: 11px 14px; background: var(--k02-surface); border-bottom: 1px solid var(--k02-hairline); }
.k02-wb-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; border-radius: 6px; border: 1px solid var(--k02-hairline); background: rgba(255, 255, 255, 0.03); font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-2); }
.k02-wb-pill--accent { border-color: rgba(129, 140, 248, 0.42); background: rgba(129, 140, 248, 0.1); color: var(--k02-accent-soft); }
.k02-wb-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--k02-success); box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.16); }
.k02-wb-spin { animation: k02-spin-arc 1.2s linear infinite; }
.k02-wb-body { padding: 14px 14px 118px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
.k02-wb-issue { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 12px; border-radius: 8px; background: var(--k02-surface); border: 1px solid var(--k02-hairline); }
.k02-wb-issue-main { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.k02-wb-issue-id { font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); }
.k02-wb-issue-title { font-size: 13px; font-weight: 500; color: var(--k02-text); }
.k02-wb-avatar { width: 24px; height: 24px; border-radius: 6px; border: 1px solid var(--k02-hairline-strong); background: var(--k02-surface-2); color: var(--k02-accent-soft); font-family: var(--k02-font-mono); font-size: 10px; font-weight: 600; display: grid; place-items: center; flex-shrink: 0; }
.k02-wb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.k02-wb-btn {
  appearance: none;
  height: 34px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface);
  color: var(--k02-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}
.k02-wb-btn--primary { border-color: rgba(199, 210, 254, 0.24); background: linear-gradient(180deg, #5e6ad2 0%, #4b55be 100%); color: #ffffff; }
.k02-wb-kbd { display: inline-flex; align-items: center; justify-content: center; height: 17px; min-width: 17px; padding: 0 4px; border-radius: 4px; font-family: var(--k02-font-mono); font-size: 9.5px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14); color: inherit; }
.k02-wb-summary { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-text-3); }
.k02-wb-backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.56); z-index: 10; }
.k02-wb-sheet {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(280px, 85%);
  background: var(--k02-surface);
  border-left: 1px solid var(--k02-hairline-strong);
  box-shadow: -14px 0 32px rgba(0, 0, 0, 0.72);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  z-index: 15;
  animation: k02-sheet-in 0.22s var(--k02-ease);
}
.k02-wb-sheet-head { display: flex; align-items: center; justify-content: space-between; padding: 11px 13px; border-bottom: 1px solid var(--k02-hairline); }
.k02-wb-sheet-title { margin: 0; font-size: 12.5px; font-weight: 600; color: var(--k02-text); }
.k02-wb-close { appearance: none; height: 24px; padding: 0 7px; border-radius: 5px; border: 1px solid var(--k02-hairline-strong); background: var(--k02-bg); color: var(--k02-text-2); font-family: var(--k02-font-mono); font-size: 10.5px; cursor: pointer; }
.k02-wb-kv { display: flex; flex-direction: column; background: var(--k02-hairline); gap: 1px; border-bottom: 1px solid var(--k02-hairline); }
.k02-wb-kv-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 13px; background: var(--k02-surface); font-size: 11.5px; }
.k02-wb-kv-row span { color: var(--k02-text-3); }
.k02-wb-kv-row strong { font-family: var(--k02-font-mono); font-weight: 500; color: var(--k02-text); }
.k02-wb-sheet-foot { padding: 10px 13px; background: var(--k02-bg); border-bottom: 1px solid var(--k02-hairline); flex-shrink: 0; }
.k02-wb-cycle { appearance: none; width: 100%; height: 32px; border-radius: 6px; border: 1px solid rgba(129, 140, 248, 0.44); background: rgba(129, 140, 248, 0.14); color: var(--k02-accent-soft); font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
.k02-wb-toasts { position: absolute; left: 12px; right: auto; bottom: 10px; width: min(296px, calc(100% - 24px)); display: flex; flex-direction: column; gap: 5px; z-index: 20; pointer-events: none; }
.k02-wb-toast { pointer-events: auto; padding: 5px 10px; border-radius: 8px; background: var(--k02-surface-2); border: 1px solid var(--k02-hairline-strong); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.12); display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; line-height: 1.3; color: var(--k02-text); }
.k02-wb-toast > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k02-wb-toast-right { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
.k02-wb-undo { appearance: none; padding: 1px 6px; border-radius: 4px; border: 1px solid rgba(129, 140, 248, 0.45); background: rgba(129, 140, 248, 0.14); color: var(--k02-accent-soft); font-family: inherit; font-size: 11px; line-height: 1.3; white-space: nowrap; cursor: pointer; }
.k02-wb-dismiss { appearance: none; border: 0; background: transparent; color: var(--k02-text-3); font-size: 14px; line-height: 1; cursor: pointer; padding: 1px 4px; }
.k02-root[data-k02-r-workbench] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: 2px; }
@keyframes k02-spin-arc { to { transform: rotate(360deg); } }
@keyframes k02-sheet-in { from { transform: translate3d(100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@media (max-width: 420px) {
  .k02-root[data-k02-r-workbench] { padding: 8px; }
  .k02-wb-pills { padding: 8px 10px; gap: 5px; }
  .k02-wb-pill { padding: 2px 7px; }
  .k02-wb-body { padding: 10px 12px 116px; gap: 8px; }
  .k02-wb-issue { padding: 8px 10px; }
  .k02-wb-btn { height: 32px; padding: 0 10px; font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) { .k02-wb-spin, .k02-wb-sheet { animation: none; } }
`;

export function DrawerToastBadge({
  issueCode = 'LIN-408',
  issueTitle = '优化边缘节点增量同步队列与回压阈值',
  defaultDrawerOpen = false,
  toastDurationMs = 4000,
  className = '',
}: DrawerToastBadgeProps) {
  const sheetTitleId = useId();
  const [open, setOpen] = useState(defaultDrawerOpen);
  const [stateIdx, setStateIdx] = useState(0);
  const [toasts, setToasts] = useState<LinearToast[]>([]);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const seqRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const removeToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (text: string, undoStateIdx?: number) => {
      seqRef.current += 1;
      const id = seqRef.current;
      const timer = window.setTimeout(() => removeToast(id), toastDurationMs);
      timersRef.current.set(id, timer);
      setToasts((prev) => {
        const next = [...prev, { id, text, undoStateIdx }];
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });
    },
    [removeToast, toastDurationMs]
  );

  useEffect(() => {
    const liveIds = new Set(toasts.map((t) => t.id));
    timersRef.current.forEach((timer, id) => {
      if (!liveIds.has(id)) {
        window.clearTimeout(timer);
        timersRef.current.delete(id);
      }
    });
  }, [toasts]);

  const closeSheet = useCallback(() => {
    setOpen(false);
    openBtnRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (open) closeBtnRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeSheet]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  const currentLabel = ISSUE_STATES[stateIdx];
  const nextLabel = ISSUE_STATES[(stateIdx + 1) % ISSUE_STATES.length];

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-workbench="">
      <style>{STYLES}</style>
      <section className="k02-wb-frame" aria-label="议题侧滑面板与指令通知工作台">
        <div className="k02-wb-pills">
          <span className="k02-wb-pill">
            <svg className="k02-wb-spin" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
              <path d="M8 2.5A5.5 5.5 0 0113.5 8" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            同步中
          </span>
          <span className="k02-wb-pill">
            <span className="k02-wb-dot" aria-hidden="true" />
            已部署 · v2.4.0
          </span>
          <span className="k02-wb-pill k02-wb-pill--accent">P99 14ms</span>
          <span className="k02-wb-pill k02-wb-pill--accent">
            {issueCode} · {currentLabel}
          </span>
        </div>

        <div className="k02-wb-body">
          <div className="k02-wb-issue">
            <div className="k02-wb-issue-main">
              <span className="k02-wb-issue-id">{issueCode} · feat/delta-sync</span>
              <span className="k02-wb-issue-title">{issueTitle}</span>
            </div>
            <span className="k02-wb-avatar" aria-hidden="true">
              LQ
            </span>
          </div>

          <div className="k02-wb-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k02-wb-btn k02-wb-btn--primary"
              onClick={() => setOpen(true)}
            >
              <span>打开议题面板</span>
              <kbd className="k02-wb-kbd">O</kbd>
            </button>
            <button
              type="button"
              className="k02-wb-btn"
              onClick={() => addToast(`已同步 ${issueCode} 至分支 feat/delta-sync`)}
            >
              <span>发送指令通知</span>
              <kbd className="k02-wb-kbd">T</kbd>
            </button>
          </div>

          <div className="k02-wb-summary">
            通知堆栈：{toasts.length} 条 · 侧滑面板：{open ? '已展开' : '已收起'}
          </div>
        </div>

        {open && (
          <>
            <div className="k02-wb-backdrop" aria-hidden="true" onClick={closeSheet} />
            <aside className="k02-wb-sheet" role="dialog" aria-modal="true" aria-labelledby={sheetTitleId}>
              <div className="k02-wb-sheet-head">
                <h4 id={sheetTitleId} className="k02-wb-sheet-title">
                  议题详情 · {issueCode}
                </h4>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="k02-wb-close"
                  aria-label="关闭议题面板"
                  onClick={closeSheet}
                >
                  Esc ×
                </button>
              </div>
              <div className="k02-wb-sheet-foot">
                <button
                  type="button"
                  className="k02-wb-cycle"
                  onClick={() => {
                    const prev = stateIdx;
                    const next = (stateIdx + 1) % ISSUE_STATES.length;
                    setStateIdx(next);
                    addToast(`已更新 ${issueCode} 状态为「${ISSUE_STATES[next]}」`, prev);
                  }}
                >
                  流转状态（{currentLabel} → {nextLabel}）
                </button>
              </div>
              <div className="k02-wb-kv">
                <div className="k02-wb-kv-row">
                  <span>议题编号</span>
                  <strong>{issueCode}</strong>
                </div>
                <div className="k02-wb-kv-row">
                  <span>当前状态</span>
                  <strong>{currentLabel}</strong>
                </div>
                <div className="k02-wb-kv-row">
                  <span>目标分支</span>
                  <strong>feat/delta-sync</strong>
                </div>
                <div className="k02-wb-kv-row">
                  <span>预计耗时</span>
                  <strong>2h</strong>
                </div>
              </div>
            </aside>
          </>
        )}

        <div className="k02-wb-toasts" role="status" aria-live="polite" aria-atomic="false">
          {toasts.map((toast) => (
            <div key={toast.id} className="k02-wb-toast">
              <span>{toast.text}</span>
              <div className="k02-wb-toast-right">
                {toast.undoStateIdx !== undefined && (
                  <button
                    type="button"
                    className="k02-wb-undo"
                    onClick={() => {
                      if (toast.undoStateIdx !== undefined) setStateIdx(toast.undoStateIdx);
                      removeToast(toast.id);
                    }}
                  >
                    撤销
                  </button>
                )}
                <button
                  type="button"
                  className="k02-wb-dismiss"
                  aria-label="关闭指令通知"
                  onClick={() => removeToast(toast.id)}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DrawerToastBadge;
