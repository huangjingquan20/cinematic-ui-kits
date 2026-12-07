import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export type AcrylicToastTone = 'indigo' | 'mint' | 'cyan';

export interface DrawerToastBadgeProps {
  drawerTitle?: string;
  defaultOpen?: boolean;
  toastDurationMs?: number;
  className?: string;
}

interface ToastEntry {
  id: number;
  message: string;
  tone: AcrylicToastTone;
}

const STYLES = `
.k17-tray-root,
.k17-tray-root *,
.k17-tray-root *::before,
.k17-tray-root *::after {
  box-sizing: border-box;
}
.k17-tray-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  min-width: 0;
  min-height: 298px;
  padding: 12px 12px 112px;
  overflow: hidden;
  overflow: clip;
  border-radius: 14px;
  color: var(--k17-text, #182234);
  font-family: var(--k17-font, -apple-system, BlinkMacSystemFont, "PingFang SC", system-ui, sans-serif);
  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 1px, transparent 1px 7px),
    linear-gradient(156deg, rgba(255, 255, 255, 0.94) 0%, var(--k17-surface, #f5f8fc) 55%, var(--k17-bg, #e9eff5) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 3px 0 var(--k17-edge, #c9d6e5),
    0 5px 0 var(--k17-edge-shadow, #b6c6d9),
    0 14px 28px rgba(24, 34, 52, 0.12);
}
[data-canvas-theme="dark"] .k17-tray-root {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.98),
    0 0 0 1px rgba(245, 248, 252, 0.72),
    0 4px 0 #8fa3bc,
    0 20px 44px rgba(0, 0, 0, 0.48);
}
.k17-tray-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}
.k17-tray-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 700;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-text, #182234);
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
}
.k17-tray-badge-live {
  color: var(--k17-mint-status, #046c4e);
  border-color: rgba(4, 108, 78, 0.28);
}
.k17-tray-pulse {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  background: var(--k17-mint-status, #046c4e);
  animation: k17-calm-pulse 2.2s ease-in-out infinite;
}
@keyframes k17-calm-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.82); }
}
.k17-tray-deck {
  padding: 10px;
  border-radius: 11px;
  background: var(--k17-well, #dde6f0);
  border: 1px solid var(--k17-edge-shadow, #b6c6d9);
  box-shadow: inset 0 2px 4px rgba(24, 34, 52, 0.11);
}
.k17-tray-deck-note {
  font-size: 11px;
  color: var(--k17-muted, #4b5a73);
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.k17-tray-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.k17-tray-btn {
  appearance: none;
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, #ffffff 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-text, #182234);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: inset 0 1px 0 #ffffff, 0 2px 0 var(--k17-edge-shadow, #b6c6d9);
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.k17-tray-btn-primary {
  border-color: var(--k17-accent-deep, #3730a3);
  background: linear-gradient(180deg, #5b53ec 0%, var(--k17-accent, #4f46e5) 100%);
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px 0 var(--k17-accent-deep, #3730a3);
}
.k17-tray-btn:active { transform: translateY(2px); box-shadow: none; }
.k17-tray-backdrop[hidden],
.k17-tray-drawer[hidden] {
  display: none !important;
}
.k17-tray-backdrop {
  position: absolute;
  inset: 0;
  z-index: 20;
  background: rgba(24, 34, 52, 0.34);
}
.k17-tray-drawer {
  position: absolute;
  top: 8px;
  right: 8px;
  bottom: 108px;
  width: min(256px, calc(100% - 20px));
  z-index: 25;
  padding: 10px;
  border-radius: 12px;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.98) 0%, var(--k17-surface, #f5f8fc) 100%);
  border: 1px solid var(--k17-edge, #c9d6e5);
  box-shadow: inset 1px 1px 0 #ffffff, 0 3px 0 var(--k17-edge-shadow, #b6c6d9), -10px 10px 26px rgba(24, 34, 52, 0.22);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  overflow-y: auto;
}
.k17-tray-drawer:focus:not(:focus-visible) { outline: none; }
.k17-tray-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.k17-tray-drawer-title {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--k17-text, #182234);
}
.k17-tray-close {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: var(--k17-well, #dde6f0);
  color: var(--k17-text, #182234);
  font-size: 14px;
  line-height: 1;
  font-weight: 700;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.k17-tray-opts {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}
.k17-tray-opt {
  appearance: none;
  width: 100%;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: var(--k17-well, #dde6f0);
  color: var(--k17-text, #182234);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.k17-tray-opt[aria-pressed="true"] {
  border-color: var(--k17-accent, #4f46e5);
  color: var(--k17-accent-deep, #3730a3);
  background: rgba(79, 70, 229, 0.11);
}
.k17-tray-toasts {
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
.k17-tray-toast {
  height: 28px;
  max-height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--k17-edge, #c9d6e5);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, var(--k17-surface, #f5f8fc) 100%);
  color: var(--k17-text, #182234);
  box-shadow: 0 2px 0 var(--k17-edge-shadow, #b6c6d9), 0 4px 10px rgba(24, 34, 52, 0.14);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  pointer-events: auto;
  overflow: hidden;
}
.k17-tray-toast-text {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k17-tray-toast-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 99px;
  margin-right: 6px;
  background: var(--k17-accent, #4f46e5);
  vertical-align: middle;
}
.k17-tray-toast[data-tone="mint"] .k17-tray-toast-dot { background: var(--k17-mint-status, #046c4e); }
.k17-tray-toast[data-tone="cyan"] .k17-tray-toast-dot { background: var(--k17-cyan-etch, #0c627a); }
.k17-tray-toast-x {
  appearance: none;
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  color: var(--k17-muted, #4b5a73);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
}
.k17-tray-root :focus-visible {
  outline: 2px solid var(--k17-accent-deep, #3730a3);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .k17-tray-root,
  .k17-tray-root * {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
  }
}
`;

