import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export interface VelvetGiftItem {
  id: string;
  name: string;
  meta: string;
}

export interface DrawerToastBadgeProps {
  kicker?: string;
  badges?: string[];
  gifts?: VelvetGiftItem[];
  onSealConfirm?: (count: number) => void;
}

interface SatinToast {
  id: number;
  text: string;
}

const DEFAULT_BADGES = ['沙龙现货', 'GRASSE · NO. 11', '手工烫金'];

const DEFAULT_GIFTS: VelvetGiftItem[] = [
  { id: 'extrait', name: '75ml 典藏礼盒 · 五月玫瑰', meta: '¥1,480' },
  { id: 'foil', name: '24K 香槟金箔私印落款', meta: '¥260' },
  { id: 'blotter', name: '格拉斯棉纸试香卡组', meta: '赠礼' },
];

const TOAST_MESSAGES = [
  '已系好香槟真丝缎带并登记恒温礼送',
  '火漆铜模已预热至 118°C · 准备落款',
  '2ml 同香型玻璃试香管已随匣入袋',
  '格拉斯调香师签章礼卡已归入内盖',
];

const STYLES = `
.k11-fbk-root {
  position: relative;
  width: 100%;
  max-width: 100%;
  min-height: 336px;
  box-sizing: border-box;
  color-scheme: dark;
  background-color: var(--k11-bg, #191216);
  background-image: radial-gradient(ellipse at 75% 15%, rgba(231, 207, 164, 0.12), transparent 62%);
  color: var(--k11-text, #f8f1e9);
  border: 1px solid var(--k11-border, #45333d);
  border-radius: 16px;
  box-shadow: 0 20px 44px rgba(9, 4, 8, 0.52), inset 0 1px 0 rgba(248, 241, 233, 0.08);
  font-family: var(--k11-sans, 'Optima', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k11-fbk-root *, .k11-fbk-root *::before, .k11-fbk-root *::after {
  box-sizing: border-box;
}
.k11-fbk-root [hidden] {
  display: none !important;
}
.k11-fbk-main {
  padding: 16px 16px 120px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.k11-fbk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.k11-fbk-kicker {
  font-family: var(--k11-serif, 'Baskerville', Georgia, serif);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--k11-accent, #e7cfa4);
}
.k11-fbk-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.k11-fbk-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: var(--k11-surface, #261c22);
  border: 1px solid rgba(231, 207, 164, 0.34);
  font-size: 11px;
  color: var(--k11-text, #f8f1e9);
}
.k11-fbk-pearl {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--k11-accent, #e7cfa4);
  box-shadow: 0 0 0 0 rgba(231, 207, 164, 0.55);
  animation: k11-fbk-pulse 2.2s ease-in-out infinite;
}
@keyframes k11-fbk-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(231, 207, 164, 0.5); }
  50% { box-shadow: 0 0 0 5px rgba(231, 207, 164, 0); }
}
.k11-fbk-console {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  border: 1px dashed rgba(231, 207, 164, 0.28);
}
.k11-fbk-open, .k11-fbk-toast-btn {
  appearance: none;
  padding: 9px 14px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: background-color 0.26s ease, border-color 0.26s ease, transform 0.2s ease;
}
.k11-fbk-open {
  background-color: var(--k11-accent, #e7cfa4);
  border: 1px solid var(--k11-accent-bright, #f6e7c8);
  color: #191216;
}
.k11-fbk-open:hover { background-color: var(--k11-accent-bright, #f6e7c8); }
.k11-fbk-toast-btn {
  background-color: var(--k11-bg, #191216);
  border: 1px solid rgba(231, 207, 164, 0.44);
  color: var(--k11-text, #f8f1e9);
}
.k11-fbk-toast-btn:hover {
  border-color: var(--k11-accent, #e7cfa4);
  background-color: var(--k11-surface-elevated, #33252d);
}
.k11-fbk-open:active, .k11-fbk-toast-btn:active, .k11-fbk-close:active, .k11-fbk-seal-cta:active {
  transform: scale(0.97);
}
.k11-fbk-open:focus-visible, .k11-fbk-toast-btn:focus-visible, .k11-fbk-close:focus-visible,
.k11-fbk-seal-cta:focus-visible, .k11-fbk-drawer:focus-visible {
  outline: 2px solid var(--k11-accent-bright, #f6e7c8);
  outline-offset: 2px;
}
.k11-fbk-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k11-muted, #c2adb4);
}
.k11-fbk-backdrop {
  position: absolute;
  inset: 0;
  z-index: 10;
  background-color: rgba(11, 6, 10, 0.62);
  animation: k11-fbk-fade 0.24s ease;
}
@keyframes k11-fbk-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
.k11-fbk-drawer {
  position: absolute;
  top: 10px;
  right: 10px;
  bottom: 112px;
  width: min(272px, calc(100% - 20px));
  z-index: 12;
  border-radius: 12px;
  background-color: var(--k11-surface, #261c22);
  border: 1px solid rgba(231, 207, 164, 0.56);
  box-shadow: -10px 14px 32px rgba(5, 2, 4, 0.65);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  animation: k11-fbk-slide-in 0.3s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
@keyframes k11-fbk-slide-in {
  from { opacity: 0; transform: translate3d(18px, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
.k11-fbk-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.k11-fbk-drawer-title {
  margin: 0;
  font-family: var(--k11-serif, 'Baskerville', 'Songti SC', Georgia, serif);
  font-size: 13px;
  font-weight: 600;
  color: var(--k11-accent-bright, #f6e7c8);
}
.k11-fbk-close {
  appearance: none;
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid var(--k11-border, #45333d);
  background-color: var(--k11-bg, #191216);
  color: var(--k11-text, #f8f1e9);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.22s ease, transform 0.2s ease;
}
.k11-fbk-close:hover { border-color: var(--k11-accent, #e7cfa4); }
.k11-fbk-seal-cta {
  appearance: none;
  width: 100%;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid var(--k11-accent-bright, #f6e7c8);
  background-color: var(--k11-accent, #e7cfa4);
  color: #191216;
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 0.24s ease, transform 0.2s ease;
}
.k11-fbk-seal-cta:hover { background-color: var(--k11-accent-bright, #f6e7c8); }
.k11-fbk-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow-y: auto;
  min-height: 0;
}
.k11-fbk-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 8px;
  background-color: var(--k11-bg, #191216);
  border: 1px solid var(--k11-border, #45333d);
  font-size: 11px;
}
.k11-fbk-item-name {
  color: var(--k11-text, #f8f1e9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k11-fbk-item-meta {
  color: var(--k11-accent, #e7cfa4);
  flex-shrink: 0;
}
.k11-fbk-toasts {
  position: absolute;
  left: 10px;
  bottom: 8px;
  z-index: 20;
  max-width: min(286px, calc(100% - 20px));
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: none;
}
.k11-fbk-toast {
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  background-color: var(--k11-surface-elevated, #33252d);
  border: 1px solid rgba(231, 207, 164, 0.56);
  color: var(--k11-text, #f8f1e9);
  box-shadow: 0 8px 18px rgba(7, 3, 6, 0.5);
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  pointer-events: none;
  animation: k11-fbk-toast-in 0.24s var(--k11-ease, cubic-bezier(0.25, 0.85, 0.35, 1));
}
@keyframes k11-fbk-toast-in {
  from { opacity: 0; transform: translate3d(-10px, 6px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
.k11-fbk-toast-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--k11-accent, #e7cfa4);
  flex-shrink: 0;
}
.k11-fbk-toast-msg {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
@media (max-width: 440px) {
  .k11-fbk-main { padding: 12px 12px 120px; }
}
@media (prefers-reduced-motion: reduce) {
  .k11-fbk-root *, .k11-fbk-root *::before, .k11-fbk-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k11-fbk-pearl, .k11-fbk-drawer, .k11-fbk-backdrop, .k11-fbk-toast {
    animation: none !important;
  }
}
`;

