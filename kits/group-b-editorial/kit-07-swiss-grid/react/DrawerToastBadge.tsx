import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface SwissDossierEntry {
  id: string;
  label: string;
  code: string;
}

export interface DrawerToastBadgeProps {
  className?: string;
  entries?: SwissDossierEntry[];
  toastDurationMs?: number;
  defaultDrawerOpen?: boolean;
}

interface ToastItem {
  id: number;
  stamp: string;
  message: string;
}

const DEFAULT_ENTRIES: SwissDossierEntry[] = [
  { id: 'arc-01', label: '01 空间模数手稿', code: 'ARC-01' },
  { id: 'arc-02', label: '02 游标刻度量具', code: 'ARC-02' },
  { id: 'arc-03', label: '03 瑞士排印年表', code: 'ARC-03' },
];

const SAMPLE_MESSAGES = [
  '已归档：8mm 建筑基线坐标检验通过',
  '已登记：苏黎世展厅 A 馆导览名额更新',
  '已签章：DIN 1451 展刊印前校验完毕',
];

const STYLES = `
.k07-fb-stage {
  --k07-bg: #f7f8fa;
  --k07-surface: #ffffff;
  --k07-surface-alt: #eef0f4;
  --k07-accent: #e11d2e;
  --k07-accent-soft: rgba(225, 29, 46, 0.08);
  --k07-text: #111318;
  --k07-muted: #5a6270;
  --k07-border: #d6dae2;
  --k07-border-strong: #111318;
  --k07-grid-line: rgba(17, 19, 24, 0.055);
  --k07-font-sans: "Helvetica Neue", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --k07-font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
  --k07-ease: cubic-bezier(0.2, 0.85, 0.25, 1);
  position: relative;
  overflow: hidden;
  font-family: var(--k07-font-sans);
  color: var(--k07-text);
  background-color: var(--k07-bg);
  background-image:
    linear-gradient(to right, var(--k07-grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--k07-grid-line) 1px, transparent 1px);
  background-size: 16px 16px;
  border: 1px solid var(--k07-border);
  width: 100%;
  max-width: 560px;
  min-height: 296px;
  height: 296px;
  margin: 0 auto;
  padding: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.k07-fb-stage, .k07-fb-stage *, .k07-fb-stage *::before, .k07-fb-stage *::after { box-sizing: border-box; }
.k07-fb-stage :focus-visible { outline: 2px solid var(--k07-accent); outline-offset: 2px; }
.k07-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
.k07-fb-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); }
.k07-fb-badge-ink { background: var(--k07-border-strong); color: #ffffff; }
.k07-fb-badge-btn { appearance: none; cursor: pointer; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-fb-badge-btn:hover { background: var(--k07-surface-alt); }
.k07-fb-badge-btn[aria-pressed="true"] { border-color: var(--k07-accent); color: var(--k07-accent); background: var(--k07-accent-soft); }
.k07-fb-beacon { position: relative; width: 7px; height: 7px; background: var(--k07-accent); display: inline-block; }
.k07-fb-beacon::after { content: ""; position: absolute; inset: -3px; border: 1px solid var(--k07-accent); animation: k07-pulse 1.8s var(--k07-ease) infinite; }
@keyframes k07-pulse { 0% { transform: scale(0.8); opacity: 0.9; } 100% { transform: scale(1.9); opacity: 0; } }
.k07-fb-sq { width: 6px; height: 6px; background: var(--k07-accent); display: inline-block; }
.k07-fb-console { background: var(--k07-surface); border: 1px solid var(--k07-border-strong); padding: 14px; }
.k07-fb-console-kicker { display: flex; align-items: center; justify-content: space-between; font-family: var(--k07-font-mono); font-size: 10px; letter-spacing: 0.08em; color: var(--k07-muted); margin-bottom: 6px; }
.k07-fb-active-code { color: var(--k07-accent); font-weight: 700; }
.k07-fb-console-title { margin: 0 0 6px; font-size: 15px; font-weight: 700; color: var(--k07-text); }
.k07-fb-console-desc { margin: 0 0 12px; font-size: 12px; color: var(--k07-muted); }
.k07-fb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.k07-fb-btn-primary { appearance: none; border: 1px solid var(--k07-accent); background: var(--k07-accent); color: #ffffff; padding: 8px 13px; font-family: var(--k07-font-sans); font-size: 12px; font-weight: 700; cursor: pointer; transition: background-color 160ms var(--k07-ease), border-color 160ms var(--k07-ease); }
.k07-fb-btn-primary:hover { background: var(--k07-border-strong); border-color: var(--k07-border-strong); }
.k07-fb-btn-secondary { appearance: none; border: 1px solid var(--k07-border-strong); background: var(--k07-surface); color: var(--k07-text); padding: 8px 13px; font-family: var(--k07-font-sans); font-size: 12px; font-weight: 700; cursor: pointer; transition: background-color 160ms var(--k07-ease), color 160ms var(--k07-ease); }
.k07-fb-btn-secondary:hover { background: var(--k07-border-strong); color: #ffffff; }
.k07-fb-backdrop { position: absolute; inset: 0; background: rgba(17, 19, 24, 0.28); z-index: 10; opacity: 0; pointer-events: none; transition: opacity 200ms var(--k07-ease); }
.k07-fb-stage.k07-is-open .k07-fb-backdrop { opacity: 1; pointer-events: auto; }
.k07-fb-drawer { position: absolute; top: 0; right: 0; bottom: 0; width: min(286px, 84%); background: var(--k07-surface); border-left: 1px solid var(--k07-border-strong); z-index: 15; display: flex; flex-direction: column; transform: translate3d(100%, 0, 0); transition: transform 240ms var(--k07-ease); visibility: hidden; }
.k07-fb-stage.k07-is-open .k07-fb-drawer { transform: translate3d(0, 0, 0); visibility: visible; }
.k07-fb-drawer-head { display: flex; align-items: center; justify-content: space-between; padding: 11px 12px; border-bottom: 1px solid var(--k07-border); font-family: var(--k07-font-mono); font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
.k07-fb-close { appearance: none; border: 1px solid var(--k07-border); background: var(--k07-surface); color: var(--k07-text); width: 26px; height: 26px; font-size: 15px; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.k07-fb-close:hover { border-color: var(--k07-accent); color: var(--k07-accent); }
.k07-fb-drawer-list { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; flex: 1 1 auto; }
.k07-fb-entry { width: 100%; appearance: none; border: 1px solid var(--k07-border); background: var(--k07-bg); color: var(--k07-text); padding: 9px 10px; text-align: left; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; transition: border-color 160ms var(--k07-ease), background-color 160ms var(--k07-ease); }
.k07-fb-entry:hover { border-color: var(--k07-border-strong); background: var(--k07-surface); }
.k07-fb-entry.k07-is-active { border-color: var(--k07-accent); background: var(--k07-accent-soft); }
.k07-fb-entry-name { font-size: 12px; font-weight: 700; }
.k07-fb-entry-code { font-family: var(--k07-font-mono); font-size: 10px; color: var(--k07-accent); font-weight: 700; }
.k07-fb-toasts { position: absolute; left: 12px; bottom: 12px; width: min(304px, calc(100% - 24px)); z-index: 25; display: flex; flex-direction: column; gap: 6px; pointer-events: none; }
.k07-fb-toast { position: relative; overflow: hidden; pointer-events: auto; background: var(--k07-surface); border: 1px solid var(--k07-border-strong); border-left: 3px solid var(--k07-accent); padding: 8px 10px 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; box-shadow: 0 4px 12px rgba(17, 19, 24, 0.12); animation: k07-toast-in 200ms var(--k07-ease); }
@keyframes k07-toast-in { from { opacity: 0; transform: translate3d(0, 8px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
.k07-fb-toast-body { min-width: 0; }
.k07-fb-toast-stamp { display: block; font-family: var(--k07-font-mono); font-variant-numeric: tabular-nums; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; color: var(--k07-accent); }
.k07-fb-toast-msg { display: block; font-size: 11px; font-weight: 600; color: var(--k07-text); }
.k07-fb-toast-dismiss { appearance: none; border: 0; background: transparent; color: var(--k07-muted); font-size: 14px; line-height: 1; cursor: pointer; padding: 2px 4px; }
.k07-fb-toast-dismiss:hover { color: var(--k07-accent); }
.k07-fb-toast-timer { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--k07-accent); transform-origin: left center; animation-name: k07-toast-drain; animation-timing-function: linear; animation-fill-mode: forwards; }
@keyframes k07-toast-drain { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) {
  .k07-fb-stage, .k07-fb-stage *, .k07-fb-stage *::before, .k07-fb-stage *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function DrawerToastBadge({
  className = '',
  entries = DEFAULT_ENTRIES,
  toastDurationMs = 3400,
  defaultDrawerOpen = false,
}: DrawerToastBadgeProps): React.ReactElement {
  const safeEntries = entries.length > 0 ? entries : DEFAULT_ENTRIES;
  const uid = useId();
  const [drawerOpen, setDrawerOpen] = useState<boolean>(defaultDrawerOpen);
  const [hallB, setHallB] = useState<boolean>(false);
  const [activeEntryId, setActiveEntryId] = useState<string>(safeEntries[0].id);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const seqRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (stamp: string, message: string) => {
      seqRef.current += 1;
      const id = seqRef.current;
      setToasts((prev) => {
        const trimmed = prev.length >= 2 ? prev.slice(prev.length - 1) : prev;
        return [...trimmed, { id, stamp, message }];
      });
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, toastDurationMs);
      timersRef.current.set(id, timer);
    },
    [toastDurationMs]
  );

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setDrawerOpen(false);
    if (restoreFocus) {
      openBtnRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
    };
  }, []);

  const activeEntry = safeEntries.find((e) => e.id === activeEntryId) || safeEntries[0];

  return (
    <div
      className={['k07-root', 'k07-fb-stage', drawerOpen ? 'k07-is-open' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      <style>{STYLES}</style>
      <div className="k07-fb-badges">
        <span className="k07-fb-badge">
          <span className="k07-fb-beacon" aria-hidden="true" />
          <span>ON VIEW · 展期开放</span>
        </span>
        <span className="k07-fb-badge k07-fb-badge-ink">
          <span className="k07-fb-sq" aria-hidden="true" />
          <span>CALIBRATED · ±0.01</span>
        </span>
        <button
          type="button"
          className="k07-fb-badge k07-fb-badge-btn"
          aria-pressed={hallB}
          onClick={() => {
            const next = !hallB;
            setHallB(next);
            pushToast(
              `HALL · ${next ? 'B' : 'A'}`,
              next ? '已切换至 B 馆精密游标仪器展区' : '已切换至 A 馆苏黎世建筑网格展区'
            );
          }}
        >
          {hallB ? 'HALL B · 仪器厅' : 'HALL A · 建筑馆'}
        </button>
      </div>

      <div className="k07-fb-console">
        <div className="k07-fb-console-kicker">
          <span>INDEX WORKBENCH · ZH-07</span>
          <span className="k07-fb-active-code">ACTIVE: {activeEntry.label}</span>
        </div>
        <h3 className="k07-fb-console-title">建筑档案索引抽屉与印章通知</h3>
        <p className="k07-fb-console-desc">在独立画布内滑出侧边档案目录，或推送自动消退的瑞士坐标检验通知。</p>
        <div className="k07-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k07-fb-btn-primary"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            打开档案抽屉
          </button>
          <button
            type="button"
            className="k07-fb-btn-secondary"
            onClick={() => {
              const nextNum = seqRef.current + 1;
              const msg = SAMPLE_MESSAGES[(nextNum - 1) % SAMPLE_MESSAGES.length];
              pushToast(`STAMP · ${String(nextNum).padStart(2, '0')}`, msg);
            }}
          >
            发送印章通知
          </button>
        </div>
      </div>

      <div className="k07-fb-backdrop" aria-hidden="true" onClick={() => closeDrawer(true)} />

      <aside
        className="k07-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-drawer-title`}
        aria-hidden={!drawerOpen}
      >
        <div className="k07-fb-drawer-head">
          <span id={`${uid}-drawer-title`}>INDEX DRAWER · ZH-07</span>
          <button
            ref={closeBtnRef}
            type="button"
            className="k07-fb-close"
            aria-label="关闭档案抽屉"
            onClick={() => closeDrawer(true)}
          >
            ×
          </button>
        </div>
        <div className="k07-fb-drawer-list">
          {safeEntries.map((entry) => {
            const isSelected = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                className={isSelected ? 'k07-fb-entry k07-is-active' : 'k07-fb-entry'}
                onClick={() => {
                  setActiveEntryId(entry.id);
                  closeDrawer(true);
                  pushToast(`${entry.code} · LOADED`, `已调阅档案：${entry.label}`);
                }}
              >
                <span className="k07-fb-entry-name">{entry.label}</span>
                <span className="k07-fb-entry-code">{entry.code}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="k07-fb-toasts" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k07-fb-toast" role="status">
            <div className="k07-fb-toast-body">
              <span className="k07-fb-toast-stamp">{toast.stamp}</span>
              <span className="k07-fb-toast-msg">{toast.message}</span>
            </div>
            <button
              type="button"
              className="k07-fb-toast-dismiss"
              aria-label="关闭通知"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
            <span
              className="k07-fb-toast-timer"
              style={{ animationDuration: `${toastDurationMs}ms` }}
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