export function DrawerToastBadge({
  drawerTitle = '磨砂调光工艺抽屉',
  defaultOpen = false,
  toastDurationMs = 3600,
  className,
}: DrawerToastBadgeProps) {
  const uid = useId();
  const titleId = `${uid}-drawer-title`;

  const [open, setOpen] = useState<boolean>(defaultOpen);
  const [warmLight, setWarmLight] = useState<boolean>(false);
  const [edgeGlow, setEdgeGlow] = useState<boolean>(true);
  const [stateLabel, setStateLabel] = useState<string>('侧光：标准 4000K');
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const toastIdRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: AcrylicToastTone = 'indigo') => {
      toastIdRef.current += 1;
      const id = toastIdRef.current;

      setToasts((prev) => [...prev, { id, message, tone }].slice(-3));

      const ms = Number.isFinite(toastDurationMs) && toastDurationMs > 0 ? toastDurationMs : 3600;
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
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
    rootRef.current?.removeAttribute('data-k17-open-seq');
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
      root.setAttribute('data-k17-open-seq', seq);
      root.setAttribute('data-modal-seq', seq);
    } else {
      root.removeAttribute('data-k17-open-seq');
      root.removeAttribute('data-modal-seq');
    }
    return () => {
      root.removeAttribute('data-k17-open-seq');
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

  const handleSave = () => {
    const w = warmLight ? '3000K 暖雾' : '4000K 冷白';
    const g = edgeGlow ? '开启' : '关闭';
    setStateLabel(`侧光：${w} · 边光${g}`);
    pushToast(`工艺已同步：${w} / 边光${g}`, 'mint');
  };

  return (
    <div
      ref={rootRef}
      className={className ? `k17-tray-root ${className}` : 'k17-tray-root'}
      data-k17-drawer-root="1"
    >
      <style>{STYLES}</style>
      <div className="k17-tray-badges">
        <span className="k17-tray-badge k17-tray-badge-live">
          <span className="k17-tray-pulse" aria-hidden="true" />
          光学台就绪
        </span>
        <span className="k17-tray-badge">PMMA 8mm</span>
        <span className="k17-tray-badge">Ra 0.8μm</span>
      </div>

      <div className="k17-tray-deck">
        <div className="k17-tray-deck-note">
          <span>工艺调光与微刻播报控制台</span>
          <span>{stateLabel}</span>
        </div>
        <div className="k17-tray-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k17-tray-btn k17-tray-btn-primary"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            打开工艺抽屉
          </button>
          <button
            type="button"
            className="k17-tray-btn"
            onClick={() => pushToast('试片入库：8mm 磨砂批次 #K17-42 已登记', 'indigo')}
          >
            试片入库
          </button>
          <button
            type="button"
            className="k17-tray-btn"
            onClick={() => pushToast('校准完成：折射率 1.49 nD 质检通过', 'mint')}
          >
            校准完成
          </button>
          <button
            type="button"
            className="k17-tray-btn"
            onClick={() => pushToast('激光排产：靛蓝倒角边雕刻已就绪', 'cyan')}
          >
            激光排产
          </button>
        </div>
      </div>

      <div
        className="k17-tray-backdrop"
        hidden={!open}
        onClick={() => closeDrawer(true)}
      />

      <aside
        ref={drawerRef}
        className="k17-tray-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        tabIndex={-1}
        data-open={open ? '1' : '0'}
        hidden={!open}
      >
        <div>
          <div className="k17-tray-drawer-head">
            <h4 id={titleId} className="k17-tray-drawer-title">
              {drawerTitle}
            </h4>
            <button
              ref={closeBtnRef}
              type="button"
              className="k17-tray-close"
              aria-label="关闭工艺抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>
          <div className="k17-tray-opts">
            <button
              type="button"
              className="k17-tray-opt"
              aria-pressed={warmLight}
              onClick={() => setWarmLight((v) => !v)}
            >
              <span>色温模式</span>
              <strong>{warmLight ? '3000K 暖雾' : '4000K 冷白'}</strong>
            </button>
            <button
              type="button"
              className="k17-tray-opt"
              aria-pressed={edgeGlow}
              onClick={() => setEdgeGlow((v) => !v)}
            >
              <span>靛蓝边光折射</span>
              <strong>{edgeGlow ? '开启' : '关闭'}</strong>
            </button>
          </div>
        </div>
        <button
          type="button"
          className="k17-tray-btn k17-tray-btn-primary"
          onClick={handleSave}
        >
          应用工艺参数
        </button>
      </aside>

      <div className="k17-tray-toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className="k17-tray-toast" data-tone={item.tone}>
            <span className="k17-tray-toast-text">
              <span className="k17-tray-toast-dot" aria-hidden="true" />
              {item.message}
            </span>
            <button
              type="button"
              className="k17-tray-toast-x"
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
