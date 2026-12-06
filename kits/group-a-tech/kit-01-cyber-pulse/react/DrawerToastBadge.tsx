import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  defaultDrawerOpen?: boolean;
  toastDurationMs?: number;
  className?: string;
}

interface CyberToast {
  id: number;
  kind: 'ok' | 'warn';
  text: string;
}

const STYLES = `
.k01-root[data-k01-r-feedback],
.k01-root[data-k01-r-feedback] *,
.k01-root[data-k01-r-feedback] *::before,
.k01-root[data-k01-r-feedback] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-feedback] {
  --k01-bg: #070b14;
  --k01-surface: #0f172a;
  --k01-accent: #22d3ee;
  --k01-accent-alt: #a855f7;
  --k01-success: #34d399;
  --k01-warning: #fbbf24;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  line-height: 1.4;
  width: 100%;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-fb-stage {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 318px;
  padding: 14px 16px 124px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.3);
  background:
    radial-gradient(240px circle at 15% -10%, rgba(34, 211, 238, 0.14), transparent 60%),
    radial-gradient(240px circle at 88% 110%, rgba(168, 85, 247, 0.16), transparent 60%),
    linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(7, 11, 20, 0.99));
  background-size: auto, auto, 24px 24px, 24px 24px, auto;
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k01-fb-badges { display: flex; flex-wrap: wrap; gap: 7px; }
.k01-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 999px;
  font-family: var(--k01-font-mono);
  font-size: 11px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(7, 11, 20, 0.8);
}
.k01-fb-badge--live { color: #a7f3d0; border-color: rgba(52, 211, 153, 0.42); background: rgba(52, 211, 153, 0.12); }
.k01-fb-badge--cyan { color: #cffafe; border-color: rgba(34, 211, 238, 0.45); background: rgba(34, 211, 238, 0.12); }
.k01-fb-badge--violet { color: #e9d5ff; border-color: rgba(168, 85, 247, 0.45); background: rgba(168, 85, 247, 0.14); }
.k01-fb-badge--warn { color: #fde68a; border-color: rgba(251, 191, 36, 0.42); background: rgba(251, 191, 36, 0.12); }
.k01-fb-radar { position: relative; width: 7px; height: 7px; border-radius: 999px; background: currentColor; }
.k01-fb-radar::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 999px;
  border: 1px solid currentColor;
  animation: k01-fb-ping 1.9s var(--k01-ease-out) infinite;
}
.k01-fb-console {
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(7, 11, 20, 0.78);
  border: 1px solid rgba(30, 41, 59, 0.95);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k01-fb-console-title { margin: 0; font-size: 13.5px; line-height: 1.35; font-weight: 700; color: #ffffff; }
.k01-fb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.k01-fb-btn {
  appearance: none;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid rgba(34, 211, 238, 0.45);
  background: rgba(15, 23, 42, 0.92);
  color: #e2e8f0;
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.35;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.18s ease;
}
.k01-fb-btn--primary {
  border-color: rgba(34, 211, 238, 0.75);
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.24), rgba(168, 85, 247, 0.26));
  color: #ffffff;
}
.k01-fb-btn:hover { border-color: var(--k01-accent); background: rgba(34, 211, 238, 0.18); }
.k01-fb-btn:active { transform: scale(0.96); }
.k01-fb-readout { font-family: var(--k01-font-mono); font-size: 11.5px; line-height: 1.35; color: var(--k01-muted); }
.k01-fb-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 23, 0.62);
  backdrop-filter: blur(3px);
  z-index: 10;
}
.k01-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(276px, 86%);
  padding: 15px;
  background: linear-gradient(180deg, #0f172a, #070b14);
  border-left: 1px solid rgba(34, 211, 238, 0.45);
  box-shadow: -14px 0 36px rgba(2, 6, 23, 0.8);
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  z-index: 20;
  animation: k01-drawer-in 0.24s var(--k01-ease-out);
}
.k01-fb-drawer-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; border-bottom: 1px solid rgba(34, 211, 238, 0.2); }
.k01-fb-drawer-title { margin: 0; font-size: 13.5px; line-height: 1.35; font-weight: 700; color: #ffffff; }
.k01-fb-close {
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.9);
  color: #e2e8f0;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.k01-fb-close:hover { border-color: var(--k01-accent); color: #ffffff; }
.k01-fb-rows { display: flex; flex-direction: column; gap: 8px; }
.k01-fb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(7, 11, 20, 0.78);
  border: 1px solid rgba(30, 41, 59, 0.92);
  font-size: 12px;
  line-height: 1.35;
}
.k01-fb-row strong { font-family: var(--k01-font-mono); font-variant-numeric: tabular-nums; color: var(--k01-accent); }
.k01-fb-mute {
  appearance: none;
  width: 100%;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid rgba(34, 211, 238, 0.42);
  background: rgba(34, 211, 238, 0.12);
  color: #cffafe;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.35;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}
.k01-fb-mute[aria-pressed="true"] { border-color: rgba(52, 211, 153, 0.55); background: rgba(52, 211, 153, 0.16); color: #a7f3d0; }
.k01-fb-toasts {
  position: absolute;
  left: 12px;
  right: auto;
  bottom: 10px;
  width: min(300px, calc(100% - 24px));
  display: flex;
  flex-direction: column;
  gap: 5px;
  z-index: 30;
  pointer-events: none;
}
.k01-fb-toast {
  position: relative;
  pointer-events: auto;
  padding: 5px 10px 7px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(34, 211, 238, 0.45);
  box-shadow: 0 10px 26px rgba(2, 6, 23, 0.72);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  line-height: 1.3;
  color: #f1f5f9;
  overflow: hidden;
  animation: k01-toast-in 0.22s var(--k01-ease-out);
}
.k01-fb-toast > span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k01-fb-toast--warn { border-color: rgba(251, 191, 36, 0.55); }
.k01-fb-toast-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, #22d3ee, #a855f7);
  transform-origin: left;
  animation: k01-toast-bar 3.6s linear forwards;
}
.k01-fb-toast--warn .k01-fb-toast-bar { background: linear-gradient(90deg, #fbbf24, #a855f7); }
.k01-fb-toast-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k01-muted);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 1px 4px;
  border-radius: 6px;
  flex-shrink: 0;
}
.k01-fb-toast-x:hover { color: #ffffff; }
.k01-root[data-k01-r-feedback] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-fb-ping { 0% { transform: scale(0.9); opacity: 0.85; } 70%, 100% { transform: scale(2.1); opacity: 0; } }
@keyframes k01-drawer-in { from { transform: translate3d(100%, 0, 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes k01-toast-in { from { opacity: 0; transform: translate3d(-16px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
@keyframes k01-toast-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (max-width: 420px) {
  .k01-root[data-k01-r-feedback] { padding: 8px; }
  .k01-fb-stage { min-height: 314px; padding: 10px 10px 120px; gap: 8px; border-radius: 16px; }
  .k01-fb-badges { gap: 5px; }
  .k01-fb-badge { padding: 3px 7px; gap: 5px; font-size: 10.5px; }
  .k01-fb-console { padding: 10px; gap: 7px; border-radius: 12px; }
  .k01-fb-console-title { font-size: 12.5px; }
  .k01-fb-actions { gap: 5px; }
  .k01-fb-btn { padding: 6px 8px; font-size: 11px; border-radius: 8px; }
  .k01-fb-readout { font-size: 11px; }
  .k01-fb-drawer { padding: 12px; gap: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .k01-fb-radar::after { animation: none; opacity: 0; }
  .k01-fb-btn, .k01-fb-backdrop, .k01-fb-drawer { transition: none; }
  .k01-fb-drawer, .k01-fb-toast, .k01-fb-toast-bar { animation: none; }
}
`;

