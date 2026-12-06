import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  className?: string;
  onArchive?: (count: number) => void;
}

interface ToastItem {
  id: number;
  text: string;
  kind: 'info' | 'warn';
}

interface LayerOption {
  id: string;
  label: string;
  code: string;
  checked: boolean;
}

const INITIAL_LAYERS: readonly LayerOption[] = [
  { id: 'outline', label: '轮廓主层', code: 'L-01', checked: true },
  { id: 'dims', label: '尺寸标注', code: 'L-02', checked: true },
  { id: 'hatch', label: '剖面填充', code: 'L-03', checked: true },
];

const STYLES = `
.k21-fb-root,
.k21-fb-root *,
.k21-fb-root *::before,
.k21-fb-root *::after {
  box-sizing: border-box;
}
@keyframes k21-fb-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
.k21-fb-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 320px;
  margin: 0 auto;
  padding: 14px 16px 128px;
  background-color: var(--k21-bg, #0a2240);
  background-image:
    linear-gradient(rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.14) 1px, transparent 1px),
    linear-gradient(rgba(103, 232, 249, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(103, 232, 249, 0.05) 1px, transparent 1px);
  background-size: 40px 40px, 40px 40px, 10px 10px, 10px 10px;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.38));
  border-radius: var(--k21-radius, 2px);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-sans, 'DIN Alternate', 'Helvetica Neue', 'PingFang SC', sans-serif);
  box-shadow: 0 14px 32px rgba(3, 12, 26, 0.45);
  overflow: hidden;
  overflow: clip;
  contain: layout paint;
}
.k21-fb-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32));
}
.k21-fb-kicker { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; color: var(--k21-accent, #67e8f9); }
.k21-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.k21-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  background: var(--k21-surface-deep, #071930);
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.38));
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  color: var(--k21-text, #eef8ff);
  white-space: nowrap;
}
.k21-fb-badge-warn { border-color: var(--k21-warn, #facc15); color: var(--k21-warn, #facc15); }
.k21-fb-dot { width: 6px; height: 6px; background: var(--k21-ok, #4ade80); animation: k21-fb-pulse 1.8s ease-in-out infinite; }
.k21-fb-console { padding: 11px 12px; background: var(--k21-surface, #0e2d54); border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.28)); }
.k21-fb-console-title { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: var(--k21-text, #eef8ff); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k21-fb-count { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k21-accent, #67e8f9); font-weight: 600; }
.k21-fb-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.k21-fb-btn {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  background: var(--k21-surface-deep, #071930);
  color: var(--k21-text, #eef8ff);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  padding: 6px 10px;
  cursor: pointer;
  white-space: nowrap;
}
.k21-fb-btn:hover { background: rgba(103, 232, 249, 0.16); border-color: var(--k21-accent, #67e8f9); }
.k21-fb-btn-primary { background: rgba(103, 232, 249, 0.22); border-color: var(--k21-accent, #67e8f9); color: var(--k21-text, #eef8ff); }
.k21-fb-btn-primary:hover { background: rgba(103, 232, 249, 0.34); }
.k21-fb-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(4, 14, 29, 0.62); opacity: 0; pointer-events: none; transition: opacity 200ms ease; }
.k21-fb-root.k21-fb-open .k21-fb-backdrop { opacity: 1; pointer-events: auto; }
.k21-fb-drawer-clip {
  position: absolute;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  pointer-events: none;
}
.k21-fb-drawer {
  pointer-events: auto;
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(272px, 86%);
  background: var(--k21-surface-deep, #071930);
  border-left: 1.5px solid var(--k21-accent, #67e8f9);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  transform: translate3d(100%, 0, 0);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  box-shadow: -10px 0 24px rgba(2, 10, 22, 0.65);
}
.k21-fb-root.k21-fb-open .k21-fb-drawer { transform: translate3d(0, 0, 0); }
.k21-fb-drawer[hidden], .k21-fb-backdrop[hidden] { display: none; }
.k21-fb-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px dashed var(--k21-line, rgba(103, 232, 249, 0.32)); }
.k21-fb-drawer-title { margin: 0; font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 11.5px; font-weight: 700; color: var(--k21-accent, #67e8f9); letter-spacing: 0.04em; }
.k21-fb-close {
  appearance: none;
  border: 1px solid var(--k21-line, rgba(103, 232, 249, 0.42));
  background: var(--k21-surface, #0e2d54);
  color: var(--k21-text, #eef8ff);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 11px;
  width: 24px;
  height: 24px;
  padding: 0;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
}
.k21-fb-close:hover { border-color: var(--k21-warn, #facc15); color: var(--k21-warn, #facc15); }
.k21-fb-drawer-cta {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k21-warn, #facc15);
  background: rgba(250, 204, 21, 0.16);
  color: var(--k21-warn, #facc15);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 10px;
  cursor: pointer;
  letter-spacing: 0.03em;
}
.k21-fb-drawer-cta:hover { background: rgba(250, 204, 21, 0.28); }
.k21-fb-checklist { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
.k21-fb-check { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; background: var(--k21-surface, #0e2d54); border: 1px solid var(--k21-line-soft, rgba(103, 232, 249, 0.26)); font-size: 11.5px; color: var(--k21-text, #eef8ff); cursor: pointer; }
.k21-fb-check input { accent-color: var(--k21-accent, #67e8f9); margin: 0; }
.k21-fb-check-code { font-family: var(--k21-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k21-text-muted, #9bc3e4); }
.k21-fb-toasts { position: absolute; left: 12px; right: auto; bottom: 10px; width: min(300px, calc(100% - 24px)); z-index: 30; display: flex; flex-direction: column; gap: 5px; pointer-events: none; }
.k21-fb-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px 6px;
  background: rgba(7, 25, 48, 0.96);
  border: 1px solid var(--k21-accent, #67e8f9);
  border-left: 3px solid var(--k21-accent, #67e8f9);
  font-family: var(--k21-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--k21-text, #eef8ff);
  box-shadow: 0 6px 16px rgba(2, 10, 22, 0.52);
}
.k21-fb-toast-warn { border-color: var(--k21-warn, #facc15); border-left-color: var(--k21-warn, #facc15); }
.k21-fb-toast-msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k21-fb-toast-x { appearance: none; border: 0; background: transparent; color: var(--k21-text-muted, #9bc3e4); font-family: inherit; font-size: 13px; line-height: 1; padding: 0 2px; cursor: pointer; flex-shrink: 0; }
.k21-fb-toast-x:hover { color: var(--k21-warn, #facc15); }
.k21-fb-root button:focus-visible,
.k21-fb-root input:focus-visible { outline: 2px solid var(--k21-warn, #facc15); outline-offset: 2px; }
@media (max-width: 420px) {
  .k21-fb-root { min-height: 316px; padding: 10px 10px 124px; }
  .k21-fb-btn { font-size: 11px; padding: 5px 8px; }
  .k21-fb-toasts { left: 10px; width: min(296px, calc(100% - 20px)); }
}
@media (prefers-reduced-motion: reduce) {
  .k21-fb-root *,
  .k21-fb-root *::before,
  .k21-fb-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k21-fb-drawer,
  .k21-fb-backdrop,
  .k21-fb-toast { transition: none !important; animation: none !important; }
}
`;

