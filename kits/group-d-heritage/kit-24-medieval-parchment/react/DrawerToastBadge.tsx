import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface ArchiveCheckItem {
  readonly id: string;
  readonly label: string;
  readonly checked?: boolean;
}

export interface HeraldicBadgeItem {
  readonly label: string;
  readonly tone?: 'lapis' | 'wax' | 'gold';
}

export interface DrawerToastBadgeProps {
  readonly title?: string;
  readonly drawerTitle?: string;
  readonly badges?: readonly HeraldicBadgeItem[];
  readonly checklist?: readonly ArchiveCheckItem[];
  readonly className?: string;
}

interface NoticeItem {
  readonly id: number;
  readonly text: string;
  readonly tone: 'wax' | 'lapis';
}

const DEFAULT_BADGES: readonly HeraldicBadgeItem[] = [
  { label: '恒湿 48%RH', tone: 'lapis' },
  { label: '火漆完好', tone: 'wax' },
  { label: '泥金特展', tone: 'gold' },
];

const DEFAULT_CHECKS: readonly ArchiveCheckItem[] = [
  { id: 'humidity', label: '核验 48%RH 恒湿书匣', checked: true },
  { id: 'wax-intact', label: '确认绯红火漆无裂纹', checked: true },
];

const STYLES = `
.k24-clasp-root,
.k24-clasp-root *,
.k24-clasp-root *::before,
.k24-clasp-root *::after {
  box-sizing: border-box;
}
.k24-clasp-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 332px;
  margin: 0 auto;
  padding: 14px 16px 128px;
  border-radius: 6px;
  background-color: var(--k24-bg, #efe4c8);
  background-image:
    radial-gradient(ellipse at 14% 12%, rgba(255, 250, 236, 0.72), transparent 55%),
    radial-gradient(ellipse at 88% 90%, rgba(180, 146, 88, 0.24), transparent 54%);
  border: 1px solid var(--k24-border, #ccb98e);
  box-shadow:
    inset 0 0 0 3px var(--k24-surface, #f8f0dc),
    inset 0 0 0 4px var(--k24-border, #ccb98e),
    0 14px 28px -16px rgba(35, 26, 18, 0.36),
    0 2px 6px rgba(35, 26, 18, 0.1);
  color: var(--k24-text, #231a12);
  font-family: var(--k24-font-sans, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
  contain: layout paint;
}
.k24-clasp-bg {
  position: relative;
  z-index: 1;
}
.k24-clasp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k24-clasp-title {
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--k24-text, #231a12);
}
.k24-clasp-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 11px;
}
.k24-clasp-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 700;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  color: var(--k24-text, #231a12);
}
.k24-clasp-badge-gold {
  background-color: var(--k24-gold-leaf, #c49a38);
  border-color: var(--k24-gold-ink, #75520e);
  color: var(--k24-text, #231a12);
}
.k24-clasp-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--k24-accent, #8f251b);
}
.k24-clasp-dot-lapis {
  background-color: var(--k24-lapis, #243b6b);
}
.k24-clasp-console {
  padding: 11px 12px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-radius: 4px;
}
.k24-clasp-note {
  margin: 0 0 9px;
  font-size: 12px;
  color: var(--k24-muted, #574636);
}
.k24-clasp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.k24-clasp-btn {
  appearance: none;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 12px;
  font-weight: 700;
  padding: 7px 11px;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}
.k24-clasp-btn-open {
  border: 1px solid var(--k24-accent-deep, #6e1b13);
  background-color: var(--k24-accent, #8f251b);
  color: #ffffff;
}
.k24-clasp-btn-lapis {
  border: 1px solid var(--k24-lapis, #243b6b);
  background-color: var(--k24-lapis, #243b6b);
  color: #ffffff;
}
.k24-clasp-btn-gold {
  border: 1px solid var(--k24-gold-ink, #75520e);
  background-color: var(--k24-bg, #efe4c8);
  color: var(--k24-gold-ink, #75520e);
}
.k24-clasp-btn:focus-visible,
.k24-clasp-close:focus-visible,
.k24-clasp-toast-x:focus-visible,
.k24-clasp-check:focus-visible {
  outline: 2px solid var(--k24-lapis, #243b6b);
  outline-offset: 2px;
}
.k24-clasp-backdrop {
  position: absolute;
  inset: 0;
  z-index: 15;
  background-color: rgba(35, 26, 18, 0.36);
  opacity: 0;
  transition: opacity 220ms ease;
}
.k24-clasp-root.k24-clasp-open .k24-clasp-backdrop {
  opacity: 1;
}
.k24-clasp-drawer-clip {
  position: absolute;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  pointer-events: none;
}
.k24-clasp-drawer {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(272px, 86%);
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 13px 118px;
  background-color: var(--k24-surface, #f8f0dc);
  border-right: 2px solid var(--k24-accent, #8f251b);
  box-shadow: 10px 0 24px -10px rgba(35, 26, 18, 0.4);
  transform: translate3d(-100%, 0, 0);
  transition: transform 220ms var(--k24-ease, cubic-bezier(0.22, 0.8, 0.32, 1));
}
.k24-clasp-root.k24-clasp-open .k24-clasp-drawer {
  transform: translate3d(0, 0, 0);
}
.k24-clasp-drawer[hidden],
.k24-clasp-backdrop[hidden] {
  display: none;
}
.k24-clasp-dhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--k24-border, #ccb98e);
}
.k24-clasp-dtitle {
  margin: 0;
  font-family: var(--k24-font-serif, Palatino, Georgia, "Songti SC", serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k24-accent, #8f251b);
}
.k24-clasp-close {
  appearance: none;
  border: 1px solid var(--k24-border, #ccb98e);
  background-color: var(--k24-bg, #efe4c8);
  color: var(--k24-text, #231a12);
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 3px;
  cursor: pointer;
}
.k24-clasp-checks {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.k24-clasp-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 3px;
  background-color: var(--k24-bg, #efe4c8);
  border: 1px solid var(--k24-border, #ccb98e);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.k24-clasp-check {
  accent-color: var(--k24-accent, #8f251b);
  margin: 0;
}
.k24-clasp-stat {
  font-family: var(--k24-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--k24-muted, #574636);
}
.k24-clasp-toasts {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 8px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: none;
}
.k24-clasp-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 3px;
  background-color: var(--k24-surface, #f8f0dc);
  border: 1px solid var(--k24-border, #ccb98e);
  border-left: 3px solid var(--k24-accent, #8f251b);
  box-shadow: 0 6px 14px -8px rgba(35, 26, 18, 0.36);
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--k24-text, #231a12);
}
.k24-clasp-toast[data-tone="lapis"] {
  border-left-color: var(--k24-lapis, #243b6b);
}
.k24-clasp-toast-msg {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.k24-clasp-toast-x {
  flex-shrink: 0;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k24-muted, #574636);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 3px;
  cursor: pointer;
}
.k24-clasp-toast-x:hover {
  color: var(--k24-accent, #8f251b);
}
@media (max-width: 420px) {
  .k24-clasp-root {
    min-height: 324px;
    padding: 10px 10px 124px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .k24-clasp-root,
  .k24-clasp-root *,
  .k24-clasp-root *::before,
  .k24-clasp-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k24-clasp-drawer,
  .k24-clasp-backdrop,
  .k24-clasp-toast {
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

function bumpK24OpenSeq(root: HTMLElement): void {
  const nextSeq = (parseInt(document.documentElement.dataset.k24OpenSeq || '0', 10) || 0) + 1;
  document.documentElement.dataset.k24OpenSeq = String(nextSeq);
  root.dataset.k24Open = '1';
  root.dataset.k24OpenSeq = String(nextSeq);
}

function clearK24OpenSeq(root: HTMLElement): void {
  root.removeAttribute('data-k24-open');
  root.removeAttribute('data-k24-open-seq');
}

function isTopmostK24Open(root: HTMLElement): boolean {
  const mySeq = parseInt(root.dataset.k24OpenSeq || '0', 10) || 0;
  if (mySeq <= 0) return false;
  const peers = document.querySelectorAll<HTMLElement>('[data-k24-open="1"]');
  let maxSeq = 0;
  let maxCount = 0;
  peers.forEach((peer) => {
    const seq = parseInt(peer.dataset.k24OpenSeq || '0', 10) || 0;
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
  title = '圣咏珍本库 · 卷宗封存台',
  drawerTitle = 'MS. LAT. 1348 借阅卷宗',
  badges = DEFAULT_BADGES,
  checklist = DEFAULT_CHECKS,
  className = '',
}: DrawerToastBadgeProps = {}) {
  const safeBadges = badges.length > 0 ? badges : DEFAULT_BADGES;
  const safeChecks = checklist.length > 0 ? checklist : DEFAULT_CHECKS;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `k24-clasp-title-${uid}`;

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    safeChecks.forEach((item) => {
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
  const seqRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());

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

  const dismissNotice = useCallback((id: number) => {
    const tid = timersRef.current.get(id);
    if (tid !== undefined) {
      window.clearTimeout(tid);
      timersRef.current.delete(id);
    }
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const pushNotice = useCallback(
    (msg: string, tone: 'wax' | 'lapis') => {
      seqRef.current += 1;
      const id = seqRef.current;
      const item: NoticeItem = { id, text: `通告 #${id} · ${msg}`, tone };
      setNotices((prev) => {
        const list = [...prev, item];
        while (list.length > 3) {
          const evicted = list.shift();
          if (evicted) {
            const oldTid = timersRef.current.get(evicted.id);
            if (oldTid !== undefined) {
              window.clearTimeout(oldTid);
              timersRef.current.delete(evicted.id);
            }
          }
        }
        return list;
      });
      const tid = window.setTimeout(() => {
        dismissNotice(id);
      }, 4200);
      timersRef.current.set(id, tid);
    },
    [dismissNotice],
  );

  const openDrawer = useCallback(() => {
    cancelPending();
    if (rootRef.current) {
      bumpK24OpenSeq(rootRef.current);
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
      clearK24OpenSeq(root);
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
    if (bgRef.current) bgRef.current.inert = isOpen;
    if (drawerRef.current) drawerRef.current.inert = !isOpen;
    const root = rootRef.current;
    if (root) {
      if (isOpen) {
        if (!root.dataset.k24OpenSeq) {
          bumpK24OpenSeq(root);
        } else {
          root.dataset.k24Open = '1';
        }
      } else {
        clearK24OpenSeq(root);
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
      } else if (!isTopmostK24Open(root)) {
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
    const map = timersRef.current;
    const root = rootRef.current;
    return () => {
      cancelPending();
      if (root) clearK24OpenSeq(root);
      map.forEach((tid) => window.clearTimeout(tid));
      map.clear();
    };
  }, [cancelPending]);

  const checkedCount = safeChecks.filter((c) => checkedMap[c.id]).length;

  return (
    <div
      ref={rootRef}
      className={`k24-codex-root k24-clasp-root${isOpen ? ' k24-clasp-open' : ''}${className ? ` ${className}` : ''}`}
      onPointerDown={() => {
        if (isOpen && rootRef.current) bumpK24OpenSeq(rootRef.current);
      }}
      onFocus={() => {
        if (isOpen && rootRef.current) bumpK24OpenSeq(rootRef.current);
      }}
    >
      <style>{STYLES}</style>
      <div className="k24-clasp-bg" ref={bgRef} aria-hidden={isOpen ? 'true' : undefined}>
        <div className="k24-clasp-head">
          <span className="k24-clasp-title">{title}</span>
        </div>

        <div className="k24-clasp-badges">
          {safeBadges.map((b) => (
            <span
              key={b.label}
              className={`k24-clasp-badge${b.tone === 'gold' ? ' k24-clasp-badge-gold' : ''}`}
            >
              {b.tone !== 'gold' ? (
                <span
                  className={`k24-clasp-dot${b.tone === 'lapis' ? ' k24-clasp-dot-lapis' : ''}`}
                  aria-hidden="true"
                />
              ) : null}
              {b.label}
            </span>
          ))}
        </div>

        <div className="k24-clasp-console">
          <p className="k24-clasp-note">左侧可拉出活页封存卷宗核查借阅单，底部预留朱砂通告跑道。</p>
          <div className="k24-clasp-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k24-clasp-btn k24-clasp-btn-open"
              aria-expanded={isOpen}
              onClick={openDrawer}
            >
              启封卷宗抽屉
            </button>
            <button
              type="button"
              className="k24-clasp-btn k24-clasp-btn-lapis"
              onClick={() => pushNotice('珍本库恒湿 48%RH · 照度 45 Lux', 'lapis')}
            >
              馆长恒湿通告
            </button>
            <button
              type="button"
              className="k24-clasp-btn k24-clasp-btn-gold"
              onClick={() => pushNotice('MS. LAT. 1348 火漆纹章核验无误', 'wax')}
            >
              钤印校验回执
            </button>
          </div>
        </div>
      </div>

      <div className="k24-clasp-backdrop" hidden={!isVisible} onClick={closeDrawer} />

      <div className="k24-clasp-drawer-clip">
        <aside
          ref={drawerRef}
          className="k24-clasp-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={isOpen ? 'false' : 'true'}
          hidden={!isVisible}
        >
          <div className="k24-clasp-dhead">
            <h3 id={titleId} className="k24-clasp-dtitle">
              {drawerTitle}
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k24-clasp-close"
              onClick={closeDrawer}
            >
              合卷
            </button>
          </div>
          <button
            type="button"
            className="k24-clasp-btn k24-clasp-btn-open"
            onClick={() => {
              pushNotice(`卷宗已复核 ${checkedCount} 项并钤红蜡借出`, 'wax');
              closeDrawer();
            }}
          >
            签署火漆借阅单
          </button>
          <div className="k24-clasp-checks">
            {safeChecks.map((item) => (
              <label key={item.id} className="k24-clasp-item">
                <input
                  type="checkbox"
                  className="k24-clasp-check"
                  checked={Boolean(checkedMap[item.id])}
                  onChange={() =>
                    setCheckedMap((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <span className="k24-clasp-stat">
            已复核 {checkedCount} / {safeChecks.length} 项馆藏要件
          </span>
        </aside>
      </div>

      <div className="k24-clasp-toasts" role="region" aria-label="抄本馆通告栏" aria-live="polite">
        {notices.map((notice) => (
          <div key={notice.id} className="k24-clasp-toast" data-tone={notice.tone}>
            <span className="k24-clasp-toast-msg">{notice.text}</span>
            <button
              type="button"
              className="k24-clasp-toast-x"
              aria-label="关闭通告"
              onClick={() => dismissNotice(notice.id)}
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
