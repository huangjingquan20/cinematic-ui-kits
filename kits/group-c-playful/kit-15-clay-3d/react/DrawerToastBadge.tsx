import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface DrawerToastBadgeProps {
  title?: string;
  drawerTitle?: string;
  className?: string;
}

interface ClayToast {
  id: number;
  text: string;
}

const STYLES = `
.k15-fb-stage {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  min-height: 326px;
  padding: 14px 14px 130px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
[data-canvas-theme="dark"] .k15-fb-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-fb-stage *, .k15-fb-stage *::before, .k15-fb-stage *::after { box-sizing: border-box; }
.k15-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.k15-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  box-shadow:
    0 4px 8px rgba(105, 62, 44, 0.1),
    inset 0 3px 5px rgba(255, 255, 255, 0.82),
    inset 0 -3px 5px rgba(182, 144, 114, 0.25);
}
.k15-fb-badge-live { background: var(--k15-sage, #b7e4c7); color: var(--k15-sage-ink, #1e4631); }
.k15-fb-badge-warm { background: var(--k15-butter, #fde4a2); color: var(--k15-butter-ink, #33201c); }
.k15-fb-badge-coral { background: var(--k15-accent, #ff7b6b); color: var(--k15-accent-ink, #2f1c19); }
.k15-fb-pulse { width: 7px; height: 7px; border-radius: 999px; background: #1e4631; animation: k15-fb-blink 1.8s ease-in-out infinite; }
@keyframes k15-fb-blink {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(0.75); opacity: 0.45; }
}
.k15-fb-console {
  padding: 12px;
  border-radius: 22px;
  background: var(--k15-well, #f4e6d6);
  box-shadow: inset 0 4px 9px rgba(138, 97, 73, 0.16), inset 0 -3px 6px rgba(255, 255, 255, 0.82);
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.k15-fb-ctitle { margin: 0; font-size: 13.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-fb-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.k15-fb-btn {
  appearance: none;
  border: 0;
  padding: 7px 11px;
  border-radius: 16px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 180ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
.k15-fb-btn:active { transform: scale(0.95); }
.k15-fb-btn:focus-visible, .k15-fb-close:focus-visible, .k15-fb-dcta:focus-visible, .k15-fb-dctrl:focus-visible {
  outline: 3px solid var(--k15-focus, #b8382a);
  outline-offset: 2px;
}
.k15-fb-btn-main {
  background: var(--k15-accent-deep, #b8382a);
  color: #ffffff;
  box-shadow:
    0 6px 12px rgba(184, 56, 42, 0.24),
    inset 0 3px 5px rgba(255, 198, 186, 0.42),
    inset 0 -4px 6px rgba(102, 22, 14, 0.36);
}
.k15-fb-btn-soft {
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-text, #33201c);
  box-shadow:
    0 5px 10px rgba(105, 62, 44, 0.11),
    inset 0 3px 5px rgba(255, 255, 255, 0.92),
    inset 0 -3px 6px rgba(212, 174, 142, 0.3);
}
.k15-fb-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(51, 32, 28, 0.26);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 220ms ease, visibility 220ms ease;
  z-index: 20;
}
.k15-fb-stage[data-k15-open="true"] .k15-fb-backdrop { opacity: 1; visibility: visible; pointer-events: auto; }
.k15-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(272px, 86%);
  background: var(--k15-surface, #fff9f1);
  border-left: 1.5px solid var(--k15-rim, #ead7c3);
  border-radius: 26px 0 0 26px;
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
  box-shadow: -12px 0 28px rgba(99, 57, 41, 0.18), inset 4px 0 8px rgba(255, 255, 255, 0.9);
  transition: clip-path 240ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), opacity 200ms ease, visibility 0s linear 240ms;
}
.k15-fb-stage[data-k15-open="true"] .k15-fb-drawer {
  clip-path: inset(0 0 0 0);
  opacity: 1;
  visibility: visible;
  transition: clip-path 240ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), opacity 200ms ease, visibility 0s linear 0s;
}
.k15-fb-dhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 32px; }
.k15-fb-dtitle { margin: 0; font-size: 13.5px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-fb-close {
  appearance: none;
  border: 0;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--k15-well, #f4e6d6);
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
.k15-fb-dcta {
  appearance: none;
  border: 0;
  width: 100%;
  height: 34px;
  padding: 0 12px;
  border-radius: 17px;
  background: var(--k15-accent-deep, #b8382a);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow:
    0 6px 12px rgba(184, 56, 42, 0.24),
    inset 0 3px 5px rgba(255, 198, 186, 0.42),
    inset 0 -4px 6px rgba(102, 22, 14, 0.36);
}
.k15-fb-dlist { display: flex; flex-direction: column; gap: 6px; }
.k15-fb-dctrl {
  appearance: none;
  border: 1px solid rgba(234, 215, 195, 0.9);
  width: 100%;
  height: 36px;
  padding: 0 11px;
  border-radius: 16px;
  background: var(--k15-well, #f4e6d6);
  color: var(--k15-text, #33201c);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.k15-fb-dctrl[aria-pressed="true"] {
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  border-color: rgba(30, 70, 49, 0.25);
}
.k15-fb-toasts {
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
.k15-fb-toast {
  min-height: 30px;
  max-height: 32px;
  padding: 5px 10px;
  border-radius: 14px;
  background: var(--k15-surface, #fff9f1);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.3;
  display: flex;
  align-items: center;
  gap: 7px;
  box-shadow: 0 8px 16px rgba(99, 57, 41, 0.16), inset 0 3px 5px rgba(255, 255, 255, 0.92);
  animation: k15-fb-pop 200ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1));
}
@keyframes k15-fb-pop {
  0% { opacity: 0; transform: translateY(6px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.k15-fb-tdot { width: 7px; height: 7px; border-radius: 999px; background: var(--k15-accent-deep, #b8382a); flex-shrink: 0; }
.k15-fb-ttext { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 420px) {
  .k15-fb-stage { min-height: 316px; padding: 10px 10px 124px; border-radius: 24px; gap: 8px; }
  .k15-fb-console { padding: 10px; gap: 7px; }
  .k15-fb-btn { padding: 6px 9px; font-size: 11px; }
  .k15-fb-toast { min-height: 28px; max-height: 30px; padding: 4px 9px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-fb-stage, .k15-fb-stage *, .k15-fb-stage *::before, .k15-fb-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .k15-fb-stage .k15-fb-drawer,
  .k15-fb-stage .k15-fb-drawer *,
  .k15-fb-stage .k15-fb-drawer *::before,
  .k15-fb-stage .k15-fb-drawer *::after,
  .k15-fb-stage .k15-fb-backdrop {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  title = '云陶调香抽屉与窑炉提示',
  drawerTitle = '调香工坊抽屉',
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [timerOn, setTimerOn] = useState(false);
  const [toasts, setToasts] = useState<ClayToast[]>([]);

  const badgesRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextIdRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const toastListRef = useRef<ClayToast[]>([]);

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

  const drawerId = `k15-fb-drawer-${uid}`;
  const titleId = `k15-fb-title-${uid}`;

  return (
    <div
      className={`k15-fb-stage ${className}`.trim()}
      data-k15-open={drawerOpen ? 'true' : 'false'}
      onKeyDown={handleKeyDown}
    >
      <style>{STYLES}</style>
      <div ref={badgesRef} className="k15-fb-badges">
        <span className="k15-fb-badge k15-fb-badge-live">
          <span className="k15-fb-pulse" aria-hidden="true" />
          <span>窑温稳定 · 正常</span>
        </span>
        <span className="k15-fb-badge k15-fb-badge-warm">现货 18 件</span>
        <span className="k15-fb-badge k15-fb-badge-coral">
          {lampOn ? '白茶柔雾 · 夜灯' : '白茶柔雾'}
        </span>
      </div>

      <div ref={consoleRef} className="k15-fb-console">
        <h3 className="k15-fb-ctitle">{title}</h3>
        <div className="k15-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k15-fb-btn k15-fb-btn-main"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={openDrawer}
          >
            打开调香抽屉
          </button>
          <button
            type="button"
            className="k15-fb-btn k15-fb-btn-soft"
            onClick={() => pushToast('窑炉提醒：奶杏素釉已出窑')}
          >
            窑炉提醒
          </button>
          <button
            type="button"
            className="k15-fb-btn k15-fb-btn-soft"
            onClick={() => pushToast('库存播报：珊瑚款余 6 件')}
          >
            库存播报
          </button>
          <button
            type="button"
            className="k15-fb-btn k15-fb-btn-soft"
            onClick={() => pushToast('礼盒进度：丝带贺卡已备齐')}
          >
            礼盒进度
          </button>
        </div>
      </div>

      <div className="k15-fb-backdrop" aria-hidden="true" onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        id={drawerId}
        className="k15-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!drawerOpen}
      >
        <div className="k15-fb-dhead">
          <h4 id={titleId} className="k15-fb-dtitle">
            {drawerTitle}
          </h4>
          <button
            ref={closeBtnRef}
            type="button"
            className="k15-fb-close"
            aria-label="关闭调香抽屉"
            onClick={closeDrawer}
          >
            ×
          </button>
        </div>
        <button
          type="button"
          className="k15-fb-dcta"
          onClick={() => pushToast('调香配方已保存至云陶工坊')}
        >
          保存调香配方
        </button>
        <div className="k15-fb-dlist">
          <button
            type="button"
            className="k15-fb-dctrl"
            aria-pressed={lampOn}
            onClick={() => {
              const next = !lampOn;
              setLampOn(next);
              pushToast(next ? '柔光夜灯模式已开启' : '柔光夜灯模式已关闭');
            }}
          >
            <span>柔光夜灯模式</span>
            <span>{lampOn ? '已开启' : '已关闭'}</span>
          </button>
          <button
            type="button"
            className="k15-fb-dctrl"
            aria-pressed={timerOn}
            onClick={() => {
              const next = !timerOn;
              setTimerOn(next);
              pushToast(next ? '已设定 2 小时定时轻雾' : '已取消定时轻雾');
            }}
          >
            <span>定时 2 小时轻雾</span>
            <span>{timerOn ? '已开启' : '已关闭'}</span>
          </button>
        </div>
      </aside>

      <div className="k15-fb-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k15-fb-toast">
            <span className="k15-fb-tdot" aria-hidden="true" />
            <span className="k15-fb-ttext">{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