export function DrawerToastBadge({
  kicker = 'COFFRET CONCIERGE · 礼袋与通知',
  badges,
  gifts,
  onSealConfirm,
}: DrawerToastBadgeProps = {}) {
  const safeBadges = badges && badges.length > 0 ? badges : DEFAULT_BADGES;
  const safeGifts = gifts && gifts.length > 0 ? gifts : DEFAULT_GIFTS;

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `k11-fbk-t-${uid}`;

  const [isOpen, setIsOpen] = useState(false);
  const [toasts, setToasts] = useState<SatinToast[]>([]);

  const rootRef = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const seqRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const pushToast = useCallback((customText?: string) => {
    seqRef.current += 1;
    const id = seqRef.current;
    const body = customText ?? TOAST_MESSAGES[(id - 1) % TOAST_MESSAGES.length] ?? '';
    setToasts((prev) => [...prev.slice(-2), { id, text: `#${id} ${body}` }]);
  }, []);

  useEffect(() => {
    const activeIds = new Set(toasts.map((t) => t.id));
    timersRef.current.forEach((timer, id) => {
      if (!activeIds.has(id)) {
        clearTimeout(timer);
        timersRef.current.delete(id);
      }
    });
    toasts.forEach((toast) => {
      if (!timersRef.current.has(toast.id)) {
        const timer = setTimeout(() => {
          timersRef.current.delete(toast.id);
          setToasts((prev) => prev.filter((item) => item.id !== toast.id));
        }, 3800);
        timersRef.current.set(toast.id, timer);
      }
    });
  }, [toasts]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const closeDrawer = useCallback(() => {
    const mainEl = mainRef.current;
    if (mainEl) {
      mainEl.inert = false;
      mainEl.removeAttribute('aria-hidden');
    }
    openBtnRef.current?.focus({ preventScroll: true });
    setIsOpen(false);
  }, []);

  useLayoutEffect(() => {
    const mainEl = mainRef.current;
    const drawerEl = drawerRef.current;
    if (!drawerEl) return;

    if (!isOpen) {
      drawerEl.inert = true;
      if (mainEl) {
        mainEl.inert = false;
        mainEl.removeAttribute('aria-hidden');
      }
      return;
    }

    drawerEl.inert = false;
    if (closeBtnRef.current) {
      closeBtnRef.current.focus({ preventScroll: true });
    } else {
      drawerEl.focus({ preventScroll: true });
    }
    if (mainEl) {
      mainEl.inert = true;
      mainEl.setAttribute('aria-hidden', 'true');
    }

    const onKeyDown = (ev: globalThis.KeyboardEvent) => {
      const rootEl = rootRef.current;
      if (!rootEl || !rootEl.isConnected) return;
      const active = document.activeElement;
      if (active && !rootEl.contains(active) && active.closest('[role="dialog"]')) return;

      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeDrawer();
        return;
      }

      if (ev.key === 'Tab') {
        const focusables = Array.from(
          drawerEl.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) {
          ev.preventDefault();
          drawerEl.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (ev.shiftKey) {
          if (!drawerEl.contains(active) || active === first || active === drawerEl) {
            ev.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (!drawerEl.contains(active) || active === last) {
          ev.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeDrawer]);

  const handleSealConfirm = () => {
    pushToast(`已确认封缄 ${safeGifts.length} 件香槟丝绒礼袋`);
    onSealConfirm?.(safeGifts.length);
  };

  return (
    <section className="k11-fbk-root" ref={rootRef} aria-label="香槟丝绒礼袋抽屉与沙龙通知">
      <style>{STYLES}</style>
      <div className="k11-fbk-main" ref={mainRef}>
        <div className="k11-fbk-head">
          <span className="k11-fbk-kicker">{kicker}</span>
        </div>

        <div className="k11-fbk-badges">
          {safeBadges.map((label, idx) => (
            <span className="k11-fbk-badge" key={`${label}-${idx}`}>
              {idx === 0 ? <span className="k11-fbk-pearl" aria-hidden="true" /> : null}
              <span>{label}</span>
            </span>
          ))}
        </div>

        <div className="k11-fbk-console">
          <button
            ref={openBtnRef}
            type="button"
            className="k11-fbk-open"
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(true)}
          >
            打开丝绒礼袋
          </button>
          <button
            type="button"
            className="k11-fbk-toast-btn"
            onClick={() => pushToast()}
          >
            推送香槟通知
          </button>
        </div>

        <p className="k11-fbk-note">
          右侧礼袋抽屉支持 Esc 与焦点锁闭，左下角缎带通知上限 3 条自动顶替，永不遮挡主操作。
        </p>
      </div>

      <div className="k11-fbk-backdrop" hidden={!isOpen} onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        className="k11-fbk-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        tabIndex={-1}
        hidden={!isOpen}
      >
        <div className="k11-fbk-drawer-head">
          <h3 className="k11-fbk-drawer-title" id={titleId}>
            丝绒高定礼袋 ({safeGifts.length})
          </h3>
          <button ref={closeBtnRef} type="button" className="k11-fbk-close" onClick={closeDrawer}>
            收起
          </button>
        </div>
        <button type="button" className="k11-fbk-seal-cta" onClick={handleSealConfirm}>
          确认礼袋封缄
        </button>
        <ul className="k11-fbk-list">
          {safeGifts.map((gift) => (
            <li className="k11-fbk-item" key={gift.id}>
              <span className="k11-fbk-item-name">{gift.name}</span>
              <span className="k11-fbk-item-meta">{gift.meta}</span>
            </li>
          ))}
        </ul>
      </aside>

      <div className="k11-fbk-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div className="k11-fbk-toast" key={toast.id}>
            <span className="k11-fbk-toast-dot" aria-hidden="true" />
            <span className="k11-fbk-toast-msg">{toast.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DrawerToastBadge;