export function DrawerToastBadge({
  className = '',
  onArchive,
}: DrawerToastBadgeProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const drawerId = `k21-fb-drawer-${uid}`;
  const titleId = `k21-fb-title-${uid}`;

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [layers, setLayers] = useState<readonly LayerOption[]>(INITIAL_LAYERS);
  const [archiveCount, setArchiveCount] = useState<number>(0);
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);

  const topRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const isOpenRef = useRef<boolean>(false);
  const openRafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef<number>(0);
  const manualToastSeqRef = useRef<number>(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((text: string, kind: 'info' | 'warn') => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5200);
    toastTimersRef.current.set(id, timer);
    setToasts((prev) => {
      const merged = [...prev, { id, text, kind }];
      if (merged.length > 3) {
        const evicted = merged.slice(0, merged.length - 3);
        for (const oldToast of evicted) {
          const oldTimer = toastTimersRef.current.get(oldToast.id);
          if (oldTimer !== undefined) {
            window.clearTimeout(oldTimer);
            toastTimersRef.current.delete(oldToast.id);
          }
        }
        return merged.slice(merged.length - 3);
      }
      return merged;
    });
  }, []);

  const setBackgroundInert = useCallback((state: boolean) => {
    const targets = [topRef.current, consoleRef.current];
    for (const el of targets) {
      if (!el) continue;
      el.inert = state;
      if (state) {
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.removeAttribute('aria-hidden');
      }
    }
  }, []);

  const openDrawer = () => {
    if (isOpenRef.current) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openRafRef.current !== null) {
      window.cancelAnimationFrame(openRafRef.current);
      openRafRef.current = null;
    }
    const reduced = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    isOpenRef.current = true;
    setBackgroundInert(true);
    setIsVisible(true);
    if (reduced) {
      setIsOpen(true);
    } else {
      openRafRef.current = window.requestAnimationFrame(() => {
        openRafRef.current = null;
        void drawerRef.current?.offsetWidth;
        setIsOpen(true);
      });
    }
  };

  const closeDrawer = useCallback(() => {
    if (!isOpenRef.current) return;
    if (openRafRef.current !== null) {
      window.cancelAnimationFrame(openRafRef.current);
      openRafRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    isOpenRef.current = false;
    setBackgroundInert(false);
    const drawerEl = drawerRef.current;
    if (
      !drawerEl ||
      drawerEl.contains(document.activeElement) ||
      !document.activeElement ||
      document.activeElement === document.body
    ) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    if (drawerEl) {
      drawerEl.setAttribute('aria-hidden', 'true');
      drawerEl.inert = true;
    }
    setIsOpen(false);
    const reduced = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (reduced) {
      setIsVisible(false);
    } else {
      closeTimerRef.current = window.setTimeout(() => {
        setIsVisible(false);
        closeTimerRef.current = null;
      }, 220);
    }
  }, [setBackgroundInert]);

  useEffect(() => {
    setBackgroundInert(isOpen);
    const drawerEl = drawerRef.current;
    if (!drawerEl) return;
    drawerEl.inert = !isOpen;
    if (isOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, isVisible, setBackgroundInert]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const drawerEl = drawerRef.current;
      if (!drawerEl) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          drawerEl.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (!drawerEl.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
          return;
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  useEffect(() => {
    const timersMap = toastTimersRef.current;
    return () => {
      if (openRafRef.current !== null) {
        window.cancelAnimationFrame(openRafRef.current);
        openRafRef.current = null;
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
    };
  }, []);

  const handleArchive = () => {
    const next = archiveCount + 1;
    setArchiveCount(next);
    pushToast(`REV 05 #${String(next).padStart(2, '0')} 蓝图已签发归档`, 'info');
    onArchive?.(next);
  };

  const handleTriggerToast = (kind: 'info' | 'warn') => {
    manualToastSeqRef.current += 1;
    const nextNum = manualToastSeqRef.current;
    const msg =
      kind === 'warn'
        ? `CMM #${String(nextNum).padStart(2, '0')} · 轴承孔公差 IT6 复核通过`
        : `DWG #${String(nextNum).padStart(2, '0')} · 已派发至五轴加工车间`;
    pushToast(msg, kind);
  };

  const toggleLayer = (id: string) => {
    setLayers((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  };

  const readyCount = layers.filter((l) => l.checked).length;

  return (
    <div className={`k21-fb-root${isOpen ? ' k21-fb-open' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div ref={topRef} className="k21-fb-top">
        <span className="k21-fb-kicker">REV-CONSOLE · DIN A4</span>
        <div className="k21-fb-badges">
          <span className="k21-fb-badge">
            <span className="k21-fb-dot" aria-hidden="true" />
            REV 04 生效
          </span>
          <span className="k21-fb-badge k21-fb-badge-warn">{readyCount} 图层就绪</span>
        </div>
      </div>

      <div ref={consoleRef} className="k21-fb-console">
        <div className="k21-fb-console-title">
          <span>蓝图修订与图层派发台</span>
          <span className="k21-fb-count">已归档 {archiveCount} 次</span>
        </div>
        <div className="k21-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k21-fb-btn k21-fb-btn-primary"
            aria-expanded={isOpen}
            aria-controls={drawerId}
            onClick={openDrawer}
          >
            打开图层抽屉
          </button>
          <button type="button" className="k21-fb-btn" onClick={() => handleTriggerToast('info')}>
            派发修订通告
          </button>
          <button type="button" className="k21-fb-btn" onClick={() => handleTriggerToast('warn')}>
            公差核验提醒
          </button>
        </div>
      </div>

      <div className="k21-fb-backdrop" hidden={!isVisible} onClick={closeDrawer} />

      <div className="k21-fb-drawer-clip">
        <aside
          ref={drawerRef}
          id={drawerId}
          className="k21-fb-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={!isOpen}
          hidden={!isVisible}
        >
          <div className="k21-fb-drawer-head">
            <h4 id={titleId} className="k21-fb-drawer-title">
              CAD 图层核对清单
            </h4>
            <button ref={closeBtnRef} type="button" className="k21-fb-close" aria-label="关闭图层抽屉" onClick={closeDrawer}>
              ×
            </button>
          </div>

          <button type="button" className="k21-fb-drawer-cta" onClick={handleArchive}>
            签发 REV 05 归档
          </button>

          <ul className="k21-fb-checklist">
            {layers.map((layer) => (
              <li key={layer.id}>
                <label className="k21-fb-check">
                  <span>
                    <input type="checkbox" checked={layer.checked} onChange={() => toggleLayer(layer.id)} /> {layer.label}
                  </span>
                  <span className="k21-fb-check-code">{layer.code}</span>
                </label>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="k21-fb-toasts" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`k21-fb-toast${toast.kind === 'warn' ? ' k21-fb-toast-warn' : ''}`}
            role="status"
          >
            <span className="k21-fb-toast-msg">{toast.text}</span>
            <button type="button" className="k21-fb-toast-x" aria-label="关闭通告" onClick={() => dismissToast(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
