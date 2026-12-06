import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface DrawerToastBadgeProps {
  className?: string;
  onSavePreset?: (count: number) => void;
}

interface ToastItem {
  id: number;
  text: string;
  kind: 'brass' | 'amber';
}

interface PatchOption {
  id: string;
  label: string;
  tag: string;
  checked: boolean;
}

const INITIAL_PATCHES: readonly PatchOption[] = [
  { id: 'bass', label: '黑胶低频补偿', tag: '+1.5dB', checked: true },
  { id: 'bypass', label: '纯甲类直通', tag: 'BYPASS', checked: true },
  { id: 'night', label: '夜间柔声限幅', tag: '-12dB', checked: false },
];

const STYLES = `
.k22-fb-root,
.k22-fb-root *,
.k22-fb-root *::before,
.k22-fb-root *::after {
  box-sizing: border-box;
}
@keyframes k22-fb-glow {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px rgba(245, 158, 11, 0.9); }
  50% { opacity: 0.45; box-shadow: 0 0 3px rgba(245, 158, 11, 0.4); }
}
.k22-fb-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 320px;
  margin: 0 auto;
  padding: 14px 16px 128px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.025) 0,
      rgba(212, 168, 83, 0.025) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2f2119 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 18px 36px rgba(10, 6, 3, 0.56), inset 0 1px 0 rgba(239, 208, 141, 0.16);
  overflow: hidden;
  overflow: clip;
}
.k22-fb-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); }
.k22-fb-kicker { font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 12.5px; font-weight: 700; letter-spacing: 0.04em; color: var(--k22-accent-bright, #efd08d); }
.k22-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.k22-fb-badge { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 999px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36)); font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k22-text, #f5ecdf); white-space: nowrap; }
.k22-fb-badge-brass { border-color: var(--k22-amber, #f59e0b); color: var(--k22-accent-bright, #efd08d); }
.k22-fb-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--k22-amber, #f59e0b); animation: k22-fb-glow 2s ease-in-out infinite; }
.k22-fb-rack { padding: 11px 12px; border-radius: 8px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28)); }
.k22-fb-rack-head { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: var(--k22-text, #f5ecdf); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k22-fb-saved { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; color: var(--k22-accent, #d4a853); }
.k22-fb-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.k22-fb-btn { appearance: none; border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42)); border-radius: 6px; background: #281b14; color: var(--k22-text, #f5ecdf); font-family: inherit; font-size: 11.5px; font-weight: 600; padding: 6px 10px; cursor: pointer; white-space: nowrap; }
.k22-fb-btn:hover { border-color: var(--k22-accent-bright, #efd08d); background: #35251b; }
.k22-fb-btn-brass { border-color: #f0d596; background: linear-gradient(180deg, #ebd08d 0%, #c69438 56%, #966b1e 100%); color: #1c1209; font-weight: 700; }
.k22-fb-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(12, 7, 4, 0.66); opacity: 0; pointer-events: none; transition: opacity 200ms ease; }
.k22-fb-root.k22-fb-open .k22-fb-backdrop { opacity: 1; pointer-events: auto; }
.k22-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(272px, 86%);
  z-index: 20;
  background: linear-gradient(180deg, #271b14 0%, #160f0b 100%);
  border-left: 1.5px solid var(--k22-accent, #d4a853);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  transform: translate3d(100%, 0, 0);
  transition: transform 220ms cubic-bezier(0.25, 0.9, 0.3, 1);
  box-shadow: -12px 0 26px rgba(6, 3, 1, 0.72);
}
.k22-fb-root.k22-fb-open .k22-fb-drawer { transform: translate3d(0, 0, 0); }
.k22-fb-drawer[hidden], .k22-fb-backdrop[hidden] { display: none; }
.k22-fb-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28)); }
.k22-fb-drawer-title { margin: 0; font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 13px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); }
.k22-fb-close { appearance: none; border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42)); border-radius: 5px; background: var(--k22-surface-deep, #150e0a); color: var(--k22-text, #f5ecdf); font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 12px; width: 24px; height: 24px; padding: 0; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; }
.k22-fb-close:hover { border-color: var(--k22-amber, #f59e0b); color: var(--k22-amber, #f59e0b); }
.k22-fb-drawer-cta { appearance: none; width: 100%; border: 1px solid #f2d798; border-radius: 6px; background: linear-gradient(180deg, #ecd08d 0%, #c69438 56%, #966b1e 100%); color: #1c1209; font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 12.5px; font-weight: 700; padding: 8px 10px; cursor: pointer; }
.k22-fb-list { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
.k22-fb-opt { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-radius: 6px; background: rgba(21, 14, 10, 0.78); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.26)); font-size: 11.5px; color: var(--k22-text, #f5ecdf); cursor: pointer; }
.k22-fb-opt input { accent-color: var(--k22-accent, #d4a853); margin: 0; }
.k22-fb-opt-tag { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9.5px; color: var(--k22-text-muted, #c2ab8f); }
.k22-fb-toasts { position: absolute; left: 12px; right: auto; bottom: 10px; width: min(300px, calc(100% - 24px)); z-index: 30; display: flex; flex-direction: column; gap: 5px; pointer-events: none; }
.k22-fb-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px 6px;
  border-radius: 6px;
  background: rgba(26, 18, 13, 0.97);
  border: 1px solid var(--k22-accent, #d4a853);
  border-left: 3px solid var(--k22-accent, #d4a853);
  font-family: var(--k22-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--k22-text, #f5ecdf);
  box-shadow: 0 6px 16px rgba(8, 4, 2, 0.62);
}
.k22-fb-toast-amber { border-color: var(--k22-amber, #f59e0b); border-left-color: var(--k22-amber, #f59e0b); }
.k22-fb-toast-msg { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k22-fb-toast-x { appearance: none; border: 0; background: transparent; color: var(--k22-text-muted, #c2ab8f); font-family: inherit; font-size: 13px; line-height: 1; padding: 0 2px; cursor: pointer; flex-shrink: 0; }
.k22-fb-toast-x:hover { color: var(--k22-amber, #f59e0b); }
.k22-fb-root button:focus-visible,
.k22-fb-root input:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
@media (max-width: 420px) {
  .k22-fb-root { min-height: 316px; padding: 10px 10px 124px; }
  .k22-fb-btn { font-size: 11px; padding: 5px 8px; }
  .k22-fb-toasts { left: 10px; width: min(296px, calc(100% - 20px)); }
}
@media (prefers-reduced-motion: reduce) {
  .k22-fb-root *,
  .k22-fb-root *::before,
  .k22-fb-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-fb-drawer,
  .k22-fb-backdrop,
  .k22-fb-toast { transition: none !important; animation: none !important; }
}
`;

