import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface CrateCheckItem {
  readonly id: string;
  readonly label: string;
  readonly checked?: boolean;
}

export interface KilnBadgeItem {
  readonly label: string;
  readonly tone?: 'pulse' | 'moss' | 'ember';
}

export interface DrawerToastBadgeProps {
  readonly title?: string;
  readonly drawerTitle?: string;
  readonly badges?: readonly KilnBadgeItem[];
  readonly checklist?: readonly CrateCheckItem[];
  readonly className?: string;
}

interface ToastItem {
  readonly id: number;
  readonly text: string;
  readonly tone: 'ember' | 'moss';
}

const DEFAULT_BADGES: readonly KilnBadgeItem[] = [
  { label: '封窑升温中', tone: 'pulse' },
  { label: '自然落灰', tone: 'moss' },
  { label: '金缮养护', tone: 'ember' },
];

const DEFAULT_CHECKLIST: readonly CrateCheckItem[] = [
  { id: 'straw', label: '稻草绳防震护衬', checked: true },
  { id: 'tag', label: '烧印木质窑签卡', checked: true },
];

const STYLES = `
.k23-crate-root,
.k23-crate-root *,
.k23-crate-root *::before,
.k23-crate-root *::after {
  box-sizing: border-box;
}
.k23-crate-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 300px;
  margin: 0 auto;
  padding: 112px 14px 12px;
  border-radius: 20px 14px 22px 16px;
  background-color: var(--k23-bg, #f2ebe3);
  background-image:
    radial-gradient(rgba(150, 70, 40, 0.07) 1px, transparent 1px),
    linear-gradient(155deg, rgba(250, 245, 238, 0.88) 0%, rgba(230, 220, 208, 0.42) 100%);
  background-size: 20px 20px, 100% 100%;
  border: 1px solid var(--k23-border, #d4c5b5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 14px 28px -16px rgba(44, 34, 29, 0.34),
    0 2px 6px rgba(44, 34, 29, 0.08);
  color: var(--k23-text, #2c221d);
  font-family: var(--k23-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
  contain: layout paint;
}
.k23-crate-toasts {
  position: absolute;
  top: 8px;
  left: 12px;
  right: 12px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: none;
}
.k23-crate-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 10px 8px 11px 9px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-accent, #b85d3b);
  box-shadow: 0 6px 14px -8px rgba(44, 34, 29, 0.34);
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--k23-text, #2c221d);
}
.k23-crate-toast[data-tone="moss"] {
  border-color: var(--k23-accent-alt, #526348);
}
.k23-crate-toast-msg {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.k23-crate-toast-close {
  flex-shrink: 0;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k23-muted, #5e4e44);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
}
.k23-crate-toast-close:hover {
  color: var(--k23-accent-deep, #964628);
}
.k23-crate-bg {
  position: relative;
  z-index: 1;
}
.k23-crate-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.k23-crate-title {
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-crate-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.k23-crate-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
  color: var(--k23-text, #2c221d);
}
.k23-crate-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--k23-accent, #b85d3b);
}
.k23-crate-dot-pulse {
  animation: k23-crate-breathe 2.2s ease-in-out infinite;
}
.k23-crate-dot-moss {
  background-color: var(--k23-accent-alt, #526348);
}
.k23-crate-console {
  padding: 12px;
  border-radius: 14px 10px 16px 12px;
  background-color: var(--k23-surface, #faf5ee);
  border: 1px solid var(--k23-border, #d4c5b5);
}
.k23-crate-note {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--k23-muted, #5e4e44);
}
.k23-crate-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.k23-crate-btn {
  appearance: none;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 12px;
  border-radius: 11px 8px 13px 9px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}
.k23-crate-btn-open {
  border: 1px solid var(--k23-btn-bot, #8a3d20);
  background: linear-gradient(180deg, var(--k23-btn-top, #a44d2d) 0%, var(--k23-btn-bot, #8a3d20) 100%);
  color: #ffffff;
}
.k23-crate-btn-toast {
  border: 1px solid var(--k23-accent-alt, #526348);
  background-color: var(--k23-accent-alt, #526348);
  color: #ffffff;
}
.k23-crate-btn-ghost {
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-bg, #f2ebe3);
  color: var(--k23-accent-deep, #964628);
}
.k23-crate-btn:focus-visible,
.k23-crate-toast-close:focus-visible,
.k23-crate-close:focus-visible,
.k23-crate-check:focus-visible {
  outline: 2px solid var(--k23-accent-deep, #964628);
  outline-offset: 2px;
}
.k23-crate-backdrop {
  position: absolute;
  inset: 0;
  z-index: 15;
  background-color: rgba(44, 34, 29, 0.34);
  opacity: 0;
  transition: opacity 220ms ease;
}
.k23-crate-root.k23-crate-open .k23-crate-backdrop {
  opacity: 1;
}
.k23-crate-drawer-clip {
  position: absolute;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  pointer-events: none;
}
.k23-crate-drawer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: calc(100% - 110px);
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px 12px;
  border-radius: 18px 16px 0 0;
  background-color: var(--k23-surface, #faf5ee);
  border-top: 2px solid var(--k23-accent, #b85d3b);
  box-shadow: 0 -10px 24px -10px rgba(44, 34, 29, 0.36);
  transform: translate3d(0, 100%, 0);
  transition: transform 220ms var(--k23-ease, cubic-bezier(0.24, 0.82, 0.34, 1));
}
.k23-crate-root.k23-crate-open .k23-crate-drawer {
  transform: translate3d(0, 0, 0);
}
.k23-crate-drawer[hidden],
.k23-crate-backdrop[hidden] {
  display: none;
}
.k23-crate-dhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k23-crate-dtitle {
  margin: 0;
  font-family: var(--k23-font-serif, "Songti SC", Georgia, serif);
  font-size: 14px;
  font-weight: 700;
  color: var(--k23-text, #2c221d);
}
.k23-crate-close {
  appearance: none;
  border: 1px solid var(--k23-border, #d4c5b5);
  background-color: var(--k23-bg, #f2ebe3);
  color: var(--k23-text, #2c221d);
  font-size: 12px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 8px;
  cursor: pointer;
}
.k23-crate-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.k23-crate-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 9px;
  background-color: var(--k23-bg, #f2ebe3);
  border: 1px solid var(--k23-border, #d4c5b5);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.k23-crate-check {
  accent-color: var(--k23-accent-deep, #964628);
  margin: 0;
}
.k23-crate-dfoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k23-crate-summary {
  font-family: var(--k23-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k23-muted, #5e4e44);
}
@keyframes k23-crate-breathe {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
@media (max-width: 420px) {
  .k23-crate-root {
    min-height: 292px;
    padding: 96px 10px 10px;
  }
  .k23-crate-toasts {
    top: 6px;
    left: 10px;
    right: 10px;
    gap: 4px;
  }
  .k23-crate-toast {
    padding: 4px 8px;
    font-size: 11px;
  }
  .k23-crate-toast-close {
    padding: 1px 4px;
  }
  .k23-crate-top {
    margin-bottom: 6px;
  }
  .k23-crate-badges {
    gap: 5px;
    margin-bottom: 7px;
  }
  .k23-crate-badge {
    padding: 3px 8px;
    font-size: 10.5px;
  }
  .k23-crate-console {
    padding: 8px 10px;
  }
  .k23-crate-note {
    margin: 0 0 7px;
    font-size: 11.5px;
    line-height: 1.35;
  }
  .k23-crate-actions {
    gap: 6px;
  }
  .k23-crate-btn {
    font-size: 11.5px;
    padding: 6px 9px;
  }
  .k23-crate-drawer {
    max-height: calc(100% - 96px);
    padding: 9px 11px 10px;
    gap: 6px;
  }
  .k23-crate-item {
    padding: 5px 7px;
    font-size: 11px;
  }
  .k23-crate-list {
    grid-template-columns: 1fr;
    gap: 5px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k23-crate-root,
  .k23-crate-root *,
  .k23-crate-root *::before,
  .k23-crate-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k23-crate-drawer,
  .k23-crate-backdrop,
  .k23-crate-toast {
    transition: none !important;
    animation: none !important;
  }
}
`;

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

