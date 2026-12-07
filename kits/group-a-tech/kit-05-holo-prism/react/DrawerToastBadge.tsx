import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface PrismToastItem {
  id: number;
  tone: 'ok' | 'warn';
  message: string;
}

export interface DrawerToastBadgeProps {
  drawerTitle?: string;
  badges?: readonly string[];
  className?: string;
}

const DEFAULT_BADGES: readonly string[] = ['532nm LOCK', '24.6°C'];

const STYLES = `
@keyframes k05-vlt-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.84); }
}
.k05-vlt-root {
  color-scheme: dark;
  position: relative;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  min-height: 300px;
  margin: 0 auto;
  padding: 106px 12px 14px;
  border-radius: 18px;
  background-color: var(--k05-bg, #0b0918);
  background-image:
    radial-gradient(circle at 20% 20%, rgba(192, 132, 252, 0.14), transparent 50%),
    radial-gradient(circle at 85% 80%, rgba(56, 242, 230, 0.12), transparent 50%);
  color: var(--k05-text, #f3eeff);
  font-family: var(--k05-font-sans, "Inter", "PingFang SC", system-ui, sans-serif);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: 0 22px 46px -18px rgba(4, 2, 14, 0.92), inset 0 1px 0 rgba(243, 238, 255, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k05-vlt-root, .k05-vlt-root *, .k05-vlt-root *::before, .k05-vlt-root *::after { box-sizing: border-box; }
.k05-vlt-toasts {
  position: absolute;
  top: 8px;
  left: 10px;
  right: 10px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}
.k05-vlt-toast {
  height: 26px;
  max-height: 26px;
  padding: 0 8px 0 10px;
  border-radius: 999px;
  background: rgba(21, 17, 42, 0.96);
  border: 1px solid rgba(192, 132, 252, 0.48);
  box-shadow: 0 8px 18px -8px rgba(4, 2, 14, 0.9);
  display: flex;
  align-items: center;
  gap: 7px;
  pointer-events: auto;
  overflow: hidden;
}
.k05-vlt-toast[data-tone="warn"] { border-color: rgba(251, 111, 146, 0.62); }
.k05-vlt-toast-cap {
  width: 6px;
  height: 14px;
  border-radius: 999px;
  flex-shrink: 0;
  background: linear-gradient(180deg, var(--k05-accent, #c084fc), var(--k05-accent-alt, #38f2e6));
}
.k05-vlt-toast[data-tone="warn"] .k05-vlt-toast-cap {
  background: linear-gradient(180deg, var(--k05-prism-gold, #f6cf57), var(--k05-danger, #fb6f92));
}
.k05-vlt-toast-msg {
  flex: 1 1 auto;
  min-width: 0;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k05-text, #f3eeff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-vlt-toast-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k05-muted, #b4a9d6);
  font-size: 13px;
  line-height: 1;
  padding: 2px 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.k05-vlt-toast-x:hover { color: var(--k05-text, #f3eeff); }
.k05-vlt-console {
  padding: 13px;
  border-radius: 15px;
  background: var(--k05-surface, #15112a);
  border: 1px solid var(--k05-border, #2c2452);
  box-shadow: inset 0 1px 0 rgba(243, 238, 255, 0.16);
}
.k05-vlt-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 12px; }
.k05-vlt-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 999px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  font-weight: 700;
  background: var(--k05-surface-2, #1d173a);
  border: 1px solid rgba(192, 132, 252, 0.36);
  color: var(--k05-text, #f3eeff);
  white-space: nowrap;
}
.k05-vlt-badge-live { border-color: rgba(56, 242, 230, 0.45); color: var(--k05-accent-alt, #38f2e6); }
.k05-vlt-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--k05-accent-alt, #38f2e6);
  box-shadow: 0 0 8px var(--k05-accent-alt, #38f2e6);
  animation: k05-vlt-pulse 1.8s ease-in-out infinite;
}
.k05-vlt-actions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k05-vlt-btn {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  border-radius: 11px;
  padding: 9px 6px;
  background: var(--k05-surface-2, #1d173a);
  color: var(--k05-text, #f3eeff);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-vlt-btn:hover { border-color: var(--k05-accent, #c084fc); background: #271f4d; }
.k05-vlt-btn-primary { border-color: rgba(56, 242, 230, 0.55); background: linear-gradient(125deg, rgba(192, 132, 252, 0.28), rgba(56, 242, 230, 0.2)); }
.k05-vlt-btn-warn { border-color: rgba(251, 111, 146, 0.48); color: var(--k05-danger, #fb6f92); }
.k05-vlt-sub {
  margin-top: 10px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  color: var(--k05-muted, #b4a9d6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-vlt-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(7, 5, 18, 0.62); }
.k05-vlt-drawer {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  max-height: 176px;
  z-index: 20;
  padding: 12px;
  border-radius: 16px;
  background: linear-gradient(180deg, #211a42 0%, var(--k05-surface, #15112a) 100%);
  border: 1px solid rgba(192, 132, 252, 0.58);
  box-shadow: 0 -14px 32px rgba(4, 2, 14, 0.85), inset 0 1px 0 rgba(243, 238, 255, 0.28);
}
.k05-vlt-backdrop[hidden], .k05-vlt-drawer[hidden] { display: none !important; }
.k05-vlt-sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k05-vlt-sheet-title { margin: 0; font-size: 13px; font-weight: 700; color: var(--k05-text, #f3eeff); }
.k05-vlt-sheet-ctrls { display: inline-flex; align-items: center; gap: 6px; }
.k05-vlt-lock {
  appearance: none;
  border: 1px solid rgba(56, 242, 230, 0.45);
  background: var(--k05-bg, #0b0918);
  color: var(--k05-accent-alt, #38f2e6);
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 999px;
  cursor: pointer;
}
.k05-vlt-lock[aria-pressed="true"] { background: rgba(56, 242, 230, 0.2); color: var(--k05-text, #f3eeff); }
.k05-vlt-close {
  appearance: none;
  border: 1px solid var(--k05-border, #2c2452);
  background: var(--k05-bg, #0b0918);
  color: var(--k05-text, #f3eeff);
  width: 26px;
  height: 26px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k05-vlt-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.k05-vlt-tile { padding: 8px; border-radius: 10px; background: var(--k05-bg, #0b0918); border: 1px solid var(--k05-border, #2c2452); min-width: 0; }
.k05-vlt-tile-k { display: block; font-size: 10px; color: var(--k05-muted, #b4a9d6); }
.k05-vlt-tile-v {
  display: block;
  margin-top: 3px;
  font-family: var(--k05-font-mono, ui-monospace, Menlo, monospace);
  font-size: 12px;
  font-weight: 700;
  color: var(--k05-accent-alt, #38f2e6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k05-vlt-btn:focus-visible, .k05-vlt-lock:focus-visible, .k05-vlt-close:focus-visible, .k05-vlt-toast-x:focus-visible {
  outline: 2px solid var(--k05-accent-alt, #38f2e6);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k05-vlt-root, .k05-vlt-root *, .k05-vlt-root *::before, .k05-vlt-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function DrawerToastBadge({
  drawerTitle = 'LYRA 晶幕光路诊断面板',
  badges = DEFAULT_BADGES,
  className = ''
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const titleId = `k05-vlt-${uid}-title`;

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [polarLocked, setPolarLocked] = useState<boolean>(false);
  const [toasts, setToasts] = useState<readonly PrismToastItem[]>([]);

  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const seqRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: 'ok' | 'warn', message: string) => {
      seqRef.current += 1;
      const id = seqRef.current;
      const entry: PrismToastItem = { id, tone, message: `#${id} · ${message}` };

      setToasts((prev) => {
        const next = [...prev, entry];
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });

      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
      timersRef.current.set(id, timer);
    },
    []
  );

  const openDrawer = () => {
    setDrawerOpen(true);
  };

  const closeDrawer = useCallback(() => {
    openBtnRef.current?.focus({ preventScroll: true });
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k05-vlt-root${className ? ` ${className}` : ''}`} aria-label="底部晶幕抽屉与顶栏光谱通知组">
        <div className="k05-vlt-toasts" aria-live="polite" aria-label="光谱通告泊位">
          {toasts.map((toast) => (
            <div key={toast.id} className="k05-vlt-toast" data-tone={toast.tone} role="status">
              <span className="k05-vlt-toast-cap" aria-hidden="true" />
              <span className="k05-vlt-toast-msg">{toast.message}</span>
              <button
                type="button"
                className="k05-vlt-toast-x"
                aria-label="关闭通告"
                onClick={() => dismissToast(toast.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="k05-vlt-console">
          <div className="k05-vlt-badges">
            <span className="k05-vlt-badge k05-vlt-badge-live">
              <span className="k05-vlt-dot" aria-hidden="true" />
              WAVEGUIDE LIVE
            </span>
            {badges.map((b) => (
              <span key={b} className="k05-vlt-badge">
                {b}
              </span>
            ))}
          </div>

          <div className="k05-vlt-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k05-vlt-btn k05-vlt-btn-primary"
              aria-expanded={drawerOpen}
              onClick={openDrawer}
            >
              展开晶幕面板
            </button>
            <button
              type="button"
              className="k05-vlt-btn"
              onClick={() => pushToast('ok', '532nm 波导干涉闭环校准完成 (0.03λ)')}
            >
              校准光谱通告
            </button>
            <button
              type="button"
              className="k05-vlt-btn k05-vlt-btn-warn"
              onClick={() => pushToast('warn', '638nm 边缘色散偏移 +0.08° · 建议校准')}
            >
              色散偏移预警
            </button>
          </div>

          <div className="k05-vlt-sub">
            {drawerOpen ? '底部晶幕诊断面板已展开 · 按 Esc 可收起' : '顶栏预留独立光谱通知通道 · 底部晶幕面板待命'}
          </div>
        </div>

        <div className="k05-vlt-backdrop" hidden={!drawerOpen} aria-hidden={!drawerOpen} onClick={closeDrawer} />

        <aside
          className="k05-vlt-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={!drawerOpen}
          data-open={drawerOpen ? '1' : '0'}
          hidden={!drawerOpen}
        >
          <div className="k05-vlt-sheet-head">
            <h4 id={titleId} className="k05-vlt-sheet-title">
              {drawerTitle}
            </h4>
            <div className="k05-vlt-sheet-ctrls">
              <button
                type="button"
                className="k05-vlt-lock"
                aria-pressed={polarLocked}
                onClick={() => {
                  const next = !polarLocked;
                  setPolarLocked(next);
                  pushToast('ok', next ? '晶幕偏振锁已锁定 90°' : '晶幕偏振锁已释放');
                }}
              >
                {polarLocked ? '偏振锁: 开' : '偏振锁: 关'}
              </button>
              <button ref={closeBtnRef} type="button" className="k05-vlt-close" aria-label="关闭晶幕面板" onClick={closeDrawer}>
                ×
              </button>
            </div>
          </div>

          <div className="k05-vlt-tiles">
            <div className="k05-vlt-tile">
              <span className="k05-vlt-tile-k">入射光强</span>
              <span className="k05-vlt-tile-v">14.2 mW</span>
            </div>
            <div className="k05-vlt-tile">
              <span className="k05-vlt-tile-k">偏振态</span>
              <span className="k05-vlt-tile-v">{polarLocked ? 'LOCK 90°' : 'FREE 0°'}</span>
            </div>
            <div className="k05-vlt-tile">
              <span className="k05-vlt-tile-k">波前残差</span>
              <span className="k05-vlt-tile-v">0.03 λ</span>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}

export default DrawerToastBadge;
