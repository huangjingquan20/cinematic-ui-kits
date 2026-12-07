import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export type KineticToastTone = 'energy' | 'pb' | 'alert';

export interface DrawerToastBadgeProps {
  drawerTitle?: string;
  defaultOpen?: boolean;
  toastDurationMs?: number;
  className?: string;
}

interface KineticToast {
  id: number;
  message: string;
  tone: KineticToastTone;
}

const STYLES = `
.k18-locker-root,
.k18-locker-root *,
.k18-locker-root *::before,
.k18-locker-root *::after {
  box-sizing: border-box;
}
.k18-locker-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  min-height: 298px;
  padding: 12px 12px 112px;
  overflow: hidden;
  overflow: clip;
  border-radius: 12px;
  color: var(--k18-text, #f3f5f7);
  font-family: var(--k18-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0 18px, transparent 18px 34px),
    linear-gradient(180deg, var(--k18-surface, #1a1e22) 0%, var(--k18-bg, #111315) 100%);
  border: 1px solid var(--k18-border, #303740);
  box-shadow: 0 16px 34px rgba(17, 19, 21, 0.28);
}
[data-canvas-theme="dark"] .k18-locker-root {
  box-shadow: 0 0 0 1px rgba(255, 85, 0, 0.24), 0 18px 40px rgba(0, 0, 0, 0.56);
}
.k18-locker-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}
.k18-locker-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--k18-surface-alt, #23282e);
  border: 1px solid var(--k18-border, #303740);
  color: var(--k18-text, #f3f5f7);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
}
.k18-locker-badge-pace {
  border-color: rgba(255, 85, 0, 0.55);
  color: var(--k18-accent-bright, #ff7a33);
}
.k18-locker-pulse {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  background: var(--k18-accent, #ff5500);
  animation: k18-pulse-beat 1.5s ease-in-out infinite;
}
@keyframes k18-pulse-beat {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.76); }
}
.k18-locker-console {
  padding: 10px;
  border-radius: 10px;
  background: var(--k18-bg, #111315);
  border: 1px solid var(--k18-border, #303740);
}
.k18-locker-note {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--k18-muted, #9aa4b2);
  margin-bottom: 8px;
}
.k18-locker-ready {
  color: var(--k18-volt-lime, #bef264);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 800;
}
.k18-locker-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.k18-locker-btn {
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 180ms cubic-bezier(0.22, 1.35, 0.36, 1), border-color 160ms ease;
}
.k18-locker-btn-orange {
  background: var(--k18-accent, #ff5500);
  border-color: var(--k18-accent-deep, #c93e00);
  color: var(--k18-ink-on-accent, #0e1012);
}
.k18-locker-btn:active { transform: scale(0.96); }
.k18-locker-backdrop[hidden],
.k18-locker-drawer[hidden] {
  display: none !important;
}
.k18-locker-backdrop {
  position: absolute;
  inset: 0;
  z-index: 20;
  background: rgba(14, 16, 18, 0.62);
}
.k18-locker-drawer {
  position: absolute;
  top: 8px;
  left: 8px;
  bottom: 108px;
  width: min(256px, calc(100% - 20px));
  z-index: 25;
  padding: 10px;
  border-radius: 10px;
  background: var(--k18-surface, #1a1e22);
  border: 1px solid var(--k18-accent, #ff5500);
  box-shadow: 10px 10px 26px rgba(0, 0, 0, 0.56);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  overflow-y: auto;
}
.k18-locker-drawer:focus:not(:focus-visible) { outline: none; }
.k18-locker-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.k18-locker-drawer-title {
  margin: 0;
  font-size: 12px;
  font-weight: 800;
  color: var(--k18-text, #f3f5f7);
}
.k18-locker-close {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  font-size: 14px;
  line-height: 1;
  font-weight: 800;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.k18-locker-checks {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}
.k18-locker-check {
  appearance: none;
  width: 100%;
  padding: 6px 8px;
  border-radius: 7px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-bg, #111315);
  color: var(--k18-text, #f3f5f7);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.k18-locker-check[aria-pressed="true"] {
  border-color: var(--k18-volt-lime, #bef264);
  color: var(--k18-volt-lime, #bef264);
  background: rgba(190, 242, 100, 0.1);
}
.k18-locker-toasts {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}
.k18-locker-toast {
  height: 28px;
  max-height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--k18-border, #303740);
  background: var(--k18-surface-alt, #23282e);
  color: var(--k18-text, #f3f5f7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  pointer-events: auto;
  overflow: hidden;
}
.k18-locker-toast[data-tone="alert"] {
  border-color: rgba(253, 164, 175, 0.45);
  color: var(--k18-danger, #fda4af);
}
.k18-locker-toast[data-tone="pb"] {
  border-color: rgba(190, 242, 100, 0.5);
  color: var(--k18-volt-lime, #bef264);
}
.k18-locker-toast-text {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k18-locker-toast-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  margin-right: 6px;
  background: var(--k18-accent, #ff5500);
  transform: skewX(-10deg);
  vertical-align: middle;
}
.k18-locker-toast[data-tone="pb"] .k18-locker-toast-dot { background: var(--k18-volt-lime, #bef264); }
.k18-locker-toast[data-tone="alert"] .k18-locker-toast-dot { background: var(--k18-danger, #fda4af); }
.k18-locker-toast-x {
  appearance: none;
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  color: var(--k18-muted, #9aa4b2);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
}
.k18-locker-root :focus-visible {
  outline: 2px solid var(--k18-volt-lime, #bef264);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k18-locker-root,
  .k18-locker-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function DrawerToastBadge({
  drawerTitle = '赛前装备包抽屉',
  defaultOpen = false,
  toastDurationMs = 3600,
  className,
}: DrawerToastBadgeProps) {
  const uid = useId();
  const titleId = `${uid}-locker-title`;

  const [open, setOpen] = useState<boolean>(defaultOpen);
  const [gelPacked, setGelPacked] = useState<boolean>(true);
  const [laceLocked, setLaceLocked] = useState<boolean>(true);
  const [toasts, setToasts] = useState<KineticToast[]>([]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const idSeqRef = useRef<number>(0);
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
    (message: string, tone: KineticToastTone = 'energy') => {
      idSeqRef.current += 1;
      const id = idSeqRef.current;

      setToasts((prev) => [...prev, { id, message, tone }].slice(-3));

      const ms = Number.isFinite(toastDurationMs) && toastDurationMs > 0 ? toastDurationMs : 3600;
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, ms);
      timersRef.current.set(id, timer);
    },
    [toastDurationMs]
  );

  useEffect(() => {
    const activeIds = new Set(toasts.map((item) => item.id));
    timersRef.current.forEach((timerId, id) => {
      if (!activeIds.has(id)) {
        window.clearTimeout(timerId);
        timersRef.current.delete(id);
      }
    });
  }, [toasts]);

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    if (restoreFocus) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    rootRef.current?.removeAttribute('data-k18-open-seq');
    rootRef.current?.removeAttribute('data-modal-seq');
    setOpen(false);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (open) {
      const openRoots = document.querySelectorAll('[data-modal-seq]');
      let maxSeq = 0;
      openRoots.forEach((node) => {
        if (node === root) return;
        const n = Number(node.getAttribute('data-modal-seq') || 0);
        if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
      });
      const seq = String(maxSeq + 1);
      root.setAttribute('data-k18-open-seq', seq);
      root.setAttribute('data-modal-seq', seq);
    } else {
      root.removeAttribute('data-k18-open-seq');
      root.removeAttribute('data-modal-seq');
    }
    return () => {
      root.removeAttribute('data-k18-open-seq');
      root.removeAttribute('data-modal-seq');
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus({ preventScroll: true });

    const isActiveModalOwner = (): boolean => {
      const root = rootRef.current;
      if (!root) return false;
      const active = document.activeElement;
      if (active && root.contains(active)) return true;
      if (active instanceof Element) {
        const otherOpen = active.closest('[data-modal-seq]');
        if (otherOpen && otherOpen !== root) return false;
      }
      const openRoots = document.querySelectorAll('[data-modal-seq]');
      let maxSeq = -1;
      let topRoot: Element | null = null;
      openRoots.forEach((node) => {
        const seq = Number(node.getAttribute('data-modal-seq') || 0);
        if (Number.isFinite(seq) && seq >= maxSeq) {
          maxSeq = seq;
          topRoot = node;
        }
      });
      return topRoot === root;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const drawer = drawerRef.current;
      if (!drawer) return;
      if (e.key !== 'Escape' && e.key !== 'Tab') return;
      if (!isActiveModalOwner()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeDrawer(true);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          e.preventDefault();
          e.stopImmediatePropagation();
          drawer.focus({ preventScroll: true });
          return;
        }
        const active = document.activeElement;
        if (!active || !drawer.contains(active) || active === drawer) {
          e.preventDefault();
          e.stopImmediatePropagation();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
          return;
        }
        if (e.shiftKey && active === first) {
          e.preventDefault();
          e.stopImmediatePropagation();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          e.stopImmediatePropagation();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeDrawer]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const readyCount = (gelPacked ? 1 : 0) + (laceLocked ? 1 : 0);

  return (
    <div
      ref={rootRef}
      className={className ? `k18-locker-root ${className}` : 'k18-locker-root'}
      data-k18-drawer-root="1"
    >
      <style>{STYLES}</style>
      <div className="k18-locker-badges">
        <span className="k18-locker-badge k18-locker-badge-pace">
          <span className="k18-locker-pulse" aria-hidden="true" />
          配速锁定 4&apos;12&quot;
        </span>
        <span className="k18-locker-badge">碳板就绪</span>
        <span className="k18-locker-badge">心率 Z3</span>
      </div>

      <div className="k18-locker-console">
        <div className="k18-locker-note">
          <span>赛前装备核验与实时配速播报</span>
          <span className="k18-locker-ready">清单：{readyCount}/2 就绪</span>
        </div>
        <div className="k18-locker-grid">
          <button
            ref={openBtnRef}
            type="button"
            className="k18-locker-btn k18-locker-btn-orange"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            打开装备抽屉
          </button>
          <button
            type="button"
            className="k18-locker-btn"
            onClick={() => pushToast('补给提醒：20KM 饮水站补充碳水能量胶', 'energy')}
          >
            补给提醒
          </button>
          <button
            type="button"
            className="k18-locker-btn"
            onClick={() => pushToast('配速达标：半程分段 01:28:15 领先目标', 'pb')}
          >
            配速达标
          </button>
          <button
            type="button"
            className="k18-locker-btn"
            onClick={() => pushToast('高温预警：心率触及 178 bpm 请及时降温', 'alert')}
          >
            高温预警
          </button>
        </div>
      </div>

      <div
        className="k18-locker-backdrop"
        hidden={!open}
        onClick={() => closeDrawer(true)}
      />

      <aside
        ref={drawerRef}
        className="k18-locker-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        tabIndex={-1}
        data-open={open ? '1' : '0'}
        hidden={!open}
      >
        <div>
          <div className="k18-locker-drawer-head">
            <h4 id={titleId} className="k18-locker-drawer-title">
              {drawerTitle}
            </h4>
            <button
              ref={closeBtnRef}
              type="button"
              className="k18-locker-close"
              aria-label="关闭装备抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>
          <div className="k18-locker-checks">
            <button
              type="button"
              className="k18-locker-check"
              aria-pressed={gelPacked}
              onClick={() => setGelPacked((v) => !v)}
            >
              <span>能量胶 ×4 装袋</span>
              <strong>{gelPacked ? '已备' : '待装'}</strong>
            </button>
            <button
              type="button"
              className="k18-locker-check"
              aria-pressed={laceLocked}
              onClick={() => setLaceLocked((v) => !v)}
            >
              <span>湿滑防松鞋带锁扣</span>
              <strong>{laceLocked ? '已锁' : '待锁'}</strong>
            </button>
          </div>
        </div>
        <button
          type="button"
          className="k18-locker-btn k18-locker-btn-orange"
          onClick={() => pushToast(`装备核验完成：${readyCount}/2 项已就绪，前往起跑区`, 'pb')}
        >
          确认装备出发
        </button>
      </aside>

      <div className="k18-locker-toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className="k18-locker-toast" data-tone={item.tone}>
            <span className="k18-locker-toast-text">
              <span className="k18-locker-toast-dot" aria-hidden="true" />
              {item.message}
            </span>
            <button
              type="button"
              className="k18-locker-toast-x"
              aria-label="关闭播报"
              onClick={() => dismissToast(item.id)}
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