export function DrawerToastBadge({
  defaultDrawerOpen = false,
  toastDurationMs = 3600,
  className = '',
}: DrawerToastBadgeProps) {
  const titleId = useId();
  const [drawerOpen, setDrawerOpen] = useState(defaultDrawerOpen);
  const [muteOn, setMuteOn] = useState(false);
  const [toasts, setToasts] = useState<CyberToast[]>([]);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const seqRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const spawnToast = useCallback(
    (kind: 'ok' | 'warn', text: string) => {
      seqRef.current += 1;
      const id = seqRef.current;
      const timer = window.setTimeout(() => dismissToast(id), toastDurationMs);
      timersRef.current.set(id, timer);
      setToasts((prev) => {
        const next = [...prev, { id, kind, text }];
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });
    },
    [dismissToast, toastDurationMs]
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

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    openBtnRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    const activeMap = timersRef.current;
    return () => {
      activeMap.forEach((timer) => window.clearTimeout(timer));
      activeMap.clear();
    };
  }, []);

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-feedback="">
      <style>{STYLES}</style>
      <section className="k01-fb-stage" aria-label="赛博抽屉通知与状态徽章演示">
        <div className="k01-fb-badges">
          <span className="k01-fb-badge k01-fb-badge--live">
            <span className="k01-fb-radar" aria-hidden="true" />
            系统在线 · LIVE
          </span>
          <span className="k01-fb-badge k01-fb-badge--cyan">脉冲超频 · 240 TOPS</span>
          <span className="k01-fb-badge k01-fb-badge--violet">{muteOn ? '静音巡航中' : '算力同步中'}</span>
          <span className="k01-fb-badge k01-fb-badge--warn">核心温度 64°C</span>
        </div>

        <div className="k01-fb-console">
          <h3 className="k01-fb-console-title">遥测反馈控制台（容器内限域抽屉 + 自动倒计时 Toast）</h3>
          <div className="k01-fb-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k01-fb-btn k01-fb-btn--primary"
              onClick={() => setDrawerOpen(true)}
            >
              打开遥测抽屉
            </button>
            <button
              type="button"
              className="k01-fb-btn"
              onClick={() => spawnToast('ok', '成功：量子算力节点 AX1-CN04 已同步')}
            >
              推送成功 Toast
            </button>
            <button
              type="button"
              className="k01-fb-btn"
              onClick={() => spawnToast('warn', '预警：3 号液冷通道负载达到 82%')}
            >
              推送预警 Toast
            </button>
          </div>
          <div className="k01-fb-readout">
            当前活跃通知：{toasts.length} 条 · 抽屉状态：{drawerOpen ? '已展开' : '已收起'}
          </div>
        </div>

        {drawerOpen && (
          <>
            <div className="k01-fb-backdrop" aria-hidden="true" onClick={closeDrawer} />
            <aside className="k01-fb-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
              <div className="k01-fb-drawer-head">
                <h4 id={titleId} className="k01-fb-drawer-title">
                  AETHER-X1 实时遥测抽屉
                </h4>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="k01-fb-close"
                  aria-label="关闭遥测抽屉"
                  onClick={closeDrawer}
                >
                  ×
                </button>
              </div>
              <button
                type="button"
                className="k01-fb-mute"
                aria-pressed={muteOn}
                onClick={() => {
                  const next = !muteOn;
                  setMuteOn(next);
                  spawnToast('ok', next ? '已切换至 18 dBA 液冷静音曲线' : '已恢复 240 TOPS 满血脉冲');
                }}
              >
                {muteOn ? '脉冲静音模式：已开启 (18 dBA)' : '脉冲静音模式：关闭'}
              </button>
              <div className="k01-fb-rows">
                <div className="k01-fb-row">
                  <span>核心张量负载</span>
                  <strong>76%</strong>
                </div>
                <div className="k01-fb-row">
                  <span>液冷循环流速</span>
                  <strong>1.8 L/min</strong>
                </div>
                <div className="k01-fb-row">
                  <span>统一显存占用</span>
                  <strong>84 / 128 GB</strong>
                </div>
              </div>
            </aside>
          </>
        )}

        <div className="k01-fb-toasts" role="status" aria-live="polite" aria-atomic="false">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`k01-fb-toast${toast.kind === 'warn' ? ' k01-fb-toast--warn' : ''}`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                className="k01-fb-toast-x"
                aria-label="关闭通知"
                onClick={() => dismissToast(toast.id)}
              >
                ×
              </button>
              <span
                className="k01-fb-toast-bar"
                aria-hidden="true"
                style={{ animationDuration: `${toastDurationMs}ms` }}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DrawerToastBadge;