function bumpK23OpenSeq(root: HTMLElement): void {
  const nextSeq = (parseInt(document.documentElement.dataset.k23OpenSeq || '0', 10) || 0) + 1;
  document.documentElement.dataset.k23OpenSeq = String(nextSeq);
  root.dataset.k23Open = '1';
  root.dataset.k23OpenSeq = String(nextSeq);
}

function clearK23OpenSeq(root: HTMLElement): void {
  root.removeAttribute('data-k23-open');
  root.removeAttribute('data-k23-open-seq');
}

function isTopmostK23Open(root: HTMLElement): boolean {
  const mySeq = parseInt(root.dataset.k23OpenSeq || '0', 10) || 0;
  if (mySeq <= 0) return false;
  const peers = document.querySelectorAll<HTMLElement>('[data-k23-open="1"]');
  let maxSeq = 0;
  let maxCount = 0;
  peers.forEach((peer) => {
    const seq = parseInt(peer.dataset.k23OpenSeq || '0', 10) || 0;
    if (seq > maxSeq) {
      maxSeq = seq;
      maxCount = 1;
    } else if (seq === maxSeq) {
      maxCount += 1;
    }
  });
  return mySeq === maxSeq && maxCount === 1;
}

export function DrawerToastBadge({
  title = '素窑出窑装箱控制台',
  drawerTitle = '秋窑 #09 桐木装箱陶盘',
  badges = DEFAULT_BADGES,
  checklist = DEFAULT_CHECKLIST,
  className = '',
}: DrawerToastBadgeProps = {}) {
  const safeBadges = badges.length > 0 ? badges : DEFAULT_BADGES;
  const safeChecklist = checklist.length > 0 ? checklist : DEFAULT_CHECKLIST;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `k23-crate-title-${uid}`;

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    safeChecklist.forEach((item) => {
      map[item.id] = item.checked !== false;
    });
    return map;
  });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openRafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());

  const cancelPending = useCallback(() => {
    if (openRafRef.current !== null) {
      window.cancelAnimationFrame(openRafRef.current);
      openRafRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (msg: string, tone: 'ember' | 'moss') => {
      toastSeqRef.current += 1;
      const id = toastSeqRef.current;
      const nextToast: ToastItem = { id, text: `#${id} · ${msg}`, tone };
      setToasts((prev) => {
        const list = [...prev, nextToast];
        while (list.length > 3) {
          const evicted = list.shift();
          if (evicted) {
            const oldTimer = toastTimersRef.current.get(evicted.id);
            if (oldTimer !== undefined) {
              window.clearTimeout(oldTimer);
              toastTimersRef.current.delete(evicted.id);
            }
          }
        }
        return list;
      });
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const openDrawer = useCallback(() => {
    cancelPending();
    if (rootRef.current) {
      bumpK23OpenSeq(rootRef.current);
    }
    setIsVisible(true);
    if (isReducedMotion()) {
      setIsOpen(true);
    } else {
      openRafRef.current = window.requestAnimationFrame(() => {
        openRafRef.current = null;
        void drawerRef.current?.offsetWidth;
        setIsOpen(true);
      });
    }
  }, [cancelPending]);

  const closeDrawer = useCallback(() => {
    cancelPending();
    const root = rootRef.current;
    if (root) {
      clearK23OpenSeq(root);
    }
    if (bgRef.current) {
      bgRef.current.inert = false;
      bgRef.current.removeAttribute('aria-hidden');
    }
    const drawer = drawerRef.current;
    const active = document.activeElement;
    if (
      drawer &&
      (drawer.contains(active) ||
        Boolean(root && root.contains(active)) ||
        !active ||
        active === document.body ||
        active === document.documentElement)
    ) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    if (drawer) {
      drawer.setAttribute('aria-hidden', 'true');
      drawer.inert = true;
    }
    setIsOpen(false);
    if (isReducedMotion()) {
      setIsVisible(false);
    } else {
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setIsVisible(false);
      }, 220);
    }
  }, [cancelPending]);

  useEffect(() => {
    if (bgRef.current) {
      bgRef.current.inert = isOpen;
    }
    if (drawerRef.current) {
      drawerRef.current.inert = !isOpen;
    }
    const root = rootRef.current;
    if (root) {
      if (isOpen) {
        if (!root.dataset.k23OpenSeq) {
          bumpK23OpenSeq(root);
        } else {
          root.dataset.k23Open = '1';
        }
      } else {
        clearK23OpenSeq(root);
      }
    }
    if (isOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const root = rootRef.current;
      const drawer = drawerRef.current;
      if (!root || !drawer || !root.isConnected || e.defaultPrevented) return;
      const active = document.activeElement;
      const isBodyFallback = !active || active === document.body || active === document.documentElement;
      if (!isBodyFallback) {
        if (!root.contains(active)) return;
      } else if (!isTopmostK23Open(root)) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (!drawer.contains(active)) {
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
  }, [isOpen, closeDrawer]);

  useEffect(() => {
    const timersMap = toastTimersRef.current;
    const root = rootRef.current;
    return () => {
      cancelPending();
      if (root) clearK23OpenSeq(root);
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
    };
  }, [cancelPending]);

  const checkedCount = safeChecklist.filter((item) => checkedMap[item.id]).length;

  return (
    <div
      ref={rootRef}
      className={`k23-kiln-root k23-crate-root${isOpen ? ' k23-crate-open' : ''}${className ? ` ${className}` : ''}`}
      onPointerDown={() => {
        if (isOpen && rootRef.current) bumpK23OpenSeq(rootRef.current);
      }}
      onFocus={() => {
        if (isOpen && rootRef.current) bumpK23OpenSeq(rootRef.current);
      }}
    >
      <style>{STYLES}</style>
      <div className="k23-crate-toasts" role="region" aria-label="窑态通知条" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k23-crate-toast" data-tone={toast.tone}>
            <span className="k23-crate-toast-msg">{toast.text}</span>
            <button
              type="button"
              className="k23-crate-toast-close"
              aria-label="关闭提醒"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="k23-crate-bg" ref={bgRef} aria-hidden={isOpen ? 'true' : undefined}>
        <div className="k23-crate-top">
          <span className="k23-crate-title">{title}</span>
        </div>

        <div className="k23-crate-badges">
          {safeBadges.map((b) => (
            <span key={b.label} className="k23-crate-badge">
              <span
                className={`k23-crate-dot${b.tone === 'pulse' ? ' k23-crate-dot-pulse' : ''}${b.tone === 'moss' ? ' k23-crate-dot-moss' : ''}`}
                aria-hidden="true"
              />
              {b.label}
            </span>
          ))}
        </div>

        <div className="k23-crate-console">
          <p className="k23-crate-note">上方为陶片提醒跑道，底部可升起桐木装箱陶盘抽屉核对护衬清单。</p>
          <div className="k23-crate-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k23-crate-btn k23-crate-btn-open"
              aria-expanded={isOpen}
              onClick={openDrawer}
            >
              打开装箱陶盘
            </button>
            <button
              type="button"
              className="k23-crate-btn k23-crate-btn-toast"
              onClick={() => pushToast('火膛温度 1260°C · 维持弱还原焰', 'ember')}
            >
              推送窑温提醒
            </button>
            <button
              type="button"
              className="k23-crate-btn k23-crate-btn-ghost"
              onClick={() => pushToast('窑腹落灰玻化度达标 · 可装匣', 'moss')}
            >
              记录落灰检验
            </button>
          </div>
        </div>
      </div>

      <div className="k23-crate-backdrop" hidden={!isVisible} onClick={closeDrawer} />

      <div className="k23-crate-drawer-clip">
        <aside
          ref={drawerRef}
          className="k23-crate-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={isOpen ? 'false' : 'true'}
          hidden={!isVisible}
        >
          <div className="k23-crate-dhead">
            <h3 id={titleId} className="k23-crate-dtitle">
              {drawerTitle}
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k23-crate-close"
              onClick={closeDrawer}
            >
              收起
            </button>
          </div>
          <div className="k23-crate-list">
            {safeChecklist.map((item) => (
              <label key={item.id} className="k23-crate-item">
                <input
                  type="checkbox"
                  className="k23-crate-check"
                  checked={Boolean(checkedMap[item.id])}
                  onChange={() =>
                    setCheckedMap((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <div className="k23-crate-dfoot">
            <span className="k23-crate-summary">
              已核验 {checkedCount} / {safeChecklist.length} 项包装
            </span>
            <button
              type="button"
              className="k23-crate-btn k23-crate-btn-open"
              onClick={() => {
                pushToast(`已核验 ${checkedCount} 项护衬并封箱登记`, 'moss');
                closeDrawer();
              }}
            >
              确认封箱发窑
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default DrawerToastBadge;
