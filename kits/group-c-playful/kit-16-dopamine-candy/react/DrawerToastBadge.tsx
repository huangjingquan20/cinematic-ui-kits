import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface DrawerToastBadgeProps {
  title?: string;
  drawerTitle?: string;
  className?: string;
}

interface CandyToast {
  id: number;
  text: string;
}

const STYLES = `
.k16-fb-stage {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  min-height: 326px;
  padding: 14px 14px 130px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
[data-canvas-theme="dark"] .k16-fb-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-fb-stage *, .k16-fb-stage *::before, .k16-fb-stage *::after { box-sizing: border-box; }
.k16-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.k16-fb-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 900; }
.k16-fb-b-live { background: var(--k16-accent, #ff3d9a); color: #2a0f24; box-shadow: 0 2px 0 #c4126b; }
.k16-fb-b-lemon { background: var(--k16-lemon, #ffe047); color: #2a0f24; box-shadow: 0 2px 0 #d4b000; }
.k16-fb-b-mint { background: var(--k16-mint, #6ef2c4); color: #2a0f24; box-shadow: 0 2px 0 #1db987; }
.k16-fb-dot { width: 7px; height: 7px; border-radius: 999px; background: #2a0f24; animation: k16-fb-beat 1.5s ease-in-out infinite; }
@keyframes k16-fb-beat { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.3); opacity: 0.55; } }
.k16-fb-console {
  padding: 11px 12px;
  border-radius: 18px;
  background: var(--k16-tray, #ffe9f4);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k16-fb-ctitle { margin: 0; font-size: 13.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-fb-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.k16-fb-btn { appearance: none; border: 0; padding: 7px 11px; border-radius: 999px; font-family: inherit; font-size: 11.5px; font-weight: 900; cursor: pointer; }
.k16-fb-btn:active { transform: translateY(1px) scale(0.95); }
.k16-fb-btn:focus-visible, .k16-fb-close:focus-visible, .k16-fb-dcta:focus-visible, .k16-fb-stepbtn:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-fb-btn-main { background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%); color: #ffffff; box-shadow: 0 3px 0 #7b0741; }
.k16-fb-btn-chip { background: var(--k16-surface, #fffbfd); color: var(--k16-text, #2a0f24); border: 1.5px solid var(--k16-border, #f5b8d9); box-shadow: 0 2px 0 #f4b7d8; }
.k16-fb-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(42, 15, 36, 0.28);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 200ms ease, visibility 200ms ease;
  z-index: 20;
}
.k16-fb-stage[data-k16-open="true"] .k16-fb-backdrop { opacity: 1; visibility: visible; pointer-events: auto; }
.k16-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(272px, 86%);
  background: var(--k16-surface, #fffbfd);
  border-left: 2px solid var(--k16-border, #f5b8d9);
  border-radius: 22px 0 0 22px;
  padding: 12px 12px 124px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  overflow-y: auto;
  z-index: 25;
  clip-path: inset(0 0 0 100%);
  opacity: 0;
  visibility: hidden;
  box-shadow: -10px 0 24px rgba(196, 18, 107, 0.2);
  transition: clip-path 240ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), opacity 200ms ease, visibility 0s linear 240ms;
}
.k16-fb-stage[data-k16-open="true"] .k16-fb-drawer {
  clip-path: inset(0 0 0 0);
  opacity: 1;
  visibility: visible;
  transition: clip-path 240ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), opacity 200ms ease, visibility 0s linear 0s;
}
.k16-fb-dhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 32px; }
.k16-fb-dtitle { margin: 0; font-size: 13.5px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-fb-close {
  appearance: none;
  border: 1.5px solid var(--k16-border, #f5b8d9);
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--k16-tray, #ffe9f4);
  color: var(--k16-text, #2a0f24);
  font-family: inherit;
  font-size: 14px;
  font-weight: 900;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
.k16-fb-dcta {
  appearance: none;
  border: 0;
  width: 100%;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 3px 0 #7b0741;
}
.k16-fb-items { display: flex; flex-direction: column; gap: 6px; }
.k16-fb-item {
  height: 36px;
  padding: 0 9px;
  border-radius: 14px;
  background: var(--k16-tray, #ffe9f4);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 800;
}
.k16-fb-stepper { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k16-fb-stepbtn {
  appearance: none;
  border: 1px solid #d4b000;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--k16-lemon, #ffe047);
  color: #2a0f24;
  font-family: inherit;
  font-size: 13px;
  font-weight: 900;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.k16-fb-qty { min-width: 14px; text-align: center; font-variant-numeric: tabular-nums; }
.k16-fb-toasts {
  position: absolute;
  left: 12px;
  bottom: 10px;
  width: min(296px, calc(100% - 24px));
  display: flex;
  flex-direction: column;
  gap: 5px;
  z-index: 30;
  pointer-events: none;
}
.k16-fb-toast {
  min-height: 30px;
  max-height: 32px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--k16-surface, #fffbfd);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  font-size: 11.5px;
  font-weight: 800;
  line-height: 1.3;
  display: flex;
  align-items: center;
  gap: 7px;
  box-shadow: 0 5px 14px rgba(196, 18, 107, 0.16), 0 2px 0 #f4b7d8;
  animation: k16-fb-bounce 220ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
@keyframes k16-fb-bounce {
  0% { opacity: 0; transform: translateY(6px) scale(0.95); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.k16-fb-tdot { width: 8px; height: 8px; border-radius: 999px; background: var(--k16-accent-deep, #c4126b); flex-shrink: 0; }
.k16-fb-ttext { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 420px) {
  .k16-fb-stage { min-height: 316px; padding: 10px 10px 124px; border-radius: 20px; gap: 8px; }
  .k16-fb-console { padding: 9px 10px; gap: 7px; }
  .k16-fb-btn { padding: 6px 9px; font-size: 11px; }
  .k16-fb-toast { min-height: 28px; max-height: 30px; padding: 4px 9px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-fb-stage, .k16-fb-stage *, .k16-fb-stage *::before, .k16-fb-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k16-fb-stage .k16-fb-drawer,
  .k16-fb-stage .k16-fb-drawer *,
  .k16-fb-stage .k16-fb-drawer *::before,
  .k16-fb-stage .k16-fb-drawer *::after,
  .k16-fb-stage .k16-fb-backdrop {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  title = '糖波极速购物袋与快闪播报',
  drawerTitle = '糖波极速购物袋',
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [berryQty, setBerryQty] = useState(1);
  const [limeQty, setLimeQty] = useState(1);
  const [toasts, setToasts] = useState<CandyToast[]>([]);

  const badgesRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextIdRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const toastListRef = useRef<CandyToast[]>([]);

  useEffect(() => {
    toastListRef.current = toasts;
  }, [toasts]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    const badges = badgesRef.current;
    const consoleEl = consoleRef.current;
    if (!drawer) return undefined;
    if (drawerOpen) {
      drawer.inert = false;
      drawer.setAttribute('aria-hidden', 'false');
      void drawer.offsetWidth;
      closeBtnRef.current?.focus({ preventScroll: true });
      if (badges) {
        badges.inert = true;
        badges.setAttribute('aria-hidden', 'true');
      }
      if (consoleEl) {
        consoleEl.inert = true;
        consoleEl.setAttribute('aria-hidden', 'true');
      }
    } else {
      if (badges) {
        badges.inert = false;
        badges.removeAttribute('aria-hidden');
      }
      if (consoleEl) {
        consoleEl.inert = false;
        consoleEl.removeAttribute('aria-hidden');
      }
      drawer.setAttribute('aria-hidden', 'true');
      drawer.inert = true;
    }
    return undefined;
  }, [drawerOpen]);

  const pushToast = (text: string) => {
    nextIdRef.current += 1;
    const id = nextIdRef.current;

    const current = toastListRef.current;
    if (current.length >= 3) {
      const oldest = current[0];
      if (oldest) {
        const oldTimer = timersRef.current.get(oldest.id);
        if (oldTimer !== undefined) {
          window.clearTimeout(oldTimer);
          timersRef.current.delete(oldest.id);
        }
      }
    }

    setToasts((prev) => {
      const trimmed = prev.length >= 3 ? prev.slice(prev.length - 2) : prev;
      return [...trimmed, { id, text }];
    });

    const timerId = window.setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
    timersRef.current.set(id, timerId);
  };

  const openDrawer = () => {
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (badgesRef.current) {
      badgesRef.current.inert = false;
      badgesRef.current.removeAttribute('aria-hidden');
    }
    if (consoleRef.current) {
      consoleRef.current.inert = false;
      consoleRef.current.removeAttribute('aria-hidden');
    }
    openBtnRef.current?.focus({ preventScroll: true });
    if (drawerRef.current) {
      drawerRef.current.setAttribute('aria-hidden', 'true');
      drawerRef.current.inert = true;
    }
    setDrawerOpen(false);
  };

  const handleKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (!drawerOpen) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeDrawer();
      return;
    }
    if (ev.key === 'Tab' && drawerRef.current) {
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first && last) {
        ev.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!ev.shiftKey && document.activeElement === last && first) {
        ev.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  };

  const total = berryQty * 59 + limeQty * 49;
  const totalBoxes = berryQty + limeQty;
  const drawerId = `k16-fb-drawer-${uid}`;
  const titleId = `k16-fb-title-${uid}`;

  return (
    <div
      className={`k16-fb-stage ${className}`.trim()}
      data-k16-open={drawerOpen ? 'true' : 'false'}
      onKeyDown={handleKeyDown}
    >
      <style>{STYLES}</style>
      <div ref={badgesRef} className="k16-fb-badges">
        <span className="k16-fb-badge k16-fb-b-live">
          <span className="k16-fb-dot" aria-hidden="true" />
          <span>快闪抢购中</span>
        </span>
        <span className="k16-fb-badge k16-fb-b-lemon">满 99 减 10</span>
        <span className="k16-fb-badge k16-fb-b-mint">{`袋内 ${totalBoxes} 箱`}</span>
      </div>

      <div ref={consoleRef} className="k16-fb-console">
        <h3 className="k16-fb-ctitle">{title}</h3>
        <div className="k16-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k16-fb-btn k16-fb-btn-main"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={openDrawer}
          >
            打开购物袋
          </button>
          <button
            type="button"
            className="k16-fb-btn k16-fb-btn-chip"
            onClick={() => pushToast('草莓气泡箱已加入购物袋')}
          >
            抢单通知
          </button>
          <button
            type="button"
            className="k16-fb-btn k16-fb-btn-chip"
            onClick={() => pushToast('满 2 赠 1 已锁定青柠味')}
          >
            加赠提醒
          </button>
          <button
            type="button"
            className="k16-fb-btn k16-fb-btn-chip"
            onClick={() => pushToast('冰袋冷链 18h 极速打包中')}
          >
            发货播报
          </button>
        </div>
      </div>

      <div className="k16-fb-backdrop" aria-hidden="true" onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        id={drawerId}
        className="k16-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!drawerOpen}
      >
        <div className="k16-fb-dhead">
          <h4 id={titleId} className="k16-fb-dtitle">
            {drawerTitle}
          </h4>
          <button
            ref={closeBtnRef}
            type="button"
            className="k16-fb-close"
            aria-label="关闭购物袋抽屉"
            onClick={closeDrawer}
          >
            ×
          </button>
        </div>
        <button
          type="button"
          className="k16-fb-dcta"
          onClick={() => pushToast(`已锁单结算 ¥${total} · 准备出库`)}
        >
          {`立即锁单结算 ¥${total}`}
        </button>
        <div className="k16-fb-items">
          <div className="k16-fb-item">
            <span>草莓气泡 ¥59</span>
            <span className="k16-fb-stepper">
              <button
                type="button"
                className="k16-fb-stepbtn"
                aria-label="减少草莓气泡数量"
                onClick={() => setBerryQty((q) => Math.max(0, q - 1))}
              >
                -
              </button>
              <span className="k16-fb-qty">{berryQty}</span>
              <button
                type="button"
                className="k16-fb-stepbtn"
                aria-label="增加草莓气泡数量"
                onClick={() => setBerryQty((q) => Math.min(9, q + 1))}
              >
                +
              </button>
            </span>
          </div>
          <div className="k16-fb-item">
            <span>青柠薄荷 ¥49</span>
            <span className="k16-fb-stepper">
              <button
                type="button"
                className="k16-fb-stepbtn"
                aria-label="减少青柠薄荷数量"
                onClick={() => setLimeQty((q) => Math.max(0, q - 1))}
              >
                -
              </button>
              <span className="k16-fb-qty">{limeQty}</span>
              <button
                type="button"
                className="k16-fb-stepbtn"
                aria-label="增加青柠薄荷数量"
                onClick={() => setLimeQty((q) => Math.min(9, q + 1))}
              >
                +
              </button>
            </span>
          </div>
        </div>
      </aside>

      <div className="k16-fb-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k16-fb-toast">
            <span className="k16-fb-tdot" aria-hidden="true" />
            <span className="k16-fb-ttext">{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
