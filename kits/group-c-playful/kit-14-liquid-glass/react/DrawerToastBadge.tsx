import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  className?: string;
  defaultDrawerOpen?: boolean;
  defaultConnected?: boolean;
  toastDurationMs?: number;
}

interface GlassToast {
  id: number;
  text: string;
}

const MESSAGES = ['已同步空间音频配置', '光学通透校准完成', '已切换至 32-bit 无损解码'];

const STYLES = `
.k14-fb-stage,
.k14-fb-stage *,
.k14-fb-stage *::before,
.k14-fb-stage *::after {
  box-sizing: border-box;
}
.k14-fb-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  min-height: 310px;
  margin: 0 auto;
  padding: 20px 18px;
  border-radius: 26px;
  background: linear-gradient(135deg, var(--k14-bg, #eef4ff) 0%, #f5f7ff 50%, #eef7ff 100%);
  color: var(--k14-text, #1d1d1f);
  font-family: var(--k14-font, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 14px 36px -12px rgba(15, 42, 86, 0.14);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k14-fb-mesh { position: absolute; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; overflow: clip; }
.k14-fb-orb { position: absolute; border-radius: 999px; }
.k14-fb-orb-1 {
  width: 240px; height: 240px; top: -65px; left: -35px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.5) 0%, rgba(56, 189, 248, 0.16) 46%, transparent 72%);
}
.k14-fb-orb-2 {
  width: 220px; height: 220px; bottom: -70px; right: -35px;
  background: radial-gradient(circle, rgba(196, 181, 253, 0.5) 0%, rgba(249, 168, 212, 0.18) 46%, transparent 72%);
}
.k14-fb-badges { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.k14-badge-live {
  display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.96), 0 4px 12px -4px rgba(15, 42, 86, 0.12);
  font-size: 11.5px; font-weight: 600;
}
.k14-sonar { position: relative; width: 9px; height: 9px; display: inline-flex; align-items: center; justify-content: center; }
.k14-sonar-ring {
  position: absolute; inset: -2px; border-radius: 999px;
  background: rgba(16, 185, 129, 0.5);
  animation: k14-sonar-pulse 1.9s ease-out infinite;
}
.k14-sonar-dot { position: relative; width: 7px; height: 7px; border-radius: 999px; background: #10b981; }
.k14-badge-live[data-k14-connected="false"] .k14-sonar-ring { background: rgba(245, 158, 11, 0.48); }
.k14-badge-live[data-k14-connected="false"] .k14-sonar-dot { background: #f59e0b; }
@keyframes k14-sonar-pulse {
  0% { transform: scale(0.7); opacity: 0.9; }
  100% { transform: scale(2.3); opacity: 0; }
}
.k14-badge-prism {
  padding: 5px 11px; border-radius: 999px;
  background: linear-gradient(135deg, rgba(0, 113, 227, 0.14), rgba(196, 181, 253, 0.34), rgba(249, 168, 212, 0.24));
  border: 1px solid rgba(255, 255, 255, 0.9);
  font-size: 11.5px; font-weight: 600; color: var(--k14-accent-deep, #0058b0);
}
.k14-badge-ver {
  padding: 5px 10px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.56); border: 1px solid rgba(255, 255, 255, 0.84);
  font-size: 11px; color: var(--k14-text-secondary, #515158);
}
.k14-fb-console {
  position: relative; z-index: 2; padding: 16px; border-radius: 22px;
  background: var(--k14-glass-bg, linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(244, 249, 255, 0.58)));
  -webkit-backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  backdrop-filter: var(--k14-blur, blur(22px) saturate(185%));
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: var(--k14-shadow-glass, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.94), 0 14px 34px -10px rgba(15, 42, 86, 0.14));
  display: flex; flex-direction: column; gap: 12px;
}
.k14-fb-desc { margin: 0; font-size: 13px; color: var(--k14-text-secondary, #515158); }
.k14-fb-btns { display: flex; flex-wrap: wrap; gap: 9px; }
.k14-fb-btn-primary {
  padding: 9px 16px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.45);
  background: linear-gradient(180deg, #0a74df 0%, #005ec4 100%);
  color: #ffffff; font-family: inherit; font-size: 12.5px; font-weight: 600;
  box-shadow: var(--k14-shadow-accent, inset 0 1.5px 1.5px rgba(255, 255, 255, 0.48), 0 10px 22px -6px rgba(0, 113, 227, 0.4));
  cursor: pointer; transition: transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-fb-btn-primary:hover { transform: translateY(-1px); }
.k14-fb-btn-glass {
  padding: 9px 15px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.88);
  background: rgba(255, 255, 255, 0.78); color: var(--k14-text, #1d1d1f);
  font-family: inherit; font-size: 12.5px; font-weight: 600;
  box-shadow: var(--k14-shadow-pill, inset 0 1.5px 1px rgba(255, 255, 255, 0.96), 0 6px 14px -4px rgba(15, 42, 86, 0.1));
  cursor: pointer; transition: transform 240ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-fb-btn-glass:hover { transform: translateY(-1px); }
.k14-fb-btn-ghost {
  padding: 9px 14px; border-radius: 999px; border: 1px solid rgba(0, 113, 227, 0.22);
  background: rgba(255, 255, 255, 0.42); color: var(--k14-accent, #0071e3);
  font-family: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer;
  transition: background-color 220ms ease;
}
.k14-fb-btn-ghost:hover { background: rgba(255, 255, 255, 0.78); }
.k14-drawer-scrim {
  position: absolute; inset: 0; z-index: 16;
  background: rgba(15, 34, 68, 0.18);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  opacity: 0; pointer-events: none; transition: opacity 280ms ease;
}
.k14-fb-stage[data-k14-drawer="open"] .k14-drawer-scrim { opacity: 1; pointer-events: auto; }
.k14-drawer-sheet {
  position: absolute; top: 10px; right: 10px; bottom: 10px; z-index: 22;
  width: min(278px, 86%); padding: 16px; border-radius: 22px;
  background: linear-gradient(155deg, rgba(255, 255, 255, 0.9) 0%, rgba(242, 248, 255, 0.78) 100%);
  -webkit-backdrop-filter: blur(24px) saturate(190%); backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.94);
  box-shadow: inset 0 1.5px 1.5px rgba(255, 255, 255, 1), -12px 16px 36px -8px rgba(15, 42, 86, 0.2);
  display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
  transform: translate3d(114%, 0, 0);
  visibility: hidden;
  pointer-events: none;
  transition: transform 400ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)),
    visibility 0ms linear 400ms;
}
.k14-fb-stage[data-k14-drawer="open"] .k14-drawer-sheet {
  transform: translate3d(0, 0, 0);
  visibility: visible;
  pointer-events: auto;
  transition: transform 400ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1)),
    visibility 0ms linear 0ms;
}
.k14-drawer-head { display: flex; align-items: center; justify-content: space-between; }
.k14-drawer-title { margin: 0; font-size: 14.5px; font-weight: 700; }
.k14-drawer-close {
  width: 28px; height: 28px; padding: 0; border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.9); background: rgba(255, 255, 255, 0.78);
  color: var(--k14-text-secondary, #515158); font-size: 16px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.k14-drawer-switches { display: flex; flex-direction: column; gap: 9px; margin-top: 12px; }
.k14-switch-row {
  width: 100%; padding: 10px 12px; border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.88); background: rgba(255, 255, 255, 0.62);
  color: var(--k14-text, #1d1d1f); font-family: inherit; font-size: 12.5px; font-weight: 600;
  display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer;
}
.k14-switch-track {
  position: relative; width: 38px; height: 22px; border-radius: 999px;
  background: rgba(15, 42, 86, 0.16); flex-shrink: 0; transition: background-color 240ms ease;
}
.k14-switch-thumb {
  position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 999px;
  background: #ffffff; box-shadow: 0 2px 5px rgba(15, 42, 86, 0.22);
  transition: transform 280ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
.k14-switch-row[aria-checked="true"] .k14-switch-track { background: var(--k14-accent, #0071e3); }
.k14-switch-row[aria-checked="true"] .k14-switch-thumb { transform: translateX(16px); }
.k14-toast-stack {
  position: absolute; top: 14px; right: 14px; z-index: 30;
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
  pointer-events: none; max-width: calc(100% - 28px);
}
.k14-toast {
  pointer-events: auto; display: inline-flex; align-items: center; gap: 9px;
  padding: 8px 10px 8px 13px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  -webkit-backdrop-filter: blur(18px) saturate(185%); backdrop-filter: blur(18px) saturate(185%);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), 0 10px 24px -6px rgba(15, 42, 86, 0.2);
  font-size: 12px; font-weight: 600;
  animation: k14-toast-float 320ms var(--k14-ease-spring, cubic-bezier(0.22, 1, 0.36, 1));
}
@keyframes k14-toast-float {
  from { opacity: 0; transform: translate3d(0, -10px, 0) scale(0.96); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
.k14-toast-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--k14-accent, #0071e3); flex-shrink: 0; }
.k14-toast-close {
  width: 22px; height: 22px; padding: 0; border-radius: 999px; border: 0;
  background: rgba(15, 42, 86, 0.08); color: var(--k14-text-secondary, #515158);
  font-size: 13px; cursor: pointer; line-height: 1;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .k14-fb-console, .k14-drawer-sheet, .k14-toast { background: rgba(255, 255, 255, 0.94); }
}
.k14-fb-stage :focus-visible {
  outline: none;
  box-shadow: var(--k14-focus-ring, 0 0 0 3px rgba(0, 113, 227, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.95));
}
@media (prefers-reduced-motion: reduce) {
  .k14-fb-stage *,
  .k14-fb-stage *::before,
  .k14-fb-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k14-fb-stage .k14-drawer-sheet,
  .k14-fb-stage .k14-drawer-sheet *,
  .k14-fb-stage .k14-drawer-sheet *::before,
  .k14-fb-stage .k14-drawer-sheet *::after,
  .k14-fb-stage .k14-drawer-scrim {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  className = '',
  defaultDrawerOpen = false,
  defaultConnected = true,
  toastDurationMs = 3400,
}: DrawerToastBadgeProps) {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(defaultDrawerOpen);
  const [connected, setConnected] = useState<boolean>(defaultConnected);
  const [headTracking, setHeadTracking] = useState<boolean>(true);
  const [opticalAnc, setOpticalAnc] = useState<boolean>(true);
  const [toasts, setToasts] = useState<GlassToast[]>([]);

  const titleId = useId();
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const prevOpenRef = useRef<boolean>(defaultDrawerOpen);
  const msgIdxRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);
  const toastIdsRef = useRef<number[]>([]);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const t = timersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timersRef.current.delete(id);
    }
    toastIdsRef.current = toastIdsRef.current.filter((existingId) => existingId !== id);
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string) => {
      const id = nextIdRef.current++;
      const nextIds = [...toastIdsRef.current, id];
      while (nextIds.length > 3) {
        const evictedId = nextIds.shift();
        if (evictedId !== undefined) {
          const oldTimer = timersRef.current.get(evictedId);
          if (oldTimer !== undefined) {
            window.clearTimeout(oldTimer);
            timersRef.current.delete(evictedId);
          }
        }
      }
      toastIdsRef.current = nextIds;
      const safeToastMs = Number.isFinite(toastDurationMs) && toastDurationMs > 0 ? toastDurationMs : 3400;
      const timer = window.setTimeout(() => dismissToast(id), safeToastMs);
      timersRef.current.set(id, timer);
      setToasts((prev) => [...prev, { id, text }].slice(-3));
    },
    [dismissToast, toastDurationMs]
  );

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setDrawerOpen(false);
    if (restoreFocus) openBtnRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const el = drawerRef.current as (HTMLElement & { inert?: boolean }) | null;
    if (el) {
      el.inert = !drawerOpen;
    }
    if (drawerOpen && !prevOpenRef.current) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
    prevOpenRef.current = drawerOpen;
  }, [drawerOpen]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
      toastIdsRef.current = [];
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!drawerOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer(true);
      return;
    }
    if (e.key === 'Tab' && drawerRef.current) {
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !drawerRef.current.contains(active)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !drawerRef.current.contains(active)) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  };

  return (
    <div
      className={`k14-stage k14-fb-stage ${className}`.trim()}
      data-k14-drawer={drawerOpen ? 'open' : 'closed'}
      onKeyDown={handleKeyDown}
    >
      <style>{STYLES}</style>
      <div className="k14-fb-mesh" aria-hidden="true">
        <span className="k14-fb-orb k14-fb-orb-1" />
        <span className="k14-fb-orb k14-fb-orb-2" />
      </div>

      <div className="k14-fb-badges">
        <span className="k14-badge-live" data-k14-connected={connected ? 'true' : 'false'}>
          <span className="k14-sonar" aria-hidden="true">
            <span className="k14-sonar-ring" />
            <span className="k14-sonar-dot" />
          </span>
          <span>{connected ? '空间声场已连接' : '低功耗待机中'}</span>
        </span>
        <span className="k14-badge-prism">液态增透 Pro</span>
        <span className="k14-badge-ver">固件 v2.6.4</span>
      </div>

      <div className="k14-fb-console">
        <p className="k14-fb-desc">清漪声学浮层控制台 · 体验容器内液态抽屉、通告与实时状态胶囊</p>
        <div className="k14-fb-btns">
          <button
            ref={openBtnRef}
            type="button"
            className="k14-fb-btn-primary"
            onClick={() => setDrawerOpen(true)}
          >
            打开声场抽屉
          </button>
          <button
            type="button"
            className="k14-fb-btn-glass"
            onClick={() => {
              const msg = MESSAGES[msgIdxRef.current % MESSAGES.length];
              msgIdxRef.current += 1;
              pushToast(msg);
            }}
          >
            弹出液态通告
          </button>
          <button
            type="button"
            className="k14-fb-btn-ghost"
            onClick={() => {
              const next = !connected;
              setConnected(next);
              pushToast(next ? '已恢复 Aura Glass 空间连接' : '已切换至低功耗待机模式');
            }}
          >
            切换连接态
          </button>
        </div>
      </div>

      <div className="k14-drawer-scrim" aria-hidden="true" onClick={() => closeDrawer(true)} />

      <aside
        ref={drawerRef}
        className="k14-drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-hidden={!drawerOpen}
        aria-labelledby={titleId}
      >
        <div>
          <div className="k14-drawer-head">
            <h3 className="k14-drawer-title" id={titleId}>
              空间声场设置
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k14-drawer-close"
              aria-label="关闭声场设置抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>

          <div className="k14-drawer-switches">
            <button
              type="button"
              className="k14-switch-row"
              role="switch"
              aria-checked={headTracking}
              onClick={() => setHeadTracking((v) => !v)}
            >
              <span>自适应头部追踪</span>
              <span className="k14-switch-track" aria-hidden="true">
                <span className="k14-switch-thumb" />
              </span>
            </button>

            <button
              type="button"
              className="k14-switch-row"
              role="switch"
              aria-checked={opticalAnc}
              onClick={() => setOpticalAnc((v) => !v)}
            >
              <span>光学通透降噪</span>
              <span className="k14-switch-track" aria-hidden="true">
                <span className="k14-switch-thumb" />
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          className="k14-fb-btn-primary"
          style={{ width: '100%' }}
          onClick={() => {
            closeDrawer(true);
            pushToast('空间声场参数已实时应用');
          }}
        >
          应用并关闭
        </button>
      </aside>

      <div className="k14-toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k14-toast">
            <span className="k14-toast-dot" aria-hidden="true" />
            <span>{toast.text}</span>
            <button
              type="button"
              className="k14-toast-close"
              aria-label="关闭通告"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