export function DrawerToastBadge({
  className = '',
  onSavePreset,
}: DrawerToastBadgeProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const drawerId = `k22-fb-drawer-${uid}`;
  const titleId = `k22-fb-title-${uid}`;

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [patches, setPatches] = useState<readonly PatchOption[]>(INITIAL_PATCHES);
  const [savedCount, setSavedCount] = useState<number>(0);
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);

  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((text: string, kind: 'brass' | 'amber') => {
    toastSeqRef.current += 1;
    const id = toastSeqRef.current;
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5200);
    toastTimersRef.current.set(id, timer);
    setToasts((prev) => {
      const trimmed = prev.length >= 3 ? prev.slice(prev.length - 2) : prev;
      return [...trimmed, { id, text, kind }];
    });
  }, []);

  const openDrawer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsVisible(true);
    setIsOpen(true);
  };

  const closeDrawer = useCallback(() => {
    const drawerEl = drawerRef.current;
    if (drawerEl && drawerEl.contains(document.activeElement)) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    if (drawerEl) {
      drawerEl.inert = true;
    }
    setIsOpen(false);
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsVisible(false);
    } else {
      closeTimerRef.current = window.setTimeout(() => {
        setIsVisible(false);
        closeTimerRef.current = null;
      }, 220);
    }
  }, []);

  useEffect(() => {
    const drawerEl = drawerRef.current;
    if (!drawerEl) return;
    drawerEl.inert = !isOpen;
    if (isOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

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
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
    };
  }, []);

  const handleSave = () => {
    const next = savedCount + 1;
    setSavedCount(next);
    pushToast(`PRESET #${String(next).padStart(2, '0')} · 声学跳线配置已写入`, 'brass');
    onSavePreset?.(next);
  };

  const handleTriggerToast = (kind: 'brass' | 'amber') => {
    const nextNum = toastSeqRef.current + 1;
    const msg =
      kind === 'amber'
        ? `BIAS #${String(nextNum).padStart(2, '0')} · 300B 栅极偏压 65mA 稳定`
        : `VU #${String(nextNum).padStart(2, '0')} · 试听室声压 -3.2dB 理想态`;
    pushToast(msg, kind);
  };

  const togglePatch = (id: string) => {
    setPatches((prev) => prev.map((p) => (p.id === id ? { ...p, checked: !p.checked } : p)));
  };

  const activeBusCount = patches.filter((p) => p.checked).length;

  return (
    <div className={`k22-fb-root${isOpen ? ' k22-fb-open' : ''}${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-fb-top">
        <span className="k22-fb-kicker">KRONEN-22 试听机架</span>
        <div className="k22-fb-badges">
          <span className="k22-fb-badge">
            <span className="k22-fb-dot" aria-hidden="true" />
            300B 预热就绪
          </span>
          <span className="k22-fb-badge k22-fb-badge-brass">{activeBusCount} 路接入</span>
        </div>
      </div>

      <div className="k22-fb-rack">
        <div className="k22-fb-rack-head">
          <span>声学跳线与电平播报台</span>
          <span className="k22-fb-saved">已存预设 {savedCount} 组</span>
        </div>
        <div className="k22-fb-actions">
          <button
            ref={openBtnRef}
            type="button"
            className="k22-fb-btn k22-fb-btn-brass"
            aria-expanded={isOpen}
            aria-controls={drawerId}
            onClick={openDrawer}
          >
            打开跳线抽屉
          </button>
          <button type="button" className="k22-fb-btn" onClick={() => handleTriggerToast('brass')}>
            发送电平播报
          </button>
          <button type="button" className="k22-fb-btn" onClick={() => handleTriggerToast('amber')}>
            偏压自检提示
          </button>
        </div>
      </div>

      <div className="k22-fb-backdrop" hidden={!isVisible} onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        id={drawerId}
        className="k22-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        hidden={!isVisible}
      >
        <div className="k22-fb-drawer-head">
          <h4 id={titleId} className="k22-fb-drawer-title">
            试听室声学跳线盘
          </h4>
          <button ref={closeBtnRef} type="button" className="k22-fb-close" aria-label="关闭跳线抽屉" onClick={closeDrawer}>
            ×
          </button>
        </div>

        <button type="button" className="k22-fb-drawer-cta" onClick={handleSave}>
          保存声学预设
        </button>

        <ul className="k22-fb-list">
          {patches.map((opt) => (
            <li key={opt.id}>
              <label className="k22-fb-opt">
                <span>
                  <input type="checkbox" checked={opt.checked} onChange={() => togglePatch(opt.id)} /> {opt.label}
                </span>
                <span className="k22-fb-opt-tag">{opt.tag}</span>
              </label>
            </li>
          ))}
        </ul>
      </aside>

      <div className="k22-fb-toasts" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`k22-fb-toast${toast.kind === 'amber' ? ' k22-fb-toast-amber' : ''}`}
            role="status"
          >
            <span className="k22-fb-toast-msg">{toast.text}</span>
            <button type="button" className="k22-fb-toast-x" aria-label="关闭播报" onClick={() => dismissToast(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
