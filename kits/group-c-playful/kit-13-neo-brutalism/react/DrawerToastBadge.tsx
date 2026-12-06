import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  defaultDrawerOpen?: boolean;
  initialCartCount?: number;
  className?: string;
}

interface ToastEntry {
  id: number;
  text: string;
  bg: string;
  fg: string;
}

const STYLES = `
.k13-fb-root,
.k13-fb-root *,
.k13-fb-root *::before,
.k13-fb-root *::after {
  box-sizing: border-box;
}
.k13-fb-stage {
  position: relative;
  overflow: hidden;
  overflow: clip;
  width: 100%;
  max-width: 540px;
  min-height: 300px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k13-bg, #fffbeb);
  background-image: radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px);
  background-size: 14px 14px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: var(--k13-radius-md, 6px);
  box-shadow: var(--k13-shadow-md, 5px 5px 0 #111111);
  color: var(--k13-text, #111111);
  font-family: var(--k13-font-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
[data-canvas-theme="dark"] .k13-fb-stage {
  box-shadow: 0 0 0 2px var(--k13-accent, #ffde00), 6px 6px 0 var(--k13-accent-alt, #ff2e93);
}
.k13-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.k13-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-size: 11.5px;
  font-weight: 900;
}
.k13-fb-badge-live { background: var(--k13-accent-mint, #00e599); color: var(--k13-text, #111111); }
.k13-fb-pulse-wrap {
  position: relative;
  width: 9px;
  height: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k13-fb-pulse-ring {
  position: absolute;
  inset: -2px;
  border-radius: 999px;
  background: var(--k13-accent-alt, #ff2e93);
  animation: k13-pulse 1.6s ease-out infinite;
}
.k13-fb-pulse-dot { position: relative; width: 7px; height: 7px; border-radius: 999px; background: var(--k13-border, #111111); }
@keyframes k13-pulse {
  0% { transform: scale(0.75); opacity: 0.9; }
  100% { transform: scale(2.1); opacity: 0; }
}
.k13-fb-badge-stock { background: var(--k13-accent, #ffde00); color: var(--k13-text, #111111); transform: rotate(-2deg); }
.k13-fb-badge-drop {
  background: var(--k13-border, #111111);
  color: var(--k13-accent, #ffde00);
  font-family: var(--k13-font-mono, ui-monospace, monospace);
}
.k13-fb-deck {
  background: var(--k13-surface, #ffffff);
  border: 3px solid var(--k13-border, #111111);
  border-radius: 6px;
  box-shadow: 5px 5px 0 var(--k13-border, #111111);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.k13-fb-prompt { margin: 0; font-size: 13px; font-weight: 800; }
.k13-fb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.k13-fb-btn {
  padding: 8px 12px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 3px 3px 0 var(--k13-border, #111111);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 900;
  cursor: pointer;
  transition: transform 90ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15)), box-shadow 90ms ease;
}
.k13-fb-btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--k13-border, #111111); }
.k13-fb-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--k13-border, #111111); }
.k13-fb-btn-yellow { background: var(--k13-accent, #ffde00); color: var(--k13-text, #111111); }
.k13-fb-btn-pink { background: var(--k13-accent-alt, #ff2e93); color: var(--k13-text, #111111); }
.k13-fb-btn-blue { background: var(--k13-accent-blue, #2563eb); color: var(--k13-surface, #ffffff); }
.k13-fb-backdrop {
  position: absolute;
  inset: 0;
  z-index: 15;
  background: rgba(17, 17, 17, 0.46);
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease;
}
.k13-fb-stage[data-k13-drawer="open"] .k13-fb-backdrop { opacity: 1; pointer-events: auto; }
.k13-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  width: min(272px, 86%);
  background: var(--k13-bg, #fffbeb);
  border-left: 3px solid var(--k13-border, #111111);
  box-shadow: -5px 0 0 rgba(17, 17, 17, 0.2);
  padding: 13px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transform: translateX(104%);
  visibility: hidden;
  pointer-events: none;
  transition: transform 240ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    visibility 0ms linear 240ms;
}
.k13-fb-stage[data-k13-drawer="open"] .k13-fb-drawer {
  transform: translateX(0);
  visibility: visible;
  pointer-events: auto;
  transition: transform 240ms var(--k13-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    visibility 0ms linear 0ms;
}
.k13-fb-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 2.5px solid var(--k13-border, #111111);
}
.k13-fb-drawer-title { margin: 0; font-size: 14.5px; font-weight: 900; }
.k13-fb-close {
  width: 28px;
  height: 28px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  box-shadow: 2px 2px 0 var(--k13-border, #111111);
  font-size: 15px;
  font-weight: 900;
  cursor: pointer;
}
.k13-fb-items { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.k13-fb-item {
  padding: 8px;
  background: var(--k13-surface, #ffffff);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k13-fb-item-name { font-size: 12px; font-weight: 800; }
.k13-fb-item-price {
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  color: var(--k13-muted, #4b5563);
}
.k13-fb-stepper { display: inline-flex; align-items: center; gap: 4px; }
.k13-fb-step-btn {
  width: 22px;
  height: 22px;
  padding: 0;
  background: var(--k13-accent, #ffde00);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 3px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  line-height: 1;
}
.k13-fb-qty {
  min-width: 16px;
  text-align: center;
  font-family: var(--k13-font-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 900;
}
.k13-fb-foot {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 2px dashed var(--k13-border, #111111);
}
.k13-fb-total-row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 900; }
.k13-fb-total-val { font-family: var(--k13-font-mono, ui-monospace, monospace); font-size: 17px; }
.k13-fb-toasts {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 30;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k13-fb-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border: 2.5px solid var(--k13-border, #111111);
  border-radius: 5px;
  box-shadow: 4px 4px 0 var(--k13-border, #111111);
  font-size: 12px;
  font-weight: 900;
  animation: k13-toast-in 180ms var(--k13-ease-snap, cubic-bezier(0.2, 0.9, 0.3, 1.15));
}
@keyframes k13-toast-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.k13-fb-toast-x {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  padding: 0;
  background: var(--k13-surface, #ffffff);
  color: var(--k13-text, #111111);
  border: 2px solid var(--k13-border, #111111);
  border-radius: 3px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  line-height: 1;
}
.k13-fb-root :focus-visible { outline: 3px solid var(--k13-accent-blue, #2563eb); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k13-fb-root *,
  .k13-fb-root *::before,
  .k13-fb-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k13-fb-stage .k13-fb-drawer,
  .k13-fb-stage .k13-fb-drawer *,
  .k13-fb-stage .k13-fb-drawer *::before,
  .k13-fb-stage .k13-fb-drawer *::after,
  .k13-fb-stage .k13-fb-backdrop {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  defaultDrawerOpen = false,
  initialCartCount = 2,
  className = '',
}: DrawerToastBadgeProps) {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(defaultDrawerOpen);
  const [toyQty, setToyQty] = useState<number>(Math.max(1, initialCartCount - 1));
  const [stickerQty, setStickerQty] = useState<number>(initialCartCount > 1 ? 1 : 0);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const titleId = useId();
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const prevOpenRef = useRef<boolean>(defaultDrawerOpen);
  const nextToastIdRef = useRef<number>(1);
  const toastIdsRef = useRef<number[]>([]);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    toastIdsRef.current = toastIdsRef.current.filter((existingId) => existingId !== id);
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, bg: string, fg: string) => {
      const id = nextToastIdRef.current++;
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
      const timer = window.setTimeout(() => dismissToast(id), 3200);
      timersRef.current.set(id, timer);
      setToasts((prev) => [...prev, { id, text, bg, fg }].slice(-3));
    },
    [dismissToast]
  );

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setDrawerOpen(false);
    if (restoreFocus) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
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

  const totalCount = toyQty + stickerQty;
  const subtotal = toyQty * 399 + stickerQty * 39;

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
      className={`k13-root k13-fb-root k13-stage k13-fb-stage ${className}`.trim()}
      data-k13-drawer={drawerOpen ? 'open' : 'closed'}
      onKeyDown={handleKeyDown}
    >
      <style>{STYLES}</style>
      <div className="k13-fb-badges">
        <span className="k13-fb-badge k13-fb-badge-live">
          <span className="k13-fb-pulse-wrap" aria-hidden="true">
            <span className="k13-fb-pulse-ring" />
            <span className="k13-fb-pulse-dot" />
          </span>
          <span>抢购中 LIVE</span>
        </span>
        <span className="k13-fb-badge k13-fb-badge-stock">★ 仅剩 12 盒</span>
        <span className="k13-fb-badge k13-fb-badge-drop">DROP #09</span>
      </div>

      <div className="k13-fb-deck">
        <p className="k13-fb-prompt">快闪互动反馈控制台 · 点击体验购物袋抽屉与实时弹窗</p>
        <div className="k13-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k13-fb-btn k13-fb-btn-yellow"
            onClick={() => setDrawerOpen(true)}
          >
            打开购物袋抽屉 ({totalCount})
          </button>
          <button
            type="button"
            className="k13-fb-btn k13-fb-btn-pink"
            onClick={() => pushToast('✓ 已将 潮玩联名盒·电光黄 加入购物袋', '#00e599', '#111111')}
          >
            弹出加购通知
          </button>
          <button
            type="button"
            className="k13-fb-btn k13-fb-btn-blue"
            onClick={() => pushToast('🎟 已领 ¥30 联名满减券（结算自动抵扣）', '#ffde00', '#111111')}
          >
            领取满减券
          </button>
        </div>
      </div>

      <div className="k13-fb-backdrop" aria-hidden="true" onClick={() => closeDrawer(true)} />

      <aside
        ref={drawerRef}
        className="k13-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-hidden={!drawerOpen}
        aria-labelledby={titleId}
      >
        <div>
          <div className="k13-fb-drawer-head">
            <h3 className="k13-fb-drawer-title" id={titleId}>
              快闪购物袋
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k13-fb-close"
              aria-label="关闭购物袋抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>

          <div className="k13-fb-items">
            <div className="k13-fb-item">
              <div>
                <div className="k13-fb-item-name">潮玩联名盒 · 电光黄</div>
                <div className="k13-fb-item-price">¥399 / 盒</div>
              </div>
              <div className="k13-fb-stepper">
                <button
                  type="button"
                  className="k13-fb-step-btn"
                  aria-label="减少潮玩联名盒数量"
                  onClick={() => setToyQty((q) => Math.max(0, q - 1))}
                >
                  −
                </button>
                <span className="k13-fb-qty">{toyQty}</span>
                <button
                  type="button"
                  className="k13-fb-step-btn"
                  aria-label="增加潮玩联名盒数量"
                  onClick={() => setToyQty((q) => Math.min(9, q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            <div className="k13-fb-item">
              <div>
                <div className="k13-fb-item-name">模切贴纸包</div>
                <div className="k13-fb-item-price">¥39 / 套</div>
              </div>
              <div className="k13-fb-stepper">
                <button
                  type="button"
                  className="k13-fb-step-btn"
                  aria-label="减少模切贴纸包数量"
                  onClick={() => setStickerQty((q) => Math.max(0, q - 1))}
                >
                  −
                </button>
                <span className="k13-fb-qty">{stickerQty}</span>
                <button
                  type="button"
                  className="k13-fb-step-btn"
                  aria-label="增加模切贴纸包数量"
                  onClick={() => setStickerQty((q) => Math.min(9, q + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="k13-fb-foot">
          <div className="k13-fb-total-row">
            <span>预估合计</span>
            <span className="k13-fb-total-val">¥{subtotal}</span>
          </div>
          <button
            type="button"
            className="k13-fb-btn k13-fb-btn-yellow"
            style={{ width: '100%' }}
            onClick={() => {
              closeDrawer(true);
              pushToast(`⚡ 订单 ¥${subtotal} 已锁单，为您保留库存 15 分钟`, '#00e599', '#111111');
            }}
          >
            确认锁单 →
          </button>
        </div>
      </aside>

      <div className="k13-fb-toasts" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="k13-fb-toast"
            role="status"
            style={{ background: toast.bg, color: toast.fg }}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              className="k13-fb-toast-x"
              aria-label="关闭通知"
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
